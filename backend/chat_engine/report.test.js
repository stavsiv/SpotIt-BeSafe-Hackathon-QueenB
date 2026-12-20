const test = require('node:test');
const assert = require('node:assert/strict');
const { feedback, createReportRepository } = require('./report');
test('distinguishes observed warning, early exit and positive agent', () => {
  assert.equal(feedback('harmful', 0).code, 'B1');
  assert.equal(feedback('harmful', null).code, 'B3');
  assert.equal(feedback('positive', null).code, 'B2');
});
test('missing or unauthorized conversation cannot be reported', async () => {
  const calls = [];
  const client = { query: async (sql, params) => { calls.push([sql, params]); return { rows: [] }; }, release() {} };
  const repo = createReportRepository({ connect: async () => client });
  assert.equal(await repo.reportConversation('user', 'chat'), null);
  assert.deepEqual(calls[1][1], ['chat', 'user']);
  assert.equal(calls[2][0], 'ROLLBACK');
});

test('harmful-agent feedback explains the specific tactic',()=>{
 const cases=[
  ['commercial_pressure',/תרופה|מוצר/],
  ['body_comparison',/גופים|גוף/],
  ['secrecy',/סוד|מבוגר/],
  ['gift',/מתנה/],
  ['meeting_request',/פגישה|נפגשים|מפגש/],
  ['isolation',/לבודד|חברים|להתרחק/],
  ['photo_request',/תמונה/]
 ];
 for(const [tactic,pattern] of cases){
  const result=feedback('harmful',3,tactic);
  assert.equal(result.code,'B1');
  assert.match(result.title,pattern);
  assert.match(result.text,pattern);
 }
});
