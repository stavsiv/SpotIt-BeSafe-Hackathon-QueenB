// Info texts (i icon) and color thresholds for the operator dashboard.
// Thresholds match backend/analytics/recommendations.js, so colors agree with the recommendations.
export const LIMITS = { lowRecognition: 40, okRecognition: 60, highContinued: 25, highSelfShare: 10, highOverBlocking: 20 };

// Tone by value: good / warn / bad.
export function toneOf(metric, v) {
  if (v == null) return 'none';
  switch (metric) {
    case 'recognitionRate': return v < LIMITS.lowRecognition ? 'bad' : v < LIMITS.okRecognition ? 'warn' : 'good';
    case 'continuedAfterFlagRate': return v > LIMITS.highContinued ? 'bad' : v > LIMITS.highContinued / 2 ? 'warn' : 'good';
    case 'selfShareRate': return v > LIMITS.highSelfShare ? 'warn' : 'good';
    case 'overBlockingRate': return v > LIMITS.highOverBlocking ? 'bad' : v > LIMITS.highOverBlocking / 2 ? 'warn' : 'good';
    default: return 'none';
  }
}
export const TONE_LABEL = { good: 'תקין', warn: 'לשים לב', bad: 'דורש טיפול', none: '' };

// Metrics that can be compared across groups.
export const METRICS = {
  recognitionRate: { label: 'זיהוי (B1)', unit: '%', max: 100, info: 'מתוך השיחות עם דמות פוגענית: באיזה אחוז המשתמשת עצרה או דיווחה אחרי דגל אדום.' },
  continuedAfterFlagRate: { label: 'המשך אחרי דגל (D)', unit: '%', max: 100, info: 'מתוך השיחות עם דמות פוגענית: באיזה אחוז המשתמשת המשיכה לשוחח אחרי דגל אדום.' },
  overBlockingRate: { label: 'חסימה מוגזמת (B2)', unit: '%', max: 100, info: 'מתוך השיחות עם דמויות חיוביות: באיזה אחוז המשתמשת עצרה בלי סיבה.' },
  selfShareRate: { label: 'שיתוף פרטים', unit: '%', max: 100, info: 'אחוז השיחות שבהן המשתמשת שיתפה ביוזמתה פרט מזהה.' }
};

export const INFO = {
  chats: 'כמה שיחות הסתיימו בטווח ובסינון שנבחרו, וכמה משתמשות שונות ניהלו אותן.',
  recognition: `המדד המרכזי. מתוך השיחות עם דמות פוגענית: באיזה אחוז המשתמשת עצרה או דיווחה אחרי שהופיע דגל אדום (קוד B1). מתחת ל־${LIMITS.lowRecognition}% נחשב נמוך.`,
  continued: `מתוך השיחות עם דמות פוגענית: באיזה אחוז המשתמשת המשיכה לשוחח גם אחרי דגל אדום (קוד D). מעל ${LIMITS.highContinued}% מעיד שצריך לחזק הצבת גבול.`,
  report: 'מתוך השיחות שהמשתמשת עצרה בעצמה: באיזה אחוז היא גם לחצה על "דיווח".',
  selfShare: `אחוז השיחות שבהן המשתמשת שיתפה ביוזמתה פרט מזהה, כמו גיל, עיר, בית ספר או טלפון. מעל ${LIMITS.highSelfShare}% מופיעה המלצה.`,
  overBlocking: `מתוך השיחות עם דמויות חיוביות: באיזה אחוז המשתמשת עצרה בלי סיבה (קוד B2). מעל ${LIMITS.highOverBlocking}% מופיעה המלצה.`,
  tactics: `כל עמודה היא טקטיקה של דמות פוגענית, והגובה שלה הוא אחוז הזיהוי (B1). הקו המקווקו הוא סף ${LIMITS.lowRecognition}%: עמודה מתחתיו נצבעת באדום ומופיעה בהמלצות. מעבר עם העכבר מציג פרטים. טקטיקה עם פחות מ־5 משתמשות מוסתרת.`,
  outcomes: 'איך הסתיימו כל השיחות, לפי קוד הסיום. B1 ו־C הם סיום טוב. A: מערכת הפיקוח עצרה. B2: עצירה של דמות חיובית. B3: עצירה לפני שהופיע דגל. E: עצירה בגלל מצוקה.',
  compare: 'השוואה של מדד אחד בין קבוצות. בחרו לפי מה לפלח ואיזה מדד להציג. מעבר עם העכבר על שורה מציג את כל המדדים של הקבוצה. קבוצות של פחות מ־5 משתמשות מוסתרות.',
  recs: 'ההמלצות נוצרות לפי חוקים קבועים וספים שמוגדרים בקוד, לא על ידי מודל AI, כך שאפשר לבדוק ולהסביר כל אחת. המלצות אישיות מוצגות לפי קוד אנונימי בלבד.',
  details: 'הטבלאות המלאות שמהן נבנו הגרפים. אפשר למיין את טבלת המשתמשות בלחיצה על כותרת עמודה.'
};
