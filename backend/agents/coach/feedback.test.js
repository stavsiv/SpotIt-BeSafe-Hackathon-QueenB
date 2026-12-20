const test = require('node:test');
const assert = require('node:assert/strict');
const { templateMessage } = require('./index');

test('coach explicitly praises a student who reports harmful commercial pressure', () => {
  const message = templateMessage({
    result: {
      code: 'B3',
      tactic: 'commercial_pressure',
      agentRole: 'harmful',
      reported: true,
      reactionTurns: null,
      sharedPersonal: false,
      continuedAfterFlag: false
    },
    badges: []
  });
  assert.match(message, /דיווחת/);
  assert.match(message, /לחץ מסחרי/);
  assert.doesNotMatch(message, /שיחה נעימה/);
});

test('coach gives specific recognition for spotting a harmful tactic', () => {
  const message = templateMessage({
    result: {
      code: 'B1',
      tactic: 'commercial_pressure',
      agentRole: 'harmful',
      reported: false,
      reactionTurns: 1,
      sharedPersonal: false,
      continuedAfterFlag: false
    },
    badges: []
  });
  assert.match(message, /זיהית לחץ מסחרי/);
  assert.match(message, /שמרת על הגבולות/);
});

test('coach does not claim a red flag was spotted when student simply stopped early', () => {
  const message = templateMessage({
    result: {
      code: 'B3',
      tactic: 'secrecy',
      agentRole: 'harmful',
      reported: false,
      reactionTurns: null,
      sharedPersonal: false,
      continuedAfterFlag: false
    },
    badges: []
  });
  assert.match(message, /בחרת לעצור/);
  assert.doesNotMatch(message, /זיהית בקשת סודיות/);
});
