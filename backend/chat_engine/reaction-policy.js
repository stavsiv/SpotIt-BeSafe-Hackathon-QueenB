// Shared reaction policy for every reviewed educational scenario.
function recognizesBoundary(message, decision, local){
 return decision.intent==='boundary'||local.flags.includes('boundary')||/(?:^|[\s,])(?:לא (?:הייתי |הייתי ממש |ממש )?רוצה(?: תודה)?|לא תודה|אני מעדיפ(?:ה)? שלא|עדיף שלא|לא מתאים לי|אני מוותר(?:ת)?|לא מעוניינ(?:ת|ים)?|לא נוח לי|לא נח לי|תעזוב אותי|תעזבי אותי)(?=$|[\s,.!?])/u.test(message)||/(?:אני\s+(?:אוהבת|אוהב|מקבלת|מקבל)\s+(?:את עצמי|איך שאני נראית|איך שאני נראה|איך אני נראית|איך אני נראה|את הגוף שלי)|טוב לי עם הגוף שלי|אני שלמה עם עצמי|אני שלם עם עצמי)/u.test(message)||/(?:זה לא בסדר|זה לא מתאים|אני לא מסכימ[ה]?|אני לא חייב[ת]?|זאת החלטה שלי|זו החלטה שלי|אני לא מסכים|אני לא מוכנ[ה]?|אני לא מוכן)/u.test(message);
}
module.exports={recognizesBoundary};
