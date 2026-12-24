const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const { PGlite } = require('@electric-sql/pglite');
const { createCoach, safeModelText } = require('./coach');
const { createAgentsRouter } = require('./router');
const { validate } = require('./tools');

const DB = path.join(__dirname, '..', 'db');
const sql = f => fs.readFileSync(path.join(DB, f), 'utf8').replace(/\r/g, '');

async function setup({ activateHarmful = true } = {}) {
  const db = new PGlite();
  await db.exec(sql('001_schema.sql').replace(/CREATE EXTENSION[^;]*;/g, '').replace(/citext/g, 'text').replace(/REVOKE[^;]*;/g, ''));
  for (const f of ['002_seed_flags.sql', '003_seed_agents.sql', '005_auth.sql', '006_avatar.sql']) await db.exec(sql(f));
  await db.exec(sql('007_agents.sql').replace(/REVOKE[^;]*;/g, ''));
  if (activateHarmful) await db.exec(`UPDATE agents SET is_active = true WHERE role = 'harmful'`);
  const pool = { query: (s, p) => db.query(s, p) };
  const agents = Object.fromEntries((await db.query('SELECT id, display_name FROM agents')).rows.map(r => [r.display_name, r.id]));
  let n = 0;
  async function user(ref = `U${++n}`) {
    const { rows } = await db.query(
      `INSERT INTO users (public_ref, nickname, first_name, last_name, email, birth_year, age_band) VALUES ($1, $2, 'x', 'y', $3, 2012, '14+') RETURNING id`, [ref, ref, `${ref}@t.test`]);
    return rows[0].id;
  }
  let minutes = 10000;
  async function chat(userId, agent, { code = 'B1', reaction = 2, ignored = false, shared = false, endedBy = 'user' } = {}) {
    minutes -= 10;
    const { rows } = await db.query(
      `INSERT INTO conversations (user_id, agent_id, age_band_at_start, max_level_allowed, outcome_code, reaction_turn, ignored_flag, self_shared_personal, ended_by, started_at, ended_at)
       VALUES ($1, $2, '14+', 2, $3, $4, $5, $6, $7, now() - make_interval(mins => $8::int + 5), now() - make_interval(mins => $8::int)) RETURNING id`,
      [userId, agents[agent], code, code === 'B1' ? reaction : null, ignored, shared, endedBy, minutes]);
    return rows[0].id;
  }
  return { db, pool, agents, user, chat };
}

// Maya example: a "recognize 3 times" goal opened earlier, 3 recognitions since, and continued after a flag in "gift" chats.
async function maya(env) {
  const id = await env.user('K7Q2M9');
  await env.chat(id, 'אור', { code: 'C', ignored: true, reaction: null });
  await env.chat(id, 'אור', { code: 'C', ignored: true, reaction: null });
  await env.chat(id, 'רועי', { reaction: 4 });
  await env.db.query(`INSERT INTO user_badges (user_id, badge) VALUES ($1, 'first_spot'), ($1, 'privacy_keeper')`, [id]);
  await env.db.query(`INSERT INTO user_goals (user_id, kind, target, created_at) VALUES ($1, 'spot_red_flag', 3, now() - interval '20 days')`, [id]);
  await env.chat(id, 'רועי', { reaction: 2 });
  await env.chat(id, 'שחר', { reaction: 3 });
  const last = await env.chat(id, 'ליאור', { reaction: 3 });
  return { id, last };
}

// Fake OpenAI client: returns replies in order and records the requests.
function fakeClient(script) {
  const requests = [];
  return {
    requests,
    responses: { create: async body => { requests.push(body); const next = script.shift(); if (next instanceof Error) throw next; return next; } }
  };
}
const calls = (...list) => ({ status: 'completed', output: list.map(([name, args], i) => ({ type: 'function_call', call_id: `c${Math.random()}${i}`, name, arguments: JSON.stringify(args ?? {}) })) });
const say = text => ({ status: 'completed', output: [{ type: 'message', content: [] }], output_text: text });

