// מצב חוקים: אותם כלים בדיוק, אבל ההחלטות לפי לוגיקה קבועה. רץ כשאין מפתח OpenAI,
// כשהמודל נכשל, וגם כדי להשלים מה שהמודל לא עשה (מטרה או המלצה חסרות).
const { GOALS, BADGES, TACTICS } = require('./catalog');

const byName = tools => Object.fromEntries(tools.map(t => [t.name, t]));

function pickGoal(p, completed) {
  const order = [];
  if (p.sharedPersonal > 0) order.push('no_personal_info');
  if (p.continuedAfterFlag > 0) order.push('spot_red_flag');
  if (p.avgReaction != null && p.avgReaction > 2) order.push('boundary_early');
  if (p.harmfulChats > p.reports) order.push('report_when_needed');
  order.push('spot_red_flag', 'boundary_early', 'no_personal_info', 'report_when_needed');
  return order.find(kind => kind !== completed && GOALS[kind]);
}

// דמות פוגענית: הטקטיקה החלשה ביותר קודם (המשיכה אחרי דגל, לא זוהתה אף פעם, תגובה איטית).
// דמות חיובית: חדר שעוד לא נוסה, ואם אין, סבב קבוע לפי מספר השיחות.
function pickNext(list, p, mustBePositive) {
  const others = list.agents.filter(a => a.agentId !== list.currentAgentId);
  const stat = tactic => p.tactics.find(t => t.tactic === tactic) ?? { missed: 0, spotted: 0, avgReaction: null };
  const harmful = others.filter(a => a.role === 'harmful' && TACTICS[a.tactic])
    .sort((a, b) => {
      const x = stat(a.tactic), y = stat(b.tactic);
      return (y.missed - x.missed) || ((x.spotted > 0) - (y.spotted > 0)) || ((y.avgReaction ?? 0) - (x.avgReaction ?? 0)) || a.name.localeCompare(b.name);
    });
  if (!mustBePositive && harmful.length) return harmful[0];
  const positive = others.filter(a => a.role === 'positive');
  if (!positive.length) return null;
  const fresh = positive.filter(a => !p.roomsTried.includes(a.room));
  const pool = fresh.length ? fresh : positive;
  return pool[p.chats % pool.length];
}

async function runRules(ctx, tools) {
  const t = byName(tools);
  const call = async (name, args = {}) => {
    const outcome = await t[name].run(ctx, args);
    ctx.state.calls.push({ name, ok: outcome.ok, error: outcome.error });
    return outcome;
  };
  await call('get_conversation_result');
  const p = (await call('get_progress')).result;
  const list = (await call('list_scenarios')).result;
  if (!ctx.state.goalsChecked) await call('check_goals');
  for (const badge of Object.keys(BADGES)) if (!(await hasBadge(ctx, badge))) await call('award_badge', { badge });
  if (!ctx.state.goal) {
    const kind = pickGoal(p, ctx.state.completedGoal);
    if (kind) await call('create_goal', { kind });
  }
  if (!ctx.state.next) {
    const agent = pickNext(list, p, list.mustBePositive);
    if (agent) await call('set_next_practice', { agentId: agent.agentId });
  }
}

// לא מנסים להעניק תג שכבר קיים, כדי שיומן הכלים יישאר קצר.
async function hasBadge(ctx, badge) {
  const { rows } = await ctx.db.query('SELECT 1 FROM user_badges WHERE user_id = $1 AND badge = $2', [ctx.userId, badge]);
  return rows.length > 0;
}

module.exports = { runRules, pickGoal, pickNext };
