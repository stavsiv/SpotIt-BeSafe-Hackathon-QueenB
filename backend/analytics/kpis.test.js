const test = require('node:test');
const assert = require('node:assert/strict');
const k = require('./kpis');

const row = { chats: 20, users: 6, avg_red: 1.55, avg_green: 0.9, avg_reaction: 2.34, reports: 3, user_exits: 8,
  self_shared: 2, positive_chats: 10, over_blocked: 1, harmful_chats: 10, continued: 3, b1: 4 };

test('raw counters become rounded KPI rates', () => {
  const r = k.toKpis(row);
  assert.equal(r.avgRedFlags, 1.6);
  assert.equal(r.avgReactionTurns, 2.3);
  assert.equal(r.reportRate, 38);
  assert.equal(r.selfShareRate, 10);
  assert.equal(r.overBlockingRate, 10);
  assert.equal(r.continuedAfterFlagRate, 30);
  assert.equal(r.recognitionRate, 40);
});

test('rates with no denominator are null, not zero', () => {
  const r = k.toKpis({ ...row, positive_chats: 0, over_blocked: 0, user_exits: 0 });
  assert.equal(r.overBlockingRate, null);
  assert.equal(r.reportRate, null);
});

test('groups under 5 users are suppressed without numbers', () => {
  const s = k.suppressGroup({ ...row, users: 4 }, { key: 'gift' });
  assert.deepEqual(s, { key: 'gift', suppressed: true });
  assert.equal(k.suppressGroup(row, { key: 'gift' }).suppressed, false);
});

test('learning compares first and second half, needs 4 reactions', () => {
  assert.equal(k.learningDelta([3, 2, 1]), null);
  assert.deepEqual(k.learningDelta([4, 4, 2, 2]), { first: 4, second: 2, delta: 2 });
  assert.deepEqual(k.learningDelta([5, 3, 9, 1, 1]), { first: 4, second: 1, delta: 3 });
});

test('overall learning is suppressed under 5 users', () => {
  const rows = Array.from({ length: 4 }, () => ({ turns: [4, 4, 2, 2] }));
  assert.equal(k.learningOverall(rows).suppressed, true);
  assert.equal(k.learningOverall([...rows, { turns: [2, 2, 2, 2] }]).delta, 1.6);
});