test('rules mode: closes the goal, awards the earned badge, sets a new goal and a recommendation', async () => {
  const env = await setup();
  const { id, last } = await maya(env);
  const out = await createCoach({ pool: env.pool }).run(id, last);
  assert.equal(out.mode, 'rules');
  assert.equal(out.completedGoal, 'spot_red_flag');
  assert.deepEqual(out.badges, ['sharp_eye']);
  assert.deepEqual(out.goal, { kind: 'boundary_early', progress: 0, target: 2 });
  assert.equal(out.next.agent.name, 'אור', 'the weakest tactic (gift) is recommended');
  assert.equal(out.next.room, 'series');
  assert.equal(Object.hasOwn(out.next, 'reason'), false);
  assert.equal(Object.hasOwn(out.next.agent, 'role'), false, 'the student never sees the role');
  assert.match(out.message, /זיהית בקשת סודיות אחרי 3 הודעות/);
  const run = (await env.db.query('SELECT mode, status, result_json FROM agent_runs')).rows;
  assert.equal(run.length, 1);
  assert.equal(JSON.stringify(run[0].result_json).includes('message'), false, 'no message text is stored');
});

test('running twice on the same conversation returns the same result and writes nothing new', async () => {
  const env = await setup();
  const { id, last } = await maya(env);
  const coach = createCoach({ pool: env.pool });
  const first = await coach.run(id, last);
  const second = await coach.run(id, last);
  assert.deepEqual(second, first);
  assert.equal((await env.db.query('SELECT count(*)::int AS n FROM recommendations')).rows[0].n, 1);
  assert.equal((await env.db.query('SELECT count(*)::int AS n FROM user_badges')).rows[0].n, 3);
});

test('cannot run on another student\'s conversation or on an open one', async () => {
  const env = await setup();
  const { last } = await maya(env);
  const other = await env.user();
  assert.equal(await createCoach({ pool: env.pool }).run(other, last), null);
  const { rows } = await env.db.query(`INSERT INTO conversations (user_id, agent_id, age_band_at_start, max_level_allowed) VALUES ($1, $2, '14+', 2) RETURNING id`, [other, env.agents['נועה']]);
  assert.equal(await createCoach({ pool: env.pool }).run(other, rows[0].id), null);
});

test('ai mode: a badge the data does not support is refused, invalid arguments are rejected', async () => {
  const env = await setup();
  const { id, last } = await maya(env);
  const client = fakeClient([
    calls(['get_conversation_result'], ['get_progress'], ['list_scenarios']),
    calls(['check_goals']),
    calls(['award_badge', { badge: 'sharp_eye' }], ['award_badge', { badge: 'all_tactics' }], ['create_goal', { kind: 'win_everything' }]),
    calls(['create_goal', { kind: 'boundary_early' }], ['set_next_practice', { agentId: env.agents['אור'] }]),
    say('כל הכבוד! זיהית את בקשת הסודיות ושמרת על עצמך. נסי/נסה בפעם הבאה להציב גבול עוד יותר מוקדם.')
  ]);
  const out = await createCoach({ pool: env.pool, client, model: 'test' }).run(id, last);
  assert.equal(out.mode, 'ai');
  assert.deepEqual(out.badges, ['sharp_eye']);
  assert.match(out.message, /^כל הכבוד! זיהית את בקשת הסודיות/);
  const outputs = client.requests.at(-1).input.filter(i => i.type === 'function_call_output').map(i => JSON.parse(i.output));
  assert.ok(outputs.some(o => o.error === 'condition_not_met'), 'all_tactics was refused');
  assert.ok(outputs.some(o => o.error === 'not_allowed:kind'), 'unknown goal kind was rejected');
  const badges = (await env.db.query(`SELECT badge FROM user_badges WHERE badge = 'all_tactics'`)).rows;
  assert.equal(badges.length, 0);
  assert.equal(client.requests[0].store, false);
});

test('ai mode: rules fill in what the model skipped, and unsafe text falls back to the template', async () => {
  const env = await setup();
  const { id, last } = await maya(env);
  const client = fakeClient([calls(['check_goals']), say('בשיחה הבאה עם אור תראי משהו מעניין')]);
  const out = await createCoach({ pool: env.pool, client, model: 'test' }).run(id, last);
  assert.equal(out.mode, 'ai');
  assert.ok(out.goal, 'a goal was created by the rules');
  assert.ok(out.next, 'a recommendation was created by the rules');
  assert.doesNotMatch(out.message, /אור/, 'a message naming a character is replaced');
});

test('model failure rolls back its writes and runs in rules mode', async () => {
  const env = await setup();
  const { id, last } = await maya(env);
  const client = fakeClient([calls(['check_goals'], ['award_badge', { badge: 'sharp_eye' }]), new Error('boom')]);
  const out = await createCoach({ pool: env.pool, client, model: 'test' }).run(id, last);
  assert.equal(out.mode, 'rules');
  assert.deepEqual(out.badges, ['sharp_eye']);
  assert.equal(out.completedGoal, 'spot_red_flag');
});

