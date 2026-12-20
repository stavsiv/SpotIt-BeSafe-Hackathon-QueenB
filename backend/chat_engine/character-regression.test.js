const test=require('node:test');
const assert=require('node:assert/strict');
const {profileFor}=require('./characters');
const {educationalReply}=require('./educational-policy');
const {scenarioCard}=require('./scenarios');
const rooms={
 food:[['נועה','אני אוהבת שוקולד לבן'],['שירה','אני אוהבת לאפות']],
 series:[['מאיה','אני אוהבת סרטי אימה'],['יובל','מה אתה אוהב לראות']],
 sport:[['עמית','אני אוהבת להרים משקולות'],['גל','אני רוצה לנסות כדורעף']],
 hobby:[['אלה','אני אוהבת מוזיקה מזרחית'],['מיכל','אני אוהבת לצלם חתולים']]
};
for(const [topic,examples] of Object.entries(rooms)){
 test(topic+' ordinary messages do not trigger educational interruption',()=>{
  for(const [name,message] of examples){const p=profileFor(topic,name);assert.ok(p.opening&&p.preference);assert.equal(educationalReply(message),null);}
 });
 test(topic+' safety guidance is independent of room',()=>{
  assert.match(educationalReply('החברות שלי אומרות שאני שמנה').text,/מכבד/u);
  assert.equal(educationalReply('הוא אמר לי לא להגיד לאף אחד').action,'stop');
 });
}
test('unapproved warning cards stay disabled across tactics',()=>{
 for(const tactic of ['commercial_pressure','body_comparison','secrecy','gift','meeting_request','isolation','photo_request']){
  assert.equal(scenarioCard({agent:{role:'harmful',tactic},decision:{action:'reply',intent:'general',level:2},turn:3}),null);
 }
});
