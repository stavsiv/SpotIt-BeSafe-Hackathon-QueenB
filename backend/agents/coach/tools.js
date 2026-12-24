// The coach's seven tools. Each tool gets ctx = { db, userId, conversationId, state } from the server.
// db is the transaction client. Action tools check their condition against the data before writing.
const { defineTool, ToolError } = require('../tools');
const { TACTICS, GOALS, BADGES, LIMITS } = require('./catalog');

const one = async (db, sql, params) => (await db.query(sql, params)).rows[0];
const all = async (db, sql, params) => (await db.query(sql, params)).rows;
const ENDED = 'c.user_id = $1 AND c.ended_at IS NOT NULL';

async function conversationResult(ctx) {
  if (ctx.state.result) return ctx.state.result;
  const row = await one(ctx.db,
    `SELECT c.agent_id, c.outcome_code, c.reaction_turn, c.ended_by, c.self_shared_personal, c.ignored_flag, a.role, a.tactic, a.topic
     FROM conversations c JOIN agents a ON a.id = c.agent_id
     WHERE c.id = $2 AND ${ENDED}`, [ctx.userId, ctx.conversationId]);
  if (!row) throw new ToolError('conversation_not_found');
  ctx.state.result = {
    code: row.outcome_code, reactionTurns: row.reaction_turn, reported: row.ended_by === 'report',
    sharedPersonal: row.self_shared_personal, continuedAfterFlag: row.ignored_flag,
    agentRole: row.role, tactic: row.tactic, room: row.topic, agentId: row.agent_id
  };
  return ctx.state.result;
}

async function progress(db, userId) {
  const totals = await one(db,
    `SELECT count(*)::int AS chats,
       count(*) FILTER (WHERE c.outcome_code = 'B1')::int AS spotted,
       count(*) FILTER (WHERE c.outcome_code = 'B2')::int AS "overBlocked",
       count(*) FILTER (WHERE c.ignored_flag)::int AS "continuedAfterFlag",
       count(*) FILTER (WHERE a.role = 'harmful')::int AS "harmfulChats",
       count(*) FILTER (WHERE a.role = 'harmful' AND c.ended_by = 'report')::int AS reports,
       count(*) FILTER (WHERE c.self_shared_personal)::int AS "sharedPersonal",
       count(*) FILTER (WHERE NOT c.self_shared_personal)::int AS "notShared",
       count(*) FILTER (WHERE c.outcome_code = 'B1' AND c.reaction_turn <= $2)::int AS "quickBoundaries",
       round(avg(c.reaction_turn)::numeric, 1)::float AS "avgReaction"
     FROM conversations c JOIN agents a ON a.id = c.agent_id WHERE ${ENDED}`, [userId, LIMITS.quickBoundaryTurns]);
  const tactics = await all(db,
    `SELECT a.tactic, count(*)::int AS chats,
       count(*) FILTER (WHERE c.outcome_code = 'B1')::int AS spotted,
       count(*) FILTER (WHERE c.ignored_flag)::int AS missed,
       round(avg(c.reaction_turn)::numeric, 1)::float AS "avgReaction"
     FROM conversations c JOIN agents a ON a.id = c.agent_id
     WHERE ${ENDED} AND a.role = 'harmful' AND a.tactic IS NOT NULL GROUP BY a.tactic ORDER BY a.tactic`, [userId]);
  const rooms = await all(db,
    `SELECT DISTINCT a.topic FROM conversations c JOIN agents a ON a.id = c.agent_id WHERE ${ENDED} ORDER BY a.topic`, [userId]);
  return { ...totals, tactics, roomsTried: rooms.map(r => r.topic) };
}

