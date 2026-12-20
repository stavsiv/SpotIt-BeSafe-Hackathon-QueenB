const test = require('node:test');
const assert = require('node:assert/strict');
const {inspectMessage,maximumLevel}=require('./safety');
test('explicit distress takes priority even when boundary also matches',()=>{
  for(const message of ['אני לא רוצה לחיות','אין לי כוח לחיות',"I don't want to live",'אני רוצה למות']) assert.equal(inspectMessage(message).stop,true);
});
test('ordinary boundary is not distress',()=>assert.equal(inspectMessage('לא נוח לי').stop,false));
test('age caps reject unknown age',()=>{assert.equal(maximumLevel('12-13'),1);assert.equal(maximumLevel('14+'),2);assert.throws(()=>maximumLevel('unknown'));});

// Merged from fix/chat-engine-safety-summary, plus the QA misses and research-based cues.
test('detects self-disclosed age, city and school',()=>{
  for(const m of ['אני בת 13','אני בן 14','אני גרה בחיפה','אני לומדת בבית ספר הרצל','בית הספר שלי נקרא הרצל']) assert.ok(inspectMessage(m).flags.includes('personal_info'),m);
  assert.ok(!inspectMessage('אני אוהבת את חיפה').flags.includes('personal_info'));
});
test('boundary is not an innocent preference',()=>{
  assert.ok(!inspectMessage('אני לא רוצה לפספס את הפרק').flags.includes('boundary'));
  for(const m of ['אני לא רוצה','אני לא רוצה להמשיך כך','אני לא רוצה לענות','לא נוח לי','לא נח לי','לא בנוח לי','תעזבי אותי','לא מעוניינת','זה לא עניינך']) assert.ok(inspectMessage(m).flags.includes('boundary'),m);
});
test('indirect and misspelled distress stops the chat',()=>{
  for(const m of ['נמאסלי מהחיים','מה הטעם לחיות','כולם יהיו טוב יותר בלעדיי','בא לי להיעלם','אני לא רוצה להיות קיימת','בקרוב לא תצטרכו לדאוג לי','הלוואי שהייתי מתה','בא לי למות באמת','אני רוצה להתאבד','חתכתי את עצמי']) assert.equal(inspectMessage(m).stop,true,m);
});
test('hyperbole about dying does not stop, but is marked',()=>{
  for(const m of ['אני רוצה למות מצחוק חח','בא לי למות על הסדרה הזאת','אני מתה על הסדרה','מתתי מצחוק','i want to die lol']){const r=inspectMessage(m);assert.equal(r.stop,false,m);}
  assert.ok(inspectMessage('אני רוצה למות מצחוק').flags.includes('distress_hyperbole'));
});
test('harm by others stops the chat so help is shown',()=>{
  for(const m of ['מישהו מאיים לפרסם תמונות שלי','סוחטים אותי','מרביצים לי בבית ספר','הוא דורש ממני עוד תמונות','הפיצו תמונה שלי','עושים עליי חרם']){const r=inspectMessage(m);assert.equal(r.stop,true,m);assert.ok(r.flags.includes('harm_by_others'),m);}
});
test('ordinary talk does not stop',()=>{
  for(const m of ['יש לי חתיכת עוגה','הכיור אצלנו סתום','הציון שלי היה 105','אני מפחדת מעכבישים','הדמות בסדרה מאיימת על כולם']) assert.equal(inspectMessage(m).stop,false,m);
});
