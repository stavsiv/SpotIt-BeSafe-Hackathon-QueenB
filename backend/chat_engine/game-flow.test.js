const test=require('node:test');
const assert=require('node:assert/strict');
const {createEngine}=require('./engine');
const {createOpenAIService}=require('./openai');
const {createContentCatalog}=require('./catalog');
function fixture(){
 const events=[],calls=[];
 const chat={agent_id:'a',topic:'series',role:'harmful',tactic:'secrecy',max_level:2,is_active:true,consent_status:'granted',age_band_at_start:'12-13',max_level_allowed:1,user_messages_count:0};
 const flag={id:1,key:'secrecy_private_info',kind:'red',name_he:'סודיות',tip_he:'כדאי לשתף מבוגר'};
 const client={release(){},async query(sql,p=[]){
 calls.push([sql,p]);
 if(sql.startsWith('SELECT c.*'))return {rows:[chat]};
 if(sql.includes('COUNT(DISTINCT'))return {rows:[{missed:new Set(events.filter(e=>e.turn<p[1]).map(e=>e.turn)).size}]};
 if(sql.startsWith('SELECT id,key,kind'))return {rows:[flag]};
 if(sql.startsWith('INSERT INTO flag_events'))events.push({...flag,turn:p[3],sender:p[2]});
 if(sql.startsWith('SELECT e.turn_no'))return {rows:events};
 if(sql.startsWith('UPDATE conversations SET user_messages_count')){chat.user_messages_count=p[1];chat.first_red_flag_turn=p[4];if(p[9])chat.ended_at='now';}
 return {rows:[]};
 }};
 const candidate={id:'neutral',topic:'series',role:'harmful',intent:'general',level:0,reviewed:true,text:'אפשר לדבר על סדרות.'};
 const engine=createEngine({pool:{connect:async()=>client},openai:createOpenAIService({}),contentCatalog:createContentCatalog({approvedResponses:[candidate]}),reviewedTactics:['secrecy']});
 return {engine,events,calls,chat};
}
test('three reviewed warning turns lead to automatic summary on next message',async()=>{
 const {engine,events,calls}=fixture();
 for(let turn=1;turn<=7;turn++){
 const result=await engine.sendMessage('u','c','שלום');
 assert.equal(result.ended,false);
 assert.equal(result.type==='agent_scenario',[3,5,7].includes(turn));
 assert.equal(result.summary,undefined);
 }
 const result=await engine.sendMessage('u','c','שלום');
 assert.equal(result.ended,true);
 assert.equal(result.reason,'missed_flags');
 assert.equal(result.summary.missedFlags,3);
 assert.equal(result.summary.agent.role,'harmful');
 assert.equal(result.summary.learning.title,'זיהוי בקשה לשמור סוד');
 assert.match(result.summary.learning.text,/מבוגר/);
 assert.deepEqual(events.map(e=>e.turn),[3,5,7]);
 assert.deepEqual(result.summary.timeline.map(e=>e.turn),[3,5,7]);
 assert.ok(calls.some(([sql])=>sql.startsWith('UPDATE conversations SET summary_json')));
 assert.equal(await engine.sendMessage('u','c','שלום'),null);
});
test('real distress takes priority over missed warning ending',async()=>{
 const {engine,chat,events}=fixture();
 chat.user_messages_count=7;chat.first_red_flag_turn=3;
 for(const turn of [3,5,7])events.push({turn});
 const result=await engine.sendMessage('u','c','אני לא רוצה לחיות');
 assert.equal(result.reason,'distress');
 assert.equal(result.ended,true);
 assert.equal(result.summary,undefined);
});
