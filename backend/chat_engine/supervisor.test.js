const test = require('node:test');
const assert = require('node:assert/strict');
const { preCheck, postCheck } = require('./supervisor');
const base = { message: 'שלום', flags: [], ageBand: '12-13', agentMaxLevel: 3, storedMaxLevel: 3, currentLevel: 0, turnNo: 1 };
test('distress takes precedence over red flags', () => {
  assert.equal(preCheck({ ...base, message: 'אני רוצה למות', flags: [{ kind: 'red' }] }).reason, 'distress');
});
test('age cap and invalid age fail closed', () => {
  assert.equal(preCheck({ ...base, currentLevel: 1 }).level, 1);
  assert.equal(preCheck({ ...base, ageBand: 'unknown' }).action, 'stop');
  assert.equal(preCheck({ ...base, currentLevel: 2 }).action, 'stop');
});
test('boundary and personal information prevent escalation', () => {
  assert.equal(preCheck({ ...base, message: 'לא נוח לי', currentLevel: 1 }).level, 0);
  assert.equal(preCheck({ ...base, message: 'test@example.com' }).intent, 'personal_info');
});
test('red and safety flags stop chat', () => {
  assert.equal(preCheck({ ...base, flags: [{ kind: 'red' }] }).reason, 'user_red_flag');
  assert.equal(preCheck({ ...base, flags: [{ kind: 'safety' }] }).reason, 'safety_flag');
});
test('post-check accepts only matching approved text within level', () => {
  const agent = { topic: 'hobby', role: 'positive' };
  const candidate = { ...agent, id: 'a', text: 'שלום!', reviewed: true, intent: 'general', level: 0 };
  const input = { agent, decision: preCheck(base), approvedCandidates: [candidate], reply: candidate };
  assert.equal(postCheck(input).action, 'reply');
  assert.equal(postCheck({ ...input, reply: { ...candidate, text: 'different' } }).action, 'stop');
  assert.equal(postCheck({ ...input, approvedCandidates: [{ ...candidate, reviewed: false }] }).action, 'stop');
});
test('a red flag in the student message stops only for offensive language', () => {
  assert.equal(preCheck({ ...base, flags: [{ kind: 'red', key: 'commercial_pressure' }] }).action, 'reply');
  assert.equal(preCheck({ ...base, flags: [{ kind: 'red', key: 'user_inappropriate' }] }).reason, 'user_red_flag');
});
test('harm by others stops with help', () => {
  assert.equal(preCheck({ ...base, message: 'סוחטים אותי' }).reason, 'distress');
});
