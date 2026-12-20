const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { createAnalyticsRouter } = require('./router');
const { createAnalyticsService } = require('./service');

const big = { chats: 30, users: 9, avg_red: 1.5, avg_green: 1, avg_reaction: 2, reports: 4, user_exits: 10, self_shared: 3,
  positive_chats: 12, over_blocked: 1, harmful_chats: 18, continued: 4, b1: 9 };
const calls = [];
const repo = {
  overview: async f => (calls.push(['overview', f]), { totals: big, outcomes: [{ code: 'B1', chats: 9 }, { code: 'C', chats: 11 }] }),
  breakdown: async by => [{ key: 'secrecy', ...big }, { key: 'gift', ...big, users: 3 }],
  flags: async () => [{ key: 'secrecy_private_info', kind: 'red', name_he: 'סודיות', sender: 'agent', tactic: 'secrecy', events: 12, chats: 10, users: 7 }],
  perUser: async () => [{ public_ref: 'U-1', age_band: '12-13', ...big, users: 1, distress_stops: 1, last_chat_at: null }],
  reactions: async () => [{ public_ref: 'U-1', turns: [4, 4, 2, 2] }]
};

async function setup() {
  const app = express();
  const authenticate = (req, res, next) => {
    const role = req.get('x-role');
    if (!role) return res.status(401).json({ error: 'unauthorized' });
    req.user = { id: 'x', role }; next();
  };
  app.use('/api/operator/analytics', createAnalyticsRouter({ service: createAnalyticsService(repo), authenticate }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}/api/operator/analytics`;
  const get = async (path, role = 'operator') => {
    const res = await fetch(base + path, { headers: role ? { 'x-role': role } : {} });
    return { status: res.status, body: await res.json() };
  };
  return { get, close: () => new Promise(r => server.close(r)) };
}

test('only operators can read analytics', async t => {
  const { get, close } = await setup(); t.after(close);
  assert.equal((await get('/overview', null)).status, 401);
  assert.equal((await get('/overview', 'student')).status, 403);
  assert.equal((await get('/overview')).status, 200);
});

test('breakdown suppresses small groups and validates input', async t => {
  const { get, close } = await setup(); t.after(close);
  const r = await get('/breakdown?by=tactic');
  assert.deepEqual(r.body.rows[1], { key: 'gift', suppressed: true });
  assert.equal(r.body.rows[0].recognitionRate, 50);
  assert.equal((await get('/breakdown?by=email')).body.error, 'invalid_breakdown');
  assert.equal((await get('/overview?ageBand=10')).body.error, 'invalid_ageBand');
  assert.equal((await get('/overview?from=2026-13')).body.error, 'invalid_from');
});

test('filters are passed through and report contains findings', async t => {
  const { get, close } = await setup(); t.after(close);
  calls.length = 0;
  const r = await get('/report?from=2026-11-01&ageBand=14%2B&topic=food');
  assert.equal(r.status, 200);
  assert.deepEqual(calls[0][1], { from: '2026-11-01', to: null, ageBand: '14+', topic: 'food' });
  assert.equal(r.body.findings.perUser[0].code, 'distress');
  assert.equal(r.body.users[0].publicRef, 'U-1');
  assert.equal(JSON.stringify(r.body).includes('email'), false);
});
