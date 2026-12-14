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

test('completed summary reveals agent and metadata-only timeline', async () => {
  const timeline = [{turn:1,sender:'agent',key:'warning',kind:'red',nameHe:'warning',tipHe:'tip'}];
  const responses = [[],[{role:'harmful',tactic:'secrecy',first_red_flag_turn:1,user_messages_count:2}],[],timeline,[],[]];
  const calls=[];
  const client={query:async(sql,params)=>{calls.push([sql,params]);return {rows:responses.shift()};},release(){}};
  const result=await createReportRepository({connect:async()=>client}).reportConversation('user','chat');
  assert.deepEqual(result.agent,{role:'harmful',tactic:'secrecy'});
  assert.deepEqual(result.timeline,timeline);
  assert.equal(result.reactionTurns,1);
  assert.deepEqual(JSON.parse(calls[4][1][4]),result);
  assert.equal(calls[5][0],'COMMIT');
});