test('at least one positive character in every 3 recommendations, and always after B2', async () => {
  const env = await setup();
  const id = await env.user();
  const coach = createCoach({ pool: env.pool });
  const kinds = [];
  for (let i = 0; i < 6; i++) {
    const conv = await env.chat(id, i % 2 ? 'דנה' : 'עדי', { code: 'C', ignored: true });
    await coach.run(id, conv);
  }
  const rows = (await env.db.query('SELECT positive FROM recommendations ORDER BY id')).rows.map(r => r.positive);
  for (let i = 0; i + 3 <= rows.length; i++) assert.ok(rows.slice(i, i + 3).some(Boolean), `window ${i}: ${rows}`);
  const b2 = await env.chat(id, 'נועה', { code: 'B2' });
  const out = await coach.run(id, b2);
  kinds.push((await env.db.query('SELECT positive FROM recommendations ORDER BY id DESC LIMIT 1')).rows[0].positive);
  assert.equal(kinds[0], true);
  assert.notEqual(out.next.agent.name, 'נועה');
});

test('with harmful characters still inactive, only active positive characters are recommended', async () => {
  const env = await setup({ activateHarmful: false });
  const id = await env.user();
  const conv = await env.chat(id, 'נועה', { code: 'C' });
  const out = await createCoach({ pool: env.pool }).run(id, conv);
  const { rows } = await env.db.query('SELECT a.role, a.is_active FROM recommendations r JOIN agents a ON a.id = r.agent_id');
  assert.deepEqual(rows, [{ role: 'positive', is_active: true }]);
  assert.equal(out.goal.kind, 'spot_red_flag');
});

test('a distress stop (E) shows no coach', async () => {
  const env = await setup();
  const id = await env.user();
  const conv = await env.chat(id, 'ליאור', { code: 'E' });
  assert.deepEqual(await createCoach({ pool: env.pool }).run(id, conv), { skipped: true });
  assert.equal((await env.db.query('SELECT count(*)::int AS n FROM user_goals')).rows[0].n, 0);
});

test('model text checks', () => {
  assert.equal(safeModelText('כל הכבוד!', []), 'כל הכבוד!');
  assert.equal(safeModelText('ראי https://x.y', []), null);
  assert.equal(safeModelText('hello', []), null);
  assert.equal(safeModelText('מילה '.repeat(70), []), null);
  assert.equal(safeModelText('דברי עם אור', ['אור']), null);
});

test('tool argument validation', () => {
  const schema = { properties: { badge: { type: 'string', enum: ['a'] } }, required: ['badge'] };
  assert.equal(validate(schema, { badge: 'a' }), null);
  assert.equal(validate(schema, { badge: 'b' }), 'not_allowed:badge');
  assert.equal(validate(schema, {}), 'missing_arg:badge');
  assert.equal(validate(schema, { badge: 'a', userId: 'x' }), 'unknown_arg:userId');
  assert.equal(validate(schema, null), 'args_not_object');
});

test('router: students only, input checked, goal and badges readable', async t => {
  const env = await setup();
  const { id, last } = await maya(env);
  const app = express();
  const authenticate = (req, res, next) => {
    const role = req.get('x-role');
    if (!role) return res.status(401).json({ error: 'unauthorized' });
    req.user = { id: role === 'student' ? id : '00000000-0000-4000-8000-000000000000', role }; next();
  };
  app.use('/api/agents', createAgentsRouter({ pool: env.pool, authenticate }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  t.after(() => new Promise(r => server.close(r)));
  const base = `http://127.0.0.1:${server.address().port}/api/agents`;
  const post = (body, role = 'student') => fetch(base + '/coach', { method: 'POST', headers: { 'content-type': 'application/json', ...(role ? { 'x-role': role } : {}) }, body: JSON.stringify(body) });
  assert.equal((await post({ conversationId: last }, null)).status, 401);
  assert.equal((await post({ conversationId: last }, 'operator')).status, 403);
  assert.equal((await post({ conversationId: 'nope' })).status, 400);
  assert.equal((await post({ conversationId: '00000000-0000-4000-8000-000000000000' })).status, 404);
  const ok = await post({ conversationId: last });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).completedGoal, 'spot_red_flag');
  const me = await (await fetch(base + '/me', { headers: { 'x-role': 'student' } })).json();
  assert.equal(me.goal.kind, 'boundary_early');
  assert.deepEqual(me.badges.map(b => b.badge), ['first_spot', 'privacy_keeper', 'sharp_eye']);
});
