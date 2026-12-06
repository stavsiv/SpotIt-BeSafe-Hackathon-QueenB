const test=require('node:test');
const assert=require('node:assert/strict');
const {createEngine}=require('./engine');
const {createContentCatalog}=require('./catalog');
const {createClaudeService}=require('./claude');
function fixture(overrides={}){
 const calls=[];
 const chat={agent_id:'a',topic:'hobby',role:'positive',max_level:3,is_active:true,consent_status:'granted',age_band_at_start:'12-13',max_level_allowed:1,user_messages_count:0,...overrides};
 const client={async query(sql,params){calls.push([sql,params]);return {rows:sql.startsWith('SELECT c.*')?[chat]:[]};},release(){}};
 const candidates=['a','b'].map(id=>({id,topic:'hobby',role:'positive',intent:'general',interest:'photography',level:0,reviewed:true,text:id==='a'?'צילום זה כיף!':'צילום זה יצירתי!'}));
 const engine=createEngine({pool:{connect:async()=>client},claude:createClaudeService({}),contentCatalog:createContentCatalog({approvedResponses:candidates})});
 return {engine,calls,chat};
}
test('normal reply uses context without writing message text',async()=>{
 const {engine,calls}=fixture();const message='אני אוהבת לצלם';
 const result=await engine.sendMessage('u','c',message);
 assert.equal(result.ended,false);assert.equal(result.text,'צילום זה כיף!');
 assert.ok(calls.some(([sql])=>sql==='COMMIT'));
 assert.ok(!JSON.stringify(calls).includes(message));
});
test('distress stops before provider or catalog access',async()=>{
 const {engine,calls}=fixture();
 const result=await engine.sendMessage('u','c','אני לא רוצה לחיות');
 assert.equal(result.ended,true);assert.equal(result.reason,'distress');
 assert.equal(calls.find(([sql])=>sql.startsWith('UPDATE'))[1][10],'E');
});
test('closed or revoked consent blocks messages',async()=>{
 for(const overrides of [{ended_at:'now'},{consent_status:'revoked'}]){
 const {engine,calls}=fixture(overrides);
 assert.equal(await engine.sendMessage('u','c','שלום'),null);
 assert.equal(calls.at(-1)[0],'ROLLBACK');
 }
});
test('second turn remembers interest and prefers unused response',async()=>{
 const {engine,chat}=fixture();
 const first=await engine.sendMessage('u','c','אני אוהבת לצלם');
 chat.user_messages_count=1;
 const second=await engine.sendMessage('u','c','כן');
 assert.notEqual(first.text,second.text);
});
