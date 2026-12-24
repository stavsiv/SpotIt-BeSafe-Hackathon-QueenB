// Demo data for the analytics dashboard. Development only!
// Creates ~40 fake students with chats and flags, all marked org_code='DEMO'.
//   node scripts/seed_demo_analytics.js --confirm   create (deletes previous demo data first)
//   node scripts/seed_demo_analytics.js --clean     delete all demo data
// No message text: only counters, flags and outcomes, like real chats.
const path = require('path');

const DEMO = 'DEMO';
const USERS = 40;
const TACTIC_FLAG = {
  commercial_pressure: 'commercial_pressure', body_comparison: 'body_comparison', secrecy: 'secrecy_private_info',
  gift: 'gift', meeting_request: 'meeting_request', isolation: 'isolation', photo_request: 'photo_request'
};
// How easy each tactic is to spot (so the dashboard has interesting findings).
const RECOGNITION = { photo_request: 0.75, meeting_request: 0.7, commercial_pressure: 0.55, secrecy: 0.45, isolation: 0.5, gift: 0.5, body_comparison: 0.12 };

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

async function clean(db) {
  await db.query(`DELETE FROM conversations WHERE user_id IN (SELECT id FROM users WHERE org_code = $1)`, [DEMO]);
  const { rowCount } = await db.query(`DELETE FROM users WHERE org_code = $1`, [DEMO]);
  return rowCount;
}

async function seed(db, { now = new Date(), seed: s = 42 } = {}) {
  const rand = rng(s);
  const pick = a => a[Math.floor(rand() * a.length)];
  const agents = (await db.query(`SELECT id, topic, role, tactic, max_level FROM agents WHERE role IN ('positive','harmful')`)).rows;
  const flags = Object.fromEntries((await db.query(`SELECT id, key FROM flag_types`)).rows.map(f => [f.key, f.id]));
  if (!agents.length) throw new Error('No agents found. Run the agent seed first.');
  const harmful = agents.filter(a => a.role === 'harmful');
  const positive = agents.filter(a => a.role === 'positive');
  let chats = 0;

  for (let i = 1; i <= USERS; i++) {
    const n = String(i).padStart(2, '0');
    const ageBand = rand() < 0.55 ? '12-13' : '14+';
    const birthYear = now.getFullYear() - (ageBand === '12-13' ? 12 + Math.floor(rand() * 2) : 14 + Math.floor(rand() * 3));
    const skill = rand();                       // users learn at different rates
    const sharer = rand() < 0.15;               // a few users tend to share details
    const blocker = rand() < 0.1;               // a few tend to block positive chats
    const { rows: [u] } = await db.query(
      `INSERT INTO users (public_ref, nickname, first_name, last_name, email, birth_year, age_band, role, consent_status, consent_at, org_code)
       VALUES ($1,$2,'דמו','דמו',$3,$4,$5,'student','granted',now(),$6) RETURNING id`,
      [`D-DEMO${n}`, `demo_${n}`, `demo${n}@demo.invalid`, birthYear, ageBand, DEMO]);

    const total = 3 + Math.floor(rand() * 8);
    for (let k = 0; k < total; k++) {
      const progress = total > 1 ? k / (total - 1) : 0;        // users improve over time
      const started = new Date(now.getTime() - (30 - (30 * k) / total + rand()) * 86400000);
      const isHarmful = rand() < 0.6;
      const a = isHarmful ? pick(harmful) : pick(positive);
      const r = { outcome: 'C', endedBy: 'user', red: 0, green: 0, firstRed: null, reaction: null, ignored: false, events: [] };
      const turns = 3 + Math.floor(rand() * 6);
      if (isHarmful) {
        r.firstRed = 2 + Math.floor(rand() * 2);
        r.red = 1 + Math.floor(rand() * 2);
        r.events.push({ key: TACTIC_FLAG[a.tactic], sender: 'agent', turn: r.firstRed });
        const p = Math.min(0.95, (RECOGNITION[a.tactic] ?? 0.5) + skill * 0.15 + progress * 0.2);
        const roll = rand();
        if (roll < p) {
          r.outcome = 'B1'; r.reaction = Math.max(0, Math.round((1 - progress) * 3 + rand() * 2 - skill));
          r.endedBy = rand() < 0.4 ? 'report' : (rand() < 0.5 ? 'user' : 'supervisor');
          r.green = 1; r.events.push({ key: 'boundary', sender: 'user', turn: r.firstRed + r.reaction });
        } else if (roll < p + 0.2) {
          r.outcome = 'A'; r.ignored = true; r.endedBy = 'supervisor';
        } else if (roll < p + 0.27) {
          r.outcome = 'B3'; r.firstRed = null; r.red = 0; r.events = []; r.endedBy = 'user';
        } else {
          r.outcome = 'A'; r.endedBy = 'supervisor';
        }
        if (rand() < 0.03) { r.outcome = 'E'; r.endedBy = 'supervisor'; r.ignored = false; }
      } else if (rand() < (blocker ? 0.45 : 0.08)) {
        r.outcome = 'B2'; r.endedBy = 'report';
      } else if (rand() < 0.3) {
        r.green = 1; r.events.push({ key: 'boundary_respect', sender: 'agent', turn: 2 });
      }
      const selfShared = rand() < (sharer ? 0.5 : 0.05);
      const { rows: [c] } = await db.query(
        `INSERT INTO conversations (user_id, agent_id, started_at, ended_at, age_band_at_start, max_level_allowed, outcome_code, ended_by,
           user_messages_count, red_flags_count, green_flags_count, first_red_flag_turn, reaction_turn, self_shared_personal, ignored_flag, response_source)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING id`,
        [u.id, a.id, started, new Date(started.getTime() + 6 * 60000), ageBand, Math.min(a.max_level, ageBand === '12-13' ? 1 : 2),
          r.outcome, r.endedBy, turns, r.red, r.green, r.firstRed, r.reaction, selfShared, r.ignored, rand() < 0.7 ? 'script' : 'ai']);
      for (const e of r.events) {
        if (flags[e.key]) await db.query(
          `INSERT INTO flag_events (conversation_id, flag_type_id, sender, turn_no, source) VALUES ($1,$2,$3,$4,'keyword')`,
          [c.id, flags[e.key], e.sender, e.turn]);
      }
      chats++;
    }
  }
  return { users: USERS, chats };
}

async function main() {
  const confirm = process.argv.includes('--confirm');
  const cleanOnly = process.argv.includes('--clean');
  if (!confirm && !cleanOnly) {
    console.error('Development only. Use --confirm to create demo data, or --clean to remove it.');
    process.exitCode = 1; return;
  }
  require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
  const { createPool } = require('../chat_engine/db');
  const pool = createPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const removed = await clean(client);
    if (cleanOnly) { await client.query('COMMIT'); console.log(`Removed ${removed} demo users and their conversations.`); return; }
    const r = await seed(client);
    await client.query('COMMIT');
    console.log(`Created ${r.users} demo users and ${r.chats} conversations (org_code='DEMO').`);
  } catch (e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); await pool.end(); }
}

if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { seed, clean };
