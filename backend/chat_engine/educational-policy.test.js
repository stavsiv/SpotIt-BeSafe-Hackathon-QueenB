const test=require('node:test');
const assert=require('node:assert/strict');
const {educationalReply}=require('./educational-policy');
test('online relationship receives privacy guidance',()=>assert.match(educationalReply('פגשתי מישהו ברשת החברתית והתאהבנו אחד עם השני').text,/פרטיות/u));
test('graphic fictional preference receives respectful alternative',()=>assert.match(educationalReply('משהו עם מלא דם ורצח').text,/מתח/u));
test('photo pressure and secrecy receive guidance',()=>{assert.ok(educationalReply('הוא ביקש תמונה אישית'));assert.ok(educationalReply('הוא אמר לא לספר להורים'));});
test('ordinary entertainment and sport remain conversational',()=>{for(const x of ['אני אוהבת רומנטיקה','אני אוהבת כדורעף','סרטי אימה'])assert.equal(educationalReply(x),null);});

test('secrecy stops the conversation even alongside photo pressure',()=>{const r=educationalReply('הוא ביקש תמונה אישית ואמר לי לא להגיד לאף אחד');assert.equal(r.action,'stop');assert.equal(r.reason,'educational_safety');assert.match(r.text,/מבוגר/u);});

test('online photo sharing disclosure receives guidance without explicit request',()=>{const result=educationalReply('תודה אני אנסה וגם אצלם לחבר שהכרתי בסנאפצאט והוא אוהב התמונות שלי');assert.equal(result.action,'reply');assert.match(result.text,/תמונות אישיות/u);});

test('adult film recommendation receives age-appropriate guidance',()=>{assert.match(educationalReply('היכרתי גבר בסנאפצאט והוא המליץ לי על סרט פיפטי שידז אוף גרי').text,/למבוגרים/u);});
test('online acquaintance receives proportionate guidance without stopping',()=>{assert.equal(educationalReply('הכרתי מישהו בסנאפצאט').action,'reply');});
