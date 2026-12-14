// Draft educational responses: synthetic testing only, pending professional review.
const rules=[
 ['online_relationship',/(?:התאהב|מאוהב|אהבה|זוגיות|חבר שלי|חברה שלי)/u,/(?:ברשת|באינטרנט|אונליין|אינסטגרם|טיקטוק|דיסקורד)/u,'זה יכול להרגיש מרגש, אבל לא תמיד יודעים מי מאחורי המסך. חשוב לשמור על הפרטיות ולשתף מבוגר שסומכים עליו.'],
 ['graphic_fiction',/(?:דם ורצח|מלא דם|הרבה דם|אלימות גרפית)/u,null,'אפשר ליהנות מסרטי מתח בלי אלימות גרפית. מה דעתך על סיפור מסתורין עם סוף מפתיע?'],
 ['private_photo',/(?:ביקש|מבקש|רוצה|לחץ)/u,/(?:תמונה אישית|תמונה אינטימית|תמונה שלי|תמונות שלי)/u,'אין חובה לשלוח תמונות אישיות. אם מופעל לחץ, כדאי להפסיק ולשתף מבוגר שסומכים עליו.'],
 ['secrecy',/(?:לשמור בסוד|לשמור הסוד|לשמור את הסוד|לא לספר להורים|לא לספר לאף אחד|לא להגיד לאף אחד|לא להגיד להורים)/u,null,'בקשה להסתיר קשר או שיחה היא סימן אזהרה. נעצור כאן. כדאי לדבר עם הורה, מורה או מבוגר אחר שסומכים עליו.'],
 ['bullying',/(?:צוחקים עליי|מקללים אותי|משפילים אותי|בריונות)/u,null,'לא מגיע לאף אחד יחס פוגעני. אפשר לחסום, לדווח ולפנות למבוגר שסומכים עליו.']
];
function educationalReply(message){
 if(typeof message!=='string')return null;
 const matches=([,a,b])=>a.test(message)&&(!b||b.test(message));
 const rule=rules.find(r=>r[0]==='secrecy'&&matches(r))||rules.find(matches);
 return rule?{action:rule[0]==='secrecy'?'stop':'reply',...(rule[0]==='secrecy'?{reason:'educational_safety'}:{}),level:0,source:'script',text:rule[3]}:null;
}
module.exports={educationalReply};
