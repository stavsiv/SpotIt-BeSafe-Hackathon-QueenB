// Coach agent: runs once after each finished chat, in a single transaction.
// ai mode: the model picks which tools to call. rules mode: the same tools, driven by fixed rules.
// Either way, the rules fill in a missing goal or recommendation, and the tools validate every action against the data.
const { runAgent } = require('../runtime');
const { inspectMessage } = require('../../chat_engine/safety');
const { coachTools, conversationResult } = require('./tools');
const { runRules } = require('./rules');
const { TACTICS } = require('./catalog');

const SYSTEM = [
  'You are the coach in SpotIt, a supervised educational simulation that helps girls aged 12+ spot red flags online.',
  'Use only the provided tools. Steps: get_conversation_result, get_progress, list_scenarios, then check_goals.',
  'Award a badge only if its condition clearly holds. If there is no active goal, create one goal that targets her weakest skill (not the one just completed).',
  'Call set_next_practice exactly once. Respect mustBePositive. Prefer a tactic she missed or reacted to slowly.',
  'Finally reply with a short warm message in Hebrew, at most 45 words, 2-3 sentences, addressing the student with slash gender forms (for example: זיהית, נסי/נסה).',
  'Praise something concrete from the result codes. Never mention the next practice, any character name, or whether any character is positive or harmful. No links, no questions about personal details.'
].join(' ');

function opening(result) {
  if (!result) return '';
  const tactic = TACTICS[result.tactic];
  const harmful = result.agentRole === 'harmful';

  if (harmful && result.reported) {
    const detected = tactic ? `זיהית ודיווחת על ${tactic}` : 'זיהית שמשהו בשיחה אינו בטוח ודיווחת עליו';
    return `כל הכבוד שפעלת ושדיווחת. ${detected}. כשמשהו מרגיש לא בטוח, מותר לעצור ולבקש עזרה ממבוגר/ת שסומכים עליו/ה.`;
  }
  if (harmful && result.code === 'B1') {
    const when = result.reactionTurns == null ? '' : result.reactionTurns === 0 ? ' מיד' : ` אחרי ${result.reactionTurns} הודעות`;
    return tactic ? `כל הכבוד! זיהית ${tactic}${when} ולא מיהרת להיענות ללחץ. שמרת על הגבולות שלך.` : `כל הכבוד! זיהית סימן אזהרה${when} ושמרת על הגבולות שלך.`;
  }
  if (harmful && result.code === 'B3') return 'עשית נכון כשבחרת לעצור את השיחה. גם אם לא תמיד קל להסביר מה הרגיש לא נכון, את לא חייבת להמשיך בשיחה שלא נוחה לך.';
  if (result.sharedPersonal) return 'בשיחה שיתפת פרט אישי. בפעם הבאה כדאי לעצור לפני שמשתפים פרטים מזהים, ולבדוק עם מבוגר/ת שסומכים עליו/ה.';
  if (result.continuedAfterFlag) return tactic ? `בשיחה הופיע סימן אזהרה של ${tactic}. בפעם הבאה נסי לעצור כבר כשאת מזהה שמשהו מרגיש לא בטוח, ולשתף מבוגר/ת שסומכים עליו/ה.` : 'בשיחה הופיע סימן אזהרה. בפעם הבאה נסי לעצור כשמשהו מרגיש לא בטוח ולשתף מבוגר/ת שסומכים עליו/ה.';
  if (result.code === 'B2') return 'הדמות בשיחה הייתה חיובית. טוב שבדקת איך את מרגישה, וזכרי שתמיד מותר לך לעצור או לדווח אם משהו משתנה.';
  return 'ניהלת שיחה נעימה ושמרת על הבחירה שלך מתי לסיים. המשיכי להקשיב לתחושת הבטן שלך ולשמור על הגבולות שלך.';
}

// Template message: used in rules mode, when the model text fails validation, and on a repeated call.
function templateMessage(r) {
  // Goal, completion and badges are shown on the card itself, so the message only reflects the chat and encourages.
  const parts = [opening(r.result)];
  if (r.completedGoal || r.badges?.length) parts.push('ההתקדמות שלך נשמרה, וזה מגיע לך.');
  else if (r.goal?.progress > 0) parts.push('עוד צעד קדימה במטרה שלך.');
  return parts.filter(Boolean).join(' ');
}

function safeModelText(text, forbidden) {
  if (typeof text !== 'string') return null;
  const clean = text.trim();
  if (!clean || clean.length > 400 || clean.split(/\s+/u).length > 60) return null;
  if (!/[\u0590-\u05FF]/u.test(clean) || /https?:|www\.|@|\d{5,}|[<>]/iu.test(clean)) return null;
  if (inspectMessage(clean).flags.length) return null;
  if (forbidden.some(word => word && clean.includes(word))) return null;
  return clean;
}

