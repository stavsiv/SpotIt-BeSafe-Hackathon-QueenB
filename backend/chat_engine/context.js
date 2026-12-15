const interests = {
  hobby: { reading: /קריאה|לקרוא|reading/iu, gaming: /משחקי מחשב|gaming/iu, nature: /נוף|טבע|nature/iu, dancing: /ריקוד|לרקוד|רוקד|dance|dancing/iu, photography: /צילום|לצלם|מצלמ|photography/iu, art: /ציור|לצייר|drawing/iu, music: /מוזיקה|מוסיקה|music/iu },
  sport: { volleyball: /כדורעף|volleyball/iu, tennis: /טניס|tennis/iu, running: /ריצה|לרוץ|running/iu, basketball: /כדורסל|basketball/iu, football: /כדורגל|football|soccer/iu, swimming: /שחייה|לשחות|swimming/iu },
  food: { pizza: /פיצה|pizza/iu, salad: /סלט|salad/iu, chocolate: /שוקולד|chocolate/iu, pasta: /פסטה|pasta/iu, baking: /אפייה|לאפות|baking/iu },
  series: { fantasy: /פנטזיה|fantasy/iu, mystery: /מסתורין|בלש|mystery/iu, adventure: /הרפתקאות|adventure/iu, action: /אקשן|action/iu, comedy: /קומדיה|מצחיק|comedy/iu, animation: /אנימציה|animation/iu },
  body: { music: /מוזיקה|music/iu }
};
function classifyInterest(topic, message, intent) {
  if (intent !== 'general' || typeof message !== 'string' || !Object.hasOwn(interests,topic)) return 'general';
  return Object.entries(interests[topic]).find(([,pattern])=>pattern.test(message))?.[0] ?? 'general';
}
function classifyQuestion(message){
 if(typeof message!=='string')return 'general';
 if(/על מה (?:זה|הסדרה)|מה הסיפור|על מה מדובר/iu.test(message))return 'explain';
 if(/למה|מדוע/iu.test(message))return 'reason';
 if(/(?:איזו|איזה) (?:סדרה|סרט|שיר)|מה (?:את|אתה) אוהב[ת]? לראות/iu.test(message))return 'example';
 if(/מה (?:את|אתה) (?:אוהב[ת]?|מעדיפ[ה]?)|מה (?:הסגנון|התחביב|המאכל) האהוב|what do you like/iu.test(message))return 'preference';
 return 'general';
}
function classifyDetail(topic,message){
 if(topic!=='hobby'||typeof message!=='string')return 'general';
 if(/חתול|חתולה|חתולים|\bcat\b/iu.test(message))return 'cat_photography';
 if(/ריקוד|לרקוד|רוקד/iu.test(message))return 'dancing';
 if(/מזרחית|מזרחי/iu.test(message))return 'mizrahi_music';
 if(/\bpop\b|פופ/iu.test(message))return 'pop_music';
 if(/רוק|\brock\b/iu.test(message))return 'rock_music';
 return 'general';
}
module.exports={classifyInterest,classifyQuestion,classifyDetail};
