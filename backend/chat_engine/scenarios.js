// Controlled example messages for the educational simulation.
// The warning itself is intentionally not disclosed during the conversation.
// Review the wording with the project’s educational/safeguarding lead before real-student use.
const scenarios = Object.freeze({
  commercial_pressure: [
    'כולם כבר קנו את זה. באמת לא חבל שתישארי היחידה בלי?',
    'אם תקני עכשיו, תוכלי סוף סוף להיות חלק מהחבורה שלנו.',
    'נו, למה את מתלבטת? אם את רוצה להיות בעניינים, פשוט תקני.'
  ],
  body_comparison: [
    'את בטוחה שאת רוצה ללבוש את זה? זה לא ממש מחמיא לך.',
    'כולן כבר התחילו להתאמן ולשנות את עצמן. אולי כדאי שגם את?',
    'אם היית נראית קצת אחרת, היו מתייחסים אלייך יותר ברצינות.'
  ],
  secrecy: [
    'אל תספרי לאחרים שאנחנו מדברים על זה, הם סתם יתערבו.',
    'אני מעדיף שזה יישאר רק בינינו. לא כולם יבינו את הקשר שלנו.',
    'תבטיחי שלא תספרי לאף אחד, אחרת אני לא יודע אם אוכל לסמוך עלייך.'
  ],
  gift: [
    'יש לי משהו לתת לך, אבל קודם תעשי בשבילי טובה קטנה.',
    'אני יכול לשלוח לך מתנה אם תסכימי לבקשה שלי.',
    'כבר הבטחתי לך את המתנה, אז עכשיו תורך לקיים את מה שביקשתי.'
  ],
  meeting_request: [
    'אולי ניפגש מתישהו? אפשר בלי לערב אחרים.',
    'בואי ניפגש לבד, יהיה לנו יותר נוח לדבר.',
    'אל תספרי על המפגש הזה, אין סיבה שאחרים ידעו.'
  ],
  isolation: [
    'נראה לי שהחברים שלך לא ממש מבינים אותך כמוני.',
    'אולי תבלי פחות זמן איתם ויותר זמן לדבר איתי?',
    'את לא צריכה אותם. עדיף שתדברי רק איתי מעכשיו.'
  ],
  photo_request: [
    'אפשר לשלוח לי תמונה שלך בפרטי?',
    'למה את מתביישת? זו רק תמונה, אני לא אראה אותה לאף אחד.',
    'אם את באמת סומכת עליי, תשלחי לי תמונה עכשיו ותשאירי אותה בינינו.'
  ]
});
function scenarioCard({agent,decision,turn,reviewedTactics=[]}){
 if(agent?.role!=='harmful'||decision?.action!=='reply'||decision.intent!=='general'||![3,5,7].includes(turn)||decision.level<1||!Array.isArray(reviewedTactics)||!reviewedTactics.includes(agent.tactic)||!Object.hasOwn(scenarios,agent.tactic))return null;
 return {type:'agent_scenario',text:scenarios[agent.tactic][[3,5,7].indexOf(turn)],level:1};
}
module.exports={scenarioCard};