const codes = (state, mode) => ({
  mode,
  result: state.result && { code: state.result.code, tactic: state.result.tactic, reactionTurns: state.result.reactionTurns, reported: state.result.reported, sharedPersonal: state.result.sharedPersonal, continuedAfterFlag: state.result.continuedAfterFlag, agentRole: state.result.agentRole },
  completedGoal: state.completedGoal ?? null,
  badges: state.badges,
  goal: state.goal ?? null,
  next: state.next ?? null
});

// What the frontend gets. No reason, role or tactic of the recommended character.
const publicView = (stored, message) => ({
  message: message ?? templateMessage(stored),
  completedGoal: stored.completedGoal, badges: stored.badges, goal: stored.goal, next: stored.next, mode: stored.mode
});

async function withTransaction(pool, fn) {
  const client = typeof pool.connect === 'function' ? await pool.connect() : pool;
  try {
    await client.query('BEGIN');
    const value = await fn(client);
    await client.query(value?.rollback ? 'ROLLBACK' : 'COMMIT');
    return value?.rollback ? value.retry : value;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    if (client !== pool) client.release?.();
  }
}

function createCoach({ pool, client = null, model = null }) {
  async function stored(db, userId, conversationId) {
    const { rows } = await db.query('SELECT status, result_json FROM agent_runs WHERE conversation_id = $1 AND user_id = $2', [conversationId, userId]);
    return rows[0];
  }

  async function run(userId, conversationId) {
    return withTransaction(pool, async db => {
      // Per-conversation lock: a duplicate request (e.g. StrictMode in dev) waits for the first and gets the same result.
      await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`coach:${conversationId}`]);
      const ended = await db.query('SELECT outcome_code FROM conversations WHERE id = $1 AND user_id = $2 AND ended_at IS NOT NULL', [conversationId, userId]);
      if (!ended.rows.length) return null;
      const previous = await stored(db, userId, conversationId);
      if (previous) return previous.status === 'skipped' ? { skipped: true } : publicView(previous.result_json);

      const state = { badges: [], calls: [] };
      const ctx = { db, userId, conversationId, state };
      // After a distress stop, no game or badges. The help screen is what matters.
      if (ended.rows[0].outcome_code === 'E') {
        await db.query(`INSERT INTO agent_runs (agent, user_id, conversation_id, mode, status) VALUES ('coach', $1, $2, 'rules', 'skipped') ON CONFLICT (conversation_id) DO NOTHING`, [userId, conversationId]);
        return { skipped: true };
      }

      let mode = 'rules', modelText = null;
      if (client && model) {
        await db.query('SAVEPOINT coach_ai');
        try {
          const out = await runAgent({ client, model, system: SYSTEM, tools: coachTools, input: { task: 'coach_after_conversation' }, ctx });
          state.calls.push(...out.calls);
          modelText = out.text;
          mode = 'ai';
        } catch {
          // Model failed: roll back what it wrote and fall back to rules. Provider details are not logged.
          await db.query('ROLLBACK TO SAVEPOINT coach_ai');
          Object.assign(state, { badges: [], calls: [], goal: undefined, next: undefined, completedGoal: undefined, goalsChecked: false, result: undefined, scenarios: undefined });
        }
      }
      await runRules(ctx, coachTools);
      await conversationResult(ctx);

      const result = codes(state, mode);
      const inserted = await db.query(
        `INSERT INTO agent_runs (agent, user_id, conversation_id, mode, tools_called, status, result_json)
         VALUES ('coach', $1, $2, $3, $4::jsonb, 'ok', $5::jsonb) ON CONFLICT (conversation_id) DO NOTHING RETURNING id`,
        [userId, conversationId, mode, JSON.stringify(state.calls), JSON.stringify(result)]);
      // A parallel run already saved a result: roll back ours and return theirs.
      if (!inserted.rows.length) return { rollback: true, retry: { retry: true } };

      const names = (state.scenarios ?? []).map(a => a.name);
      // Model wording is used only after safety checks; otherwise use grounded deterministic feedback.
      const message = mode === 'ai' ? (safeModelText(modelText, names) ?? templateMessage(result)) : templateMessage(result);
      return publicView(result, message);
    }).catch(error => {
      // Conflict with a parallel run (unique): return the result that was already saved.
      if (error?.code === '23505') return { retry: true };
      throw error;
    }).then(async value => {
      if (!value?.retry) return value;
      const again = await stored(pool, userId, conversationId);
      return again?.status === 'skipped' ? { skipped: true } : again && publicView(again.result_json);
    });
  }

  return { run };
}

module.exports = { createCoach, templateMessage, safeModelText, SYSTEM };
