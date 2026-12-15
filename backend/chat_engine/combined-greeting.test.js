const test=require('node:test');
const assert=require('node:assert/strict');
const {ordinaryReply}=require('./ordinary-dialogue');
for(const topic of ['food','sport','series','hobby'])test('combined greeting in '+topic,()=>{
 for(const message of ['היי מה שלומך ?','שלום, מה נשמע?','מה שלומך?'])assert.equal(ordinaryReply({message,topic}).text,'הכול טוב :) מה נשמע אצלך?');
});
