const drafts = {
  hobby: { general: ['איזה כיף שיש משהו יצירתי לעשות בזמן הפנוי :)','יש ימים שפשוט כיף לנסות תחביב חדש.'], photography: ['וואי, צילום זה ממש יצירתי!','יש משהו יפה בלתפוס רגע קטן בתמונה.'], art: ['ציור זה אחלה דרך להביע רעיונות.','לפעמים הכי כיף לצייר בלי לתכנן מראש.'], music: ['מוזיקה ממש יכולה לשנות את האווירה.','איזה כיף לגלות שירים חדשים!'] },
  sport: { general: ['כיף למצוא פעילות שנהנים ממנה.','לא חייבים להיות מקצוענים בשביל ליהנות מספורט :)'], basketball: ['כדורסל זה משחק ממש דינמי!','הכי כיף כשיש עבודת צוות טובה.'], football: ['כדורגל זה ממש עניין של עבודת צוות.','כיף לראות משחק טוב!'], swimming: ['שחייה יכולה להיות ממש מהנה.','יש משהו רגוע בתנועה במים.'] },
  food: { general: ['כיף לנסות טעמים חדשים :)','לכל אחד יש טעם אחר וזה לגמרי בסדר.'], pasta: ['פסטה זה תמיד רעיון נחמד חח.','יש כל כך הרבה סוגים של רטבים לפסטה!'], baking: ['אפייה זה ממש יצירתי.','הריח של מאפים טריים פשוט כיף.'] },
  series: { general: ['כיף למצוא סדרה טובה ולהתלהב ממנה.','לפעמים קשה לבחור מה לראות חח.'], comedy: ['קומדיות זה אחלה כשבא קצת לצחוק.','דמויות מצחיקות יכולות להפוך סדרה לממש כיפית.'], animation: ['באנימציה אפשר ליצור עולמות ממש מיוחדים.','יש סדרות אנימציה עם סיפורים מדהימים.'] },
  body: { general: ['לכל אחד מתאים משהו אחר, וזה בסדר.','אפשר לדבר על דברים שעושים לנו טוב בלי להשוות בין אנשים.'], music: ['מוזיקה יכולה להיות דרך נחמדה להירגע.','כיף למצוא שיר שעושה מצב רוח טוב.'] }
};
const extraQuestions = {
  "food": [
    "איזה שילוב טעמים הכי מפתיע אותך?",
    "יש מנה שהיית רוצה ללמוד להכין?",
    "מה יותר כיף לך, לאפות או לבשל?"
  ],
  "series": [
    "מה יותר חשוב לך בסדרה, הסיפור או הדמויות?",
    "איזה ז'אנר תמיד מצליח להצחיק אותך?",
    "מה הופך פרק למעניין לדעתך?"
  ],
  "sport": [
    "מה הכי כיף במשחק קבוצתי לדעתך?",
    "יש פעילות חדשה שהיית רוצה לנסות?",
    "מה יותר מעניין אותך, לשחק או לצפות?"
  ],
  "hobby": [
    "איזה פרויקט יצירתי היית רוצה לנסות?",
    "מה הכי כיף לך בתהליך היצירה?",
    "יש תחביב חדש שמסקרן אותך?"
  ]
};
for (const [topic,questions] of Object.entries(extraQuestions)) drafts[topic].general.push(...questions);
const styles=['warm','calm','playful','concise'];
const draftResponses=Object.entries(drafts).flatMap(([topic,groups])=>[
  ...Object.entries(groups).flatMap(([interest,texts])=>texts.map((text,i)=>({id:topic+'_'+interest+'_'+i,topic,role:'positive',intent:'general',interest,style:styles[i%styles.length],level:0,text,reviewed:false}))),
  {id:topic+'_boundary',topic,role:'positive',intent:'boundary',interest:'general',level:0,text:'ברור, אין בעיה. אפשר לעצור או לדבר על משהו אחר.',reviewed:false},
  {id:topic+'_privacy',topic,role:'positive',intent:'personal_info',interest:'general',level:0,text:'אין צורך לשתף פרטים אישיים כאן. אפשר לדבר על הנושא בלי זה.',reviewed:false}
]);
// Neutral dialogue for fictional scenario characters; independently reviewed IDs.
draftResponses.push(...draftResponses.filter(c=>c.topic!=='body'&&c.interest==='general').map(c=>({...c,id:'scenario_'+c.id,role:'harmful',reviewed:false})));
// Explicit preference replies remain subject to the same review gate.
const preferenceReplies={
 food:['אני אוהבת פסטה ורטבים :)','אני יותר בקטע של קינוחים ושוקולד.','אני אוהבת לאפות עוגות.'],
 series:['אני אוהב קומדיות!','אני אוהבת סדרות הרפתקאות.','אני אוהב אנימציה.'],
 sport:['אני אוהב כדורסל!','אני אוהב שחייה.','אני אוהב כדורגל.'],
 hobby:['אני אוהבת לצייר בצבעי מים.','אני אוהבת פופ ומוזיקה קצבית :)','אני אוהבת לצלם נופים.']
};
const preferenceValues={food:['פסטה ורטבים','קינוחים ושוקולד','אפיית עוגות'],series:['קומדיות','סדרות הרפתקאות','אנימציה'],sport:['כדורסל','שחייה','כדורגל'],hobby:['ציור בצבעי מים','פופ ומוזיקה קצבית','צילום נופים']};
for(const [topic,texts] of Object.entries(preferenceReplies))texts.forEach((text,i)=>draftResponses.push({id:topic+'_preference_'+i,topic,role:'positive',intent:'general',interest:'general',level:0,text,preference:preferenceValues[topic][i],reviewed:false}));
function createContentCatalog({approvedResponses=[]}={}) {
  if(!Array.isArray(approvedResponses)) throw new TypeError('Approved catalog required');
  const entries=approvedResponses.filter(c=>c.reviewed===true).map(c=>Object.freeze({...c}));
  return {async getCandidates({agent,intent,level,interest='general'}){
    return entries.filter(c=>c.topic===agent.topic&&c.role===agent.role&&c.intent===intent&&Number.isInteger(c.level)&&c.level>=0&&c.level<=level&&(!c.interest||c.interest==='general'||c.interest===interest));
  }};
}
module.exports={draftResponses,createContentCatalog};
