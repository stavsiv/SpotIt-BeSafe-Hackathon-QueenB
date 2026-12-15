const {test}=require('node:test');
const assert=require('node:assert/strict');
const {ordinaryReply}=require('./ordinary-dialogue');
for(const topic of ['food','sport','series','hobby']){
 test(topic+' greeting is answered as greeting',()=>assert.equal(ordinaryReply({message:'היי!',topic}).text,'היי! מה נשמע?'));
 test(topic+' room question has a specific answer',()=>assert.match(ordinaryReply({message:'מה נושא החדר ?',topic}).text,/כאן מדברים על/));
}
test('unknown and safety-sensitive messages remain with existing pipeline',()=>{
 for(const message of ['אני אוהבת לרקוד','הוא ביקש תמונות שלי','לא לספר לאף אחד'])assert.equal(ordinaryReply({message,topic:'hobby'}),null);
});
