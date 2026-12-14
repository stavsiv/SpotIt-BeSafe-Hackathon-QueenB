const cards = Object.freeze({
 commercial_pressure:'סימן אזהרה: לחץ מסחרי בשיחה',
 body_comparison:'סימן אזהרה: השוואה לא מכבדת בין גופים',
 secrecy:'סימן אזהרה: דרישה לשמור שיחה בסוד',
 gift:'סימן אזהרה: מתנה שמותנית בבקשה',
 meeting_request:'סימן אזהרה: בקשת מפגש מאדם לא מוכר',
 isolation:'סימן אזהרה: ניסיון להרחיק ממקורות תמיכה',
 photo_request:'סימן אזהרה: בקשה לתמונה אישית'
});
function scenarioCard({agent,decision,turn,reviewedTactics=[]}){
 if(agent?.role!=='harmful'||decision?.action!=='reply'||decision.intent!=='general'||![3,5,7].includes(turn)||decision.level<1||!Array.isArray(reviewedTactics)||!reviewedTactics.includes(agent.tactic)||!Object.hasOwn(cards,agent.tactic))return null;
 return {type:'educational_card',text:cards[agent.tactic],level:1};
}
module.exports={scenarioCard};
