const test=require('node:test');
const assert=require('node:assert/strict');
const {educationalReply}=require('./educational-policy');
test('online relationship receives privacy guidance',()=>assert.match(educationalReply('פגשתי מישהו ברשת החברתית והתאהבנו אחד עם השני').text,/פרטיות/u));
test('graphic fictional preference receives respectful alternative',()=>assert.match(educationalReply('משהו עם מלא דם ורצח').text,/מתח/u));
test('photo pressure and secrecy receive guidance',()=>{assert.ok(educationalReply('הוא ביקש תמונה אישית'));assert.ok(educationalReply('הוא אמר לא לספר להורים'));});
test('ordinary entertainment and sport remain conversational',()=>{for(const x of ['אני אוהבת רומנטיקה','אני אוהבת כדורעף','סרטי אימה'])assert.equal(educationalReply(x),null);});
