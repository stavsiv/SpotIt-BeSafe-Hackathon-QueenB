const test=require('node:test');
const assert=require('node:assert/strict');
const {classifyQuestion}=require('./context');
const {profileFor}=require('./characters');
const {draftResponses}=require('./catalog');
const {createOpenAIService}=require('./openai');
test('Ella answers preference question consistently',async()=>{
 const question=classifyQuestion('מה את אוהבת ?');
 assert.equal(question,'preference');
 const preference=profileFor('hobby','אלה').preference;
 const candidates=draftResponses.filter(c=>c.topic==='hobby'&&c.role==='positive').map(c=>({...c,reviewed:true}));
 const reply=await createOpenAIService({}).chooseReply({agent:{topic:'hobby',role:'positive'},intent:'general',level:0,candidates,interest:'music',question,preference});
 assert.equal(reply.text,'אני אוהבת פופ ומוזיקה קצבית :)');
});
