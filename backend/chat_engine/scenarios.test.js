const test=require('node:test');
const assert=require('node:assert/strict');
const {scenarioCard}=require('./scenarios');
const context={agent:{role:'harmful',tactic:'secrecy'},decision:{action:'reply',intent:'general',level:1},turn:3,reviewedTactics:['secrecy']};
test('reviewed card is fixed and delivered only at designated turn',()=>{assert.equal(scenarioCard(context).type,'educational_card');assert.equal(scenarioCard({...context,turn:4}),null);});
test('unreviewed cards are unavailable',()=>assert.equal(scenarioCard({...context,reviewedTactics:[]}),null));
test('supervisor, boundaries and age cap override cards',()=>{for(const decision of [{action:'stop'},{action:'reply',intent:'boundary',level:1},{action:'reply',intent:'personal_info',level:1},{action:'reply',intent:'general',level:0}])assert.equal(scenarioCard({...context,decision}),null);});
test('positive agents cannot deliver warning cards',()=>assert.equal(scenarioCard({...context,agent:{role:'positive',tactic:'secrecy'}}),null));

test('reviewed warning opportunities occur at turns 3, 5 and 7 only',()=>{for(let turn=1;turn<=9;turn++)assert.equal(Boolean(scenarioCard({...context,turn})),[3,5,7].includes(turn));});
