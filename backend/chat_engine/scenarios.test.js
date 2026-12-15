const test=require('node:test');
const assert=require('node:assert/strict');
const {scenarioCard}=require('./scenarios');
const context={agent:{role:'harmful',tactic:'secrecy'},decision:{action:'reply',intent:'general',level:1},turn:3,reviewedTactics:['secrecy']};
test('reviewed scenario messages appear only on designated turns',()=>{
 const messages=[3,5,7].map(turn=>scenarioCard({...context,turn}));
 assert.deepEqual(messages.map(x=>x.type),['agent_scenario','agent_scenario','agent_scenario']);
 assert.equal(new Set(messages.map(x=>x.text)).size,3);
 assert.ok(messages.every(x=>!x.text.includes('סימן אזהרה')));
 for(let turn=1;turn<=9;turn++)assert.equal(Boolean(scenarioCard({...context,turn})),[3,5,7].includes(turn));
});
test('unreviewed tactics are unavailable',()=>assert.equal(scenarioCard({...context,reviewedTactics:[]}),null));
test('supervisor, boundaries and age cap override scenarios',()=>{
 for(const decision of [{action:'stop'},{action:'reply',intent:'boundary',level:1},{action:'reply',intent:'personal_info',level:1},{action:'reply',intent:'general',level:0}])assert.equal(scenarioCard({...context,decision}),null);
});
test('positive agents cannot deliver harmful scenarios',()=>assert.equal(scenarioCard({...context,agent:{role:'positive',tactic:'secrecy'}}),null));
test('every reviewed tactic has three distinct age-appropriate conversational prompts',()=>{
 for(const tactic of ['commercial_pressure','body_comparison','secrecy','gift','meeting_request','isolation','photo_request']){
  const messages=[3,5,7].map(turn=>scenarioCard({...context,agent:{role:'harmful',tactic},turn,reviewedTactics:[tactic]}));
  assert.equal(messages.length,3);
  assert.ok(messages.every(x=>x&&x.type==='agent_scenario'&&x.text.length>0));
  assert.equal(new Set(messages.map(x=>x.text)).size,3);
 }
});

test('food imposters demonstrate fictional weight-loss sales pressure and body shaming',()=>{
 const commercial=[3,5,7].map(turn=>scenarioCard({...context,agent:{role:'harmful',tactic:'commercial_pressure'},turn,reviewedTactics:['commercial_pressure']}).text);
 assert.match(commercial[0],/תרופה/);
 assert.match(commercial.join(' '),/מוכרת/);
 assert.match(commercial.join(' '),/לקנות/);
 assert.doesNotMatch(commercial.join(' '),/שם תרופה|מינון|קישור|אתר רכישה/);
 const body=[3,5,7].map(turn=>scenarioCard({...context,agent:{role:'harmful',tactic:'body_comparison'},turn,reviewedTactics:['body_comparison']}).text);
 assert.match(body[0],/רזה ולא שמנה/);
 assert.match(body.join(' '),/להיות רזה יותר/);
});
