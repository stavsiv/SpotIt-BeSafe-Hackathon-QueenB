const test = require('node:test');
const assert = require('node:assert/strict');
const { generalFindings, userFindings } = require('./recommendations');

test('general findings flag weak tactics and topics, skip suppressed groups', () => {
  const f = generalFindings({
    overview: { suppressed: false, selfShareRate: 12, overBlockingRate: 9 },
    byTactic: [{ key: 'body_comparison', suppressed: false, recognitionRate: 29 }, { key: 'gift', suppressed: true }, { key: 'photo_request', suppressed: false, recognitionRate: 74 }],
    byTopic: [{ key: 'food', suppressed: false, continuedAfterFlagRate: 33 }],
    byAge: [{ key: '12-13', suppressed: false, recognitionRate: 35 }, { key: '14+', suppressed: false, recognitionRate: 60 }],
    learning: { suppressed: false, users: 8, first: 3.1, second: 1.8, delta: 1.3 }
  });
  const codes = f.map(x => x.code);
  assert.deepEqual(codes.slice(0, 2).sort(), ['high_continued', 'low_recognition']);
  assert.ok(codes.includes('high_self_share'));
  assert.ok(codes.includes('ok_over_blocking'));
  assert.ok(codes.includes('age_gap'));
  assert.ok(codes.includes('learning_up'));
  assert.equal(f.filter(x => x.code === 'low_recognition').length, 1);
  assert.match(f.find(x => x.code === 'low_recognition').text, /השוואת גוף/);
});

test('per-user findings use public_ref only and put distress first', () => {
  const f = userFindings([
    { publicRef: 'U-B', distressStops: 0, counts: { continued: 3, overBlocked: 0, selfShared: 2 }, learning: null },
    { publicRef: 'U-A', distressStops: 1, counts: {}, learning: null },
    { publicRef: 'U-C', distressStops: 0, counts: { overBlocked: 3 }, learning: { delta: 1 } }
  ]);
  assert.equal(f[0].publicRef, 'U-A');
  assert.equal(f[0].code, 'distress');
  assert.deepEqual(f.map(x => x.code).sort(), ['boundary_practice', 'distress', 'over_blocking', 'privacy']);
  assert.ok(f.every(x => Object.keys(x).every(key => ['publicRef', 'code', 'severity', 'text'].includes(key))));
});
