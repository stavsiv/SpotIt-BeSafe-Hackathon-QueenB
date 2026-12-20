const test = require('node:test');
const assert = require('node:assert/strict');
const {createConversationRepository,openingFor}=require('./conversation');
test('opening is topic-specific and unknown topic is neutral',()=>{
  assert.notEqual(openingFor('food'),openingFor('sport'));
  assert.equal(openingFor('__proto__'),openingFor('unknown'));
});
test('start returns opening without exposing role or storing text',async()=>{
  const calls=[];
  const client={query:async(sql,params)=>{calls.push([sql,params]);return {rows:sql.includes('FROM users')?[{age_band:'12-13'}]:sql.includes('FROM agents')?[{id:'a',display_name:'נועה',max_level:3}]:sql.includes('INSERT')?[{id:'c',started_at:'now'}]:[]};},release(){}};
  const result=await createConversationRepository({connect:async()=>client}).startConversation('u','food','a');
  assert.deepEqual(result.openingMessage,{text:'הייי! מתוק או מלוח? אני תמיד מתלבטת חח',sender:'agent',turn:0});
  assert.deepEqual(result.agent,{id:'a',name:'נועה'});
  assert.deepEqual(calls.find(([sql])=>sql.includes('INSERT'))[1],['u','a','12-13',1]);
});
test('missing consent prevents creation',async()=>{
  const calls=[];
  const client={query:async(sql)=>{calls.push(sql);return {rows:[]};},release(){}};
  assert.equal(await createConversationRepository({connect:async()=>client}).startConversation('u','food','a'),null);
  assert.equal(calls.at(-1),'ROLLBACK');
});
