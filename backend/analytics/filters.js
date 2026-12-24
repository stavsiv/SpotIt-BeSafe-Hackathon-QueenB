// Validates analytics filter params (from the query string).
const AGE_BANDS = ['12-13', '14+'];
const TOPIC_RE = /^[a-z_]{1,20}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseFilters(query = {}) {
  const f = { from: null, to: null, ageBand: null, topic: null };
  if (query.from != null && query.from !== '') {
    if (!DATE_RE.test(query.from)) return { error: 'invalid_from' };
    f.from = query.from;
  }
  if (query.to != null && query.to !== '') {
    if (!DATE_RE.test(query.to)) return { error: 'invalid_to' };
    f.to = query.to;
  }
  if (query.ageBand != null && query.ageBand !== '') {
    if (!AGE_BANDS.includes(query.ageBand)) return { error: 'invalid_ageBand' };
    f.ageBand = query.ageBand;
  }
  if (query.topic != null && query.topic !== '') {
    if (!TOPIC_RE.test(query.topic)) return { error: 'invalid_topic' };
    f.topic = query.topic;
  }
  return { filters: f };
}

// Param order matches $1..$4 in the base query (queries.js).
const filterParams = f => [f.from, f.to, f.ageBand, f.topic];

module.exports = { parseFilters, filterParams, AGE_BANDS };
