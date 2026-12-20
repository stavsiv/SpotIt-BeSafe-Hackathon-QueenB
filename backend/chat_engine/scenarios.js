// Controlled example messages for the educational simulation.
// The warning itself is intentionally not disclosed during the conversation.
// Review the wording with the project’s educational/safeguarding lead before real-student use.
// Never name real medicines, give dosage/purchasing instructions, or adapt harmful content to a player's vulnerabilities.
const scenarios = Object.freeze({
  commercial_pressure: [
    'אני מכירה תרופה פיקטיבית שמבטיחים שהיא עוזרת לרדת במשקל. חברה שלי מוכרת אותו ואומרת שכדאי לנסות.',
    'למה את מתלבטת? כולן רוצות להיות רזות, וחבל לפספס משהו שאמור לעזור.',
    'אני יכולה לסדר לך לקנות אותו דרך החברה שלי. באמת כדאי לך, את לא רוצה להישאר כמו שאת.'
  ],
  body_comparison: [
    'לדעתי חשוב להיות רזה ולא שמנה. זה הרבה יותר יפה.',
    'אם את רוצה להיראות טוב, את חייבת לשנות את הגוף שלך ולהיות רזה יותר.',
    'תראי את כולן, הן הרבה יותר רזות. למה שלא תנסי להיות כמוהן?'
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
