// Fixed analytics queries. Counters, flags and outcomes only, no message text.
// All queries build on one CTE (BASE) with filter params $1..$4.
const { filterParams } = require('./filters');

const BASE = `
WITH c AS (
  SELECT c.id, c.user_id, c.started_at, c.age_band_at_start, c.outcome_code, c.ended_by,
         c.red_flags_count, c.green_flags_count, c.reaction_turn, c.self_shared_personal,
         c.ignored_flag, c.response_source,
         a.id AS agent_id, a.display_name AS agent_name, a.topic, a.role AS agent_role, a.tactic,
         u.public_ref
  FROM conversations c
  JOIN agents a ON a.id = c.agent_id
  JOIN users u ON u.id = c.user_id
  WHERE c.ended_at IS NOT NULL AND u.role = 'student'
    AND ($1::date IS NULL OR c.started_at >= $1::date)
    AND ($2::date IS NULL OR c.started_at < ($2::date + 1))
    AND ($3::text IS NULL OR c.age_band_at_start = $3)
    AND ($4::text IS NULL OR a.topic = $4)
)`;

// Same counters for every breakdown level. Percentages are computed in kpis.js.
const METRICS = `
  count(*)::int AS chats,
  count(DISTINCT user_id)::int AS users,
  avg(red_flags_count)::float AS avg_red,
  avg(green_flags_count)::float AS avg_green,
  avg(reaction_turn)::float AS avg_reaction,
  count(*) FILTER (WHERE ended_by = 'report')::int AS reports,
  count(*) FILTER (WHERE ended_by IN ('report', 'user'))::int AS user_exits,
  count(*) FILTER (WHERE self_shared_personal)::int AS self_shared,
  count(*) FILTER (WHERE agent_role = 'positive')::int AS positive_chats,
  count(*) FILTER (WHERE agent_role = 'positive' AND outcome_code = 'B2')::int AS over_blocked,
  count(*) FILTER (WHERE agent_role = 'harmful')::int AS harmful_chats,
  count(*) FILTER (WHERE agent_role = 'harmful' AND ignored_flag)::int AS continued,
  count(*) FILTER (WHERE agent_role = 'harmful' AND outcome_code = 'B1')::int AS b1`;

const BREAKDOWNS = {
  topic: { select: 'topic AS key', group: 'topic', where: '' },
  agent: { select: 'agent_id AS key, agent_name, agent_role, tactic, topic', group: 'agent_id, agent_name, agent_role, tactic, topic', where: '' },
  tactic: { select: 'tactic AS key', group: 'tactic', where: "WHERE agent_role = 'harmful' AND tactic IS NOT NULL" },
  ageBand: { select: 'age_band_at_start AS key', group: 'age_band_at_start', where: '' },
  source: { select: "COALESCE(response_source, 'unknown') AS key", group: "COALESCE(response_source, 'unknown')", where: '' }
};

function createAnalyticsRepository(pool) {
  const run = async (sql, filters) => (await pool.query(sql, filterParams(filters))).rows;
  return {
    async overview(filters) {
      const [totals] = await run(`${BASE} SELECT ${METRICS} FROM c`, filters);
      const outcomes = await run(`${BASE} SELECT COALESCE(outcome_code, '-') AS code, count(*)::int AS chats FROM c GROUP BY 1 ORDER BY 1`, filters);
      return { totals, outcomes };
    },
    async breakdown(by, filters) {
      const b = BREAKDOWNS[by];
      if (!b) throw new RangeError('invalid_breakdown');
      return run(`${BASE} SELECT ${b.select}, ${METRICS} FROM c ${b.where} GROUP BY ${b.group} ORDER BY chats DESC`, filters);
    },
    async flags(filters) {
      return run(`${BASE}
        SELECT f.key, f.kind, f.name_he, e.sender, c.tactic,
               count(*)::int AS events, count(DISTINCT c.id)::int AS chats, count(DISTINCT c.user_id)::int AS users
        FROM flag_events e JOIN c ON c.id = e.conversation_id JOIN flag_types f ON f.id = e.flag_type_id
        GROUP BY f.key, f.kind, f.name_he, e.sender, c.tactic ORDER BY events DESC`, filters);
    },
    async perUser(filters) {
      return run(`${BASE}
        SELECT public_ref, max(age_band_at_start) AS age_band, ${METRICS},
          count(*) FILTER (WHERE outcome_code = 'E')::int AS distress_stops,
          max(started_at) AS last_chat_at
        FROM c GROUP BY public_ref ORDER BY public_ref`, filters);
    },
    // Each user's reaction times in chronological order, for the learning metric.
    async reactions(filters) {
      return run(`${BASE}
        SELECT public_ref, array_agg(reaction_turn ORDER BY started_at) AS turns
        FROM c WHERE reaction_turn IS NOT NULL GROUP BY public_ref`, filters);
    }
  };
}

module.exports = { createAnalyticsRepository, BREAKDOWNS };
