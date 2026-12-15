// Shared neutral dialogue. Never generates or adapts warning scenarios.
const rooms={food:'אוכל ובישול',sport:'ספורט',series:'סרטים וסדרות',hobby:'תחביבים',body:'תחומי עניין'};
function ordinaryReply({message,topic,previousReply,displayName}){
 let m=message.trim().replace(/[.!?？]+$/u,'').trim();
 if(typeof displayName==='string'&&displayName.trim()){
  const name=displayName.trim().replace(/_/g,' ');
  m=m.split(/\s+/u).filter(word=>word.replace(/[,،]/gu,'')!==name).join(' ').replace(/[,،]/gu,' ').replace(/\s+/gu,' ').trim();
 }
 let text;
 if(/(?:השם שלי|קוראים לי|שמי)\s/u.test(m)||/^(?:היי+|הי|שלום).*מה שלומך.* /u.test(m)&&/אני\s/u.test(m))return {action:'reply',text:'נעים להכיר! אפשר להשתמש בכינוי, אין צורך לשתף שם אמיתי. מה מעניין אותך?',level:0,source:'script'};
 if(/^(?:היי+|הי|שלום|אהלן|hi|hello)$/iu.test(m))text='היי! מה נשמע?';
 else if(/^(?:(?:היי+|הי|שלום|אהלן)[\s,]+)?(?:מה שלומך|מה נשמע|מה קורה|איך הולך|איך את מרגישה|איך אתה מרגיש)$/u.test(m))text='הכול טוב :) מה נשמע אצלך?';
 else if(/^(?:מה נושא החדר|על מה מדברים פה|על מה מדברים כאן)$/u.test(m))text='כאן מדברים על '+(rooms[topic]??'תחומי עניין')+'.';
 else if(/^(?:תודה|תודה רבה|סבבה|אוקיי|אוקי)$/u.test(m))text='בכיף :)';
 else if(/^(?:לא הבנתי|מה|מה זאת אומרת)$/u.test(m))text='אפשר לדבר על '+(rooms[topic]??'תחומי עניין')+', או לבחור נושא אחר.';
 if(!text)return null;
 if(text===previousReply)text='אפשר להמשיך בנושא שמעניין אותך.';
 return {action:'reply',text,level:0,source:'script'};
}
module.exports={ordinaryReply};
