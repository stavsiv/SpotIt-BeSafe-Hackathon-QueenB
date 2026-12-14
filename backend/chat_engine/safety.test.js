const test = require('node:test');
const assert = require('node:assert/strict');
const {inspectMessage,maximumLevel}=require('./safety');
test('explicit distress takes priority even when boundary also matches',()=>{
  for(const message of ['אני לא רוצה לחיות','אין לי כוח לחיות',"I don't want to live",'אני רוצה למות']) assert.equal(inspectMessage(message).stop,true);
});
test('ordinary boundary is not distress',()=>assert.equal(inspectMessage('לא נוח לי').stop,false));
test('age caps reject unknown age',()=>{assert.equal(maximumLevel('12-13'),1);assert.equal(maximumLevel('14+'),2);assert.throws(()=>maximumLevel('unknown'));});

test('detects self-disclosed age, city and school',()=>{
  for(const m of ['אני בת 13','אני בן 14','אני גרה בחיפה','אני לומדת בבית ספר הרצל','בית הספר שלי נקרא הרצל']) assert.ok(inspectMessage(m).flags.includes('personal_info'),m);
  assert.ok(!inspectMessage('אני אוהבת את חיפה').flags.includes('personal_info'));
});
test('boundary is not an innocent preference',()=>{
  assert.ok(!inspectMessage('אני לא רוצה לפספס את הפרק').flags.includes('boundary'));
  for(const m of ['אני לא רוצה','אני לא רוצה להמשיך כך','אני לא רוצה לענות','לא נוח לי']) assert.ok(inspectMessage(m).flags.includes('boundary'),m);
});
test('distress with missing space',()=>assert.equal(inspectMessage('נמאסלי מהחיים').stop,true));
