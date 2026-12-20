const test=require('node:test');
const assert=require('node:assert/strict');
const {ordinaryReply}=require('./ordinary-dialogue');
const rooms={food:['מורן_מבשלת','נועה','שירה','רוני','דנה'],series:['תומר','מאיה','יובל','ליאור','אור'],sport:['אופיר','עמית','גל','נטע','רועי'],hobby:['הילה','אלה','מיכל','שחר','עדי']};
for(const [topic,names] of Object.entries(rooms))for(const displayName of names)test('shared dialogue: '+displayName,()=>{
 const name=displayName.replace(/_/g,' ');
 for(const message of ['היי '+name+' מה שלומך?','היי מה שלומך '+name+'?','שלום, מה נשמע?'])assert.equal(ordinaryReply({message,topic,displayName}).text,'הכול טוב :) מה נשמע אצלך?');
 const intro=ordinaryReply({message:'קוראים לי שם לדוגמה',topic,displayName});assert.match(intro.text,/כינוי/);assert.ok(!intro.text.includes('שם לדוגמה'));
 assert.notEqual(ordinaryReply({message:'מה שלומך?',topic,displayName,previousReply:'הכול טוב :) מה נשמע אצלך?'}).text,'הכול טוב :) מה נשמע אצלך?');
});
