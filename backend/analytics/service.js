// Builds the API responses from the queries, KPIs and recommendations.
const { toKpis, suppressGroup, outcomeDistribution, learningDelta, learningOverall, MIN_GROUP } = require('./kpis');
const { generalFindings, userFindings } = require('./recommendations');

function createAnalyticsService(repo) {
  async function overview(filters) {
    const { totals, outcomes } = await repo.overview(filters);
    const learning = learningOverall(await repo.reactions(filters));
    if ((totals?.users ?? 0) < MIN_GROUP) return { suppressed: true, users: totals?.users ?? 0, learning };
    return { suppressed: false, ...toKpis(totals), outcomes: outcomeDistribution(outcomes), learning };
  }

  async function breakdown(by, filters) {
    const rows = await repo.breakdown(by, filters);
    return rows.map(r => suppressGroup(r, by === 'agent'
      ? { key: r.key, agentName: r.agent_name, agentRole: r.agent_role, tactic: r.tactic, topic: r.topic }
      : { key: r.key }));
  }

  async function flags(filters) {
    const rows = await repo.flags(filters);
    return rows.map(r => (r.users < MIN_GROUP
      ? { key: r.key, kind: r.kind, nameHe: r.name_he, sender: r.sender, tactic: r.tactic, suppressed: true }
      : { key: r.key, kind: r.kind, nameHe: r.name_he, sender: r.sender, tactic: r.tactic, suppressed: false, events: r.events, chats: r.chats, users: r.users }));
  }

  // Per anonymous code. This is user level, so the rule of 5 does not apply (public_ref only, no identifying details).
  async function users(filters) {
    const [rows, reactions] = await Promise.all([repo.perUser(filters), repo.reactions(filters)]);
    const byRef = new Map(reactions.map(r => [r.public_ref, learningDelta(r.turns)]));
    return rows.map(r => ({
      publicRef: r.public_ref, ageBand: r.age_band, lastChatAt: r.last_chat_at,
      distressStops: r.distress_stops ?? 0, learning: byRef.get(r.public_ref) ?? null, ...toKpis(r)
    }));
  }

  async function report(filters) {
    const [ov, byTactic, byTopic, byAge, byAgent, flagRows, userRows] = await Promise.all([
      overview(filters), breakdown('tactic', filters), breakdown('topic', filters), breakdown('ageBand', filters),
      breakdown('agent', filters), flags(filters), users(filters)
    ]);
    return {
      generatedAt: new Date().toISOString(), filters,
      overview: ov, byTactic, byTopic, byAge, byAgent, flags: flagRows, users: userRows,
      findings: { general: generalFindings({ overview: ov, byTactic, byTopic, byAge, learning: ov.learning }), perUser: userFindings(userRows) }
    };
  }

  return { overview, breakdown, flags, users, report };
}

module.exports = { createAnalyticsService };