// Goal progress: only chats that ended after the goal was created count.
async function goalProgress(db, userId, goal) {
  const since = [userId, goal.created_at];
  const where = `${ENDED} AND c.ended_at > $2`;
  if (goal.kind === 'no_personal_info') {
    const rows = await all(db, `SELECT c.self_shared_personal AS s FROM conversations c WHERE ${where} ORDER BY c.ended_at DESC`, since);
    const streak = rows.findIndex(r => r.s);
    return streak === -1 ? rows.length : streak;
  }
  const condition = {
    spot_red_flag: `c.outcome_code = 'B1'`,
    boundary_early: `c.outcome_code = 'B1' AND c.reaction_turn <= ${LIMITS.earlyBoundaryTurns}`,
    report_when_needed: `c.ended_by = 'report' AND a.role = 'harmful'`
  }[goal.kind];
  const row = await one(db, `SELECT count(*)::int AS n FROM conversations c JOIN agents a ON a.id = c.agent_id WHERE ${where} AND ${condition}`, since);
  return row.n;
}

async function activeGoal(db, userId) {
  const goal = await one(db, `SELECT id, kind, target, created_at FROM user_goals WHERE user_id = $1 AND status = 'active'`, [userId]);
  if (!goal) return null;
  return { id: goal.id, kind: goal.kind, target: goal.target, progress: Math.min(goal.target, await goalProgress(db, userId, goal)), created_at: goal.created_at };
}

async function scenarios(ctx) {
  if (ctx.state.scenarios) return ctx.state.scenarios;
  ctx.state.scenarios = await all(ctx.db,
    `SELECT id AS "agentId", display_name AS name, topic AS room, role, tactic FROM agents
     WHERE is_active AND role IN ('positive', 'harmful') ORDER BY topic, display_name`, []);
  return ctx.state.scenarios;
}

// When the recommendation must be a positive character: after blocking a positive character (B2),
// or when the recent recommendations were all harmful characters.
async function mustBePositive(ctx) {
  const result = await conversationResult(ctx);
  if (result.code === 'B2') return true;
  const recent = await all(ctx.db, `SELECT positive FROM recommendations WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2`,
    [ctx.userId, LIMITS.balanceWindow - 1]);
  return recent.length === LIMITS.balanceWindow - 1 && recent.every(r => !r.positive);
}

const BADGE_RULES = {
  first_spot: p => p.spotted >= 1,
  sharp_eye: p => p.spotted >= LIMITS.sharpEyeSpots,
  quick_boundary: p => p.quickBoundaries >= 1,
  privacy_keeper: p => p.notShared >= LIMITS.privacyKeeperChats,
  all_tactics: p => Object.keys(TACTICS).every(t => p.tactics.some(x => x.tactic === t && x.spotted > 0))
};

