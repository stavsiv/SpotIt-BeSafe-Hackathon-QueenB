const test=require('node:test');
const assert=require('node:assert/strict');
const {classifyInterest}=require('./context');
const {createMemory}=require('./memory');
const {syntheticContext}=require('./synthetic-context');
for(const [topic,message,interest] of [['sport','אני אוהבת כדורעף','volleyball'],['food','פיצה','pizza'],['hobby','לקרוא','reading'],['series','פנטזיה','fantasy']]){
 test('registered player context: '+interest,()=>{
  assert.equal(syntheticContext(message,'new-user',{}),null);
  const value=classifyInterest(topic,message,'general');
  assert.equal(value,interest);
  const memory=createMemory();
  memory.remember('conversation',value,'reply','תגובה',{interest:value});
  assert.equal(memory.get('conversation').interest,interest);
  assert.equal(memory.get('other').interest,'general');
 });
}
