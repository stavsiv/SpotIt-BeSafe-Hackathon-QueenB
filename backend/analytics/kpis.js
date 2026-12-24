// Turns raw counters into KPIs and applies the rule of 5.
const MIN_GROUP = 5;

const round = (v, d = 1) => (v == null || Number.isNaN(v) ? null : Math.round(v * 10 ** d) / 10 ** d);
const rate = (part, whole) => (whole ? round((100 * part) / whole, 0) : null);

function toKpis(r) {
  return {
    chats: r.chats ?? 0,
    users: r.users ?? 0,
    avgRedFlags: round(r.avg_red),
    avgGreenFlags: round(r.avg_green),
    avgReactionTurns: round(r.avg_reaction),
    reportRate: rate(r.reports, r.user_exits),
    selfShareRate: rate(r.self_shared, r.chats),
    overBlockingRate: rate(r.over_blocked, r.positive_chats),
    continuedAfterFlagRate: rate(r.continued, r.harmful_chats),
    recognitionRate: rate(r.b1, r.harmful_chats),
    counts: {
      reports: r.reports ?? 0, userExits: r.user_exits ?? 0, selfShared: r.self_shared ?? 0,
      positiveChats: r.positive_chats ?? 0, overBlocked: r.over_blocked ?? 0,
      harmfulChats: r.harmful_chats ?? 0, continued: r.continued ?? 0, b1: r.b1 ?? 0
    }
  };
}

// Aggregate group with fewer than 5 users: return only the key, no numbers.
function suppressGroup(row, extra = {}) {
  if ((row.users ?? 0) < MIN_GROUP) return { ...extra, suppressed: true };
  return { ...extra, suppressed: false, ...toKpis(row) };
}

function outcomeDistribution(outcomes) {
  const total = outcomes.reduce((s, o) => s + o.chats, 0);
  return outcomes.map(o => ({ code: o.code, chats: o.chats, rate: rate(o.chats, total) }));
}

// Learning: avg reaction in the first half minus the second half. Positive = improvement (faster reaction).
const MIN_REACTIONS_FOR_LEARNING = 4;
function learningDelta(turns) {
  if (!Array.isArray(turns) || turns.length < MIN_REACTIONS_FOR_LEARNING) return null;
  const half = Math.floor(turns.length / 2);
  const avg = a => a.reduce((s, v) => s + v, 0) / a.length;
  const first = avg(turns.slice(0, half));
  const second = avg(turns.slice(turns.length - half));
  return { first: round(first), second: round(second), delta: round(first - second) };
}

function learningOverall(reactionRows) {
  const deltas = reactionRows.map(r => learningDelta(r.turns)).filter(Boolean);
  if (deltas.length < MIN_GROUP) return { suppressed: true, users: deltas.length };
  const avg = k => round(deltas.reduce((s, d) => s + d[k], 0) / deltas.length);
  return { suppressed: false, users: deltas.length, first: avg('first'), second: avg('second'), delta: avg('delta') };
}

module.exports = { MIN_GROUP, MIN_REACTIONS_FOR_LEARNING, toKpis, suppressGroup, outcomeDistribution, learningDelta, learningOverall, round, rate };