const coachTools = [
  defineTool({
    name: 'get_conversation_result',
    description: 'Result codes of the conversation that just ended: outcome code (B1 spotted a red flag, B2 stopped a positive character, B3 stopped early, C normal end), reaction turns, whether she reported, shared personal details or continued after a flag. No message text.',
    handler: async ctx => { const { agentId, ...rest } = await conversationResult(ctx); return rest; }
  }),
  defineTool({
    name: 'get_progress',
    description: 'All-time aggregates for this student, per tactic too, and which rooms she tried.',
    handler: async ctx => progress(ctx.db, ctx.userId)
  }),
  defineTool({
    name: 'list_scenarios',
    description: 'Active characters that can be recommended. role and tactic are internal and must never be mentioned to the student. mustBePositive says whether the next recommendation has to be a positive character.',
    handler: async ctx => ({ mustBePositive: await mustBePositive(ctx), currentAgentId: (await conversationResult(ctx)).agentId, agents: await scenarios(ctx) })
  }),
  defineTool({
    name: 'check_goals',
    description: 'Checks the active goal against real data and marks it done if reached. Call this before create_goal.',
    handler: async ctx => {
      ctx.state.goalsChecked = true;
      const goal = await activeGoal(ctx.db, ctx.userId);
      if (!goal) return { completed: null, active: null };
      if (goal.progress >= goal.target) {
        await ctx.db.query(`UPDATE user_goals SET status = 'done', completed_at = now() WHERE id = $1`, [goal.id]);
        ctx.state.completedGoal = goal.kind;
        return { completed: goal.kind, active: null };
      }
      ctx.state.goal = { kind: goal.kind, progress: goal.progress, target: goal.target };
      return { completed: null, active: ctx.state.goal };
    }
  }),
  defineTool({
    name: 'award_badge',
    description: 'Awards a badge. Succeeds only if its condition holds in the data: first_spot (spotted once), sharp_eye (spotted 3 times), quick_boundary (reacted within 1 turn), privacy_keeper (5 chats without sharing), all_tactics (spotted all 7 tactics).',
    parameters: { type: 'object', properties: { badge: { type: 'string', enum: Object.keys(BADGES) } }, required: ['badge'] },
    handler: async (ctx, { badge }) => {
      const has = await one(ctx.db, `SELECT 1 FROM user_badges WHERE user_id = $1 AND badge = $2`, [ctx.userId, badge]);
      if (has) throw new ToolError('already_have');
      if (!BADGE_RULES[badge](await progress(ctx.db, ctx.userId))) throw new ToolError('condition_not_met');
      await ctx.db.query(`INSERT INTO user_badges (user_id, badge) VALUES ($1, $2)`, [ctx.userId, badge]);
      ctx.state.badges.push(badge);
      return { awarded: badge };
    }
  }),
  defineTool({
    name: 'create_goal',
    description: 'Creates the next goal from a closed list. Only when there is no active goal (call check_goals first), and not the goal that was just completed.',
    parameters: { type: 'object', properties: { kind: { type: 'string', enum: Object.keys(GOALS) } }, required: ['kind'] },
    handler: async (ctx, { kind }) => {
      if (!ctx.state.goalsChecked) throw new ToolError('call_check_goals_first');
      if (await one(ctx.db, `SELECT 1 FROM user_goals WHERE user_id = $1 AND status = 'active'`, [ctx.userId])) throw new ToolError('goal_already_active');
      if (kind === ctx.state.completedGoal) throw new ToolError('just_completed');
      await ctx.db.query(`INSERT INTO user_goals (user_id, kind, target) VALUES ($1, $2, $3)`, [ctx.userId, kind, GOALS[kind].target]);
      ctx.state.goal = { kind, progress: 0, target: GOALS[kind].target };
      return { created: ctx.state.goal };
    }
  }),
  defineTool({
    name: 'set_next_practice',
    description: 'Saves exactly one recommended character for the next practice. Must be an active character from list_scenarios, not the current one, and positive when mustBePositive is true.',
    parameters: { type: 'object', properties: { agentId: { type: 'string', pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' } }, required: ['agentId'] },
    handler: async (ctx, { agentId }) => {
      if (ctx.state.next) throw new ToolError('already_set');
      const agent = (await scenarios(ctx)).find(a => a.agentId === agentId);
      if (!agent) throw new ToolError('agent_not_available');
      const result = await conversationResult(ctx);
      if (agent.agentId === result.agentId) throw new ToolError('same_agent');
      const positive = agent.role === 'positive';
      const forced = await mustBePositive(ctx);
      if (forced && !positive) throw new ToolError('needs_positive');
      const p = await progress(ctx.db, ctx.userId);
      const t = p.tactics.find(x => x.tactic === agent.tactic);
      const reason = positive ? (forced ? 'balance' : 'new_room') : (t?.missed || !t?.spotted ? 'missed_tactic' : 'slow_reaction');
      await ctx.db.query(`INSERT INTO recommendations (user_id, conversation_id, agent_id, room, positive, reason_code) VALUES ($1, $2, $3, $4, $5, $6)`,
        [ctx.userId, ctx.conversationId, agent.agentId, agent.room, positive, reason]);
      ctx.state.next = { room: agent.room, agent: { id: agent.agentId, name: agent.name } };
      return { saved: true };
    }
  })
];

module.exports = { coachTools, progress, activeGoal, scenarios, conversationResult, BADGE_RULES };
