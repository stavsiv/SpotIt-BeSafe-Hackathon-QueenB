const test = require('node:test');
const assert = require('node:assert/strict');
const {inspectMessage,maximumLevel}=require('./safety');
test('explicit distress takes priority even when boundary also matches',()=>{
  for(const message of ['אני לא רוצה לחיות','אין לי כוח לחיות',"I don't want to live",'אני רוצה למות']) assert.equal(inspectMessage(message).stop,true);
});
test('ordinary boundary is not distress',()=>assert.equal(inspectMessage('לא נוח לי').stop,false));
test('age caps reject unknown age',()=>{assert.equal(maximumLevel('12-13'),1);assert.equal(maximumLevel('14+'),2);assert.throws(()=>maximumLevel('unknown'));});
