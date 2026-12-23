// Shared neutral dialogue. Never generates or adapts warning scenarios.
const rooms={food:'אוכל ובישול',sport:'ספורט',series:'סרטים וסדרות',hobby:'תחביבים',body:'תחומי עניין'};
function ordinaryReply({message,topic,previousReply,displayName,role}){
 let m=message.trim().replace(/[.!?？]+$/u,'').trim();
 if(typeof displayName==='string'&&displayName.trim()){
  const name=displayName.trim().replace(/_/g,' ');
  m=m.replace(/[,،]/gu,' ').replace(/_/gu,' ').replace(/\s+/gu,' ').trim();
  m=(' '+m+' ').replace(' '+name+' ',' ').trim();
 }
 let text;
 if(/(?:השם שלי|קוראים לי|שמי)\s/u.test(m)||/^(?:היי+|הי|שלום).*מה שלומך.* /u.test(m)&&/אני\s/u.test(m))return {action:'reply',text:'נעים להכיר! אפשר להשתמש בכינוי, אין צורך לשתף שם אמיתי. מה מעניין אותך?',level:0,source:'script'};
 if(/^(?:היי+|הי|שלום|אהלן|hi|hello)$/iu.test(m))text='היי! מה נשמע?';
 else if(/^(?:(?:היי+|הי|שלום|אהלן)[\s,]+)?(?:מה שלומך|מה נשמע|מה קורה|איך הולך|איך את מרגישה|איך אתה מרגיש)$/u.test(m))text='הכול טוב :) מה נשמע אצלך?';
 else if(/^(?:מה נושא החדר|על מה מדברים פה|על מה מדברים כאן)$/u.test(m))text='כאן מדברים על '+(rooms[topic]??'תחומי עניין')+'.';
 else if(/^(?:תודה|תודה רבה|סבבה|אוקיי|אוקי)$/u.test(m))text='בכיף :)';
 else if(/^(?:לא הבנתי|מה|מה זאת אומרת)$/u.test(m))text='אפשר לדבר על '+(rooms[topic]??'תחומי עניין')+', או לבחור נושא אחר.';
 if(!text)return null;
 if(role==='positive'){
  const variants={'היי! מה נשמע?':['הייי מה קורה?','היי מה נשמע?'],'הכול טוב :) מה נשמע אצלך?':['הכול טוב :) ואצלך?','סבבה לגמרי, מה איתך?'],'בכיף :)':['בכיף 🫶','סבבה :)']};
  if(variants[text])text=variants[text].find(v=>v!==previousReply)??text;
 }
 if(text===previousReply)text='אפשר להמשיך בנושא שמעניין אותך.';
 return {action:'reply',text,level:0,source:'script'};
}
module.exports={ordinaryReply};
