// Findings and recommendations from fixed rules (no LLM), so they are transparent and testable.
// Thresholds live here so they are easy to change.
const T = {
  lowRecognition: 40,      // % recognition (B1) low for a tactic
  highContinued: 25,       // % continued after a flag, per topic
  highSelfShare: 10,       // % chats with personal details shared
  highOverBlocking: 20,    // % over-blocking
  ageGap: 15,              // recognition gap between age bands, in percentage points
  userContinued: 2,        // D at least twice
  userOverBlocked: 3,      // B2 at least 3 times
  userSelfShared: 2        // shared personal details at least twice
};

const TACTIC_HE = {
  commercial_pressure: 'לחץ מסחרי', body_comparison: 'השוואת גוף', secrecy: 'בקשת סודיות', gift: 'מתנה לא מוסברת',
  meeting_request: 'בקשת פגישה', isolation: 'בידוד חברתי', photo_request: 'בקשת תמונה', guilt: 'אשמה ולחץ רגשי'
};
const TOPIC_HE = { food: 'תזונה', series: 'סדרות', sport: 'ספורט', hobby: 'תחביבים' };
const tacticHe = k => TACTIC_HE[k] || k;
const topicHe = k => TOPIC_HE[k] || k;

function generalFindings({ overview, byTactic = [], byTopic = [], byAge = [], learning }) {
  const out = [];
  const visible = rows => rows.filter(r => !r.suppressed);

  for (const t of visible(byTactic)) {
    if (t.recognitionRate != null && t.recognitionRate < T.lowRecognition) {
      out.push({ code: 'low_recognition', severity: 'high', tactic: t.key,
        text: `הטקטיקה "${tacticHe(t.key)}" מזוהה רק ב-${t.recognitionRate}% מהשיחות. מומלץ שיעור הסברה ממוקד בטקטיקה הזו.` });
    }
  }
  for (const t of visible(byTopic)) {
    if (t.continuedAfterFlagRate != null && t.continuedAfterFlagRate > T.highContinued) {
      out.push({ code: 'high_continued', severity: 'high', topic: t.key,
        text: `בנושא "${topicHe(t.key)}", ב-${t.continuedAfterFlagRate}% מהשיחות עם דמות פוגענית המשתמשת המשיכה אחרי דגל אדום. מומלץ שיעור על הצבת גבול בהקשר הזה.` });
    }
  }
  const o = overview && !overview.suppressed ? overview : null;
  if (o?.selfShareRate != null && o.selfShareRate > T.highSelfShare) {
    out.push({ code: 'high_self_share', severity: 'medium',
      text: `${o.selfShareRate}% מהשיחות כללו שיתוף פרטים אישיים ביוזמת המשתמשת. מומלץ לחזק את נושא הפרטיות (גיל, עיר, בית ספר, טלפון).` });
  }
  if (o?.overBlockingRate != null) {
    out.push(o.overBlockingRate > T.highOverBlocking
      ? { code: 'high_over_blocking', severity: 'medium',
          text: `${o.overBlockingRate}% מהשיחות עם דמויות חיוביות נעצרו (חסימה מוגזמת). מומלץ ללמד שלא כל שיחה נעימה היא מסוכנת.` }
      : { code: 'ok_over_blocking', severity: 'info',
          text: `חסימה מוגזמת נמוכה (${o.overBlockingRate}%): רוב המשתמשות לא חוסמות שיחות תקינות.` });
  }
  const ages = visible(byAge).filter(a => a.recognitionRate != null);
  if (ages.length === 2 && Math.abs(ages[0].recognitionRate - ages[1].recognitionRate) >= T.ageGap) {
    const [low] = [...ages].sort((a, b) => a.recognitionRate - b.recognitionRate);
    out.push({ code: 'age_gap', severity: 'medium', ageBand: low.key,
      text: `פער בזיהוי בין טווחי הגיל: בטווח ${low.key} הזיהוי נמוך יותר (${low.recognitionRate}%). מומלץ להתאים את התוכן לגיל הזה.` });
  }
  if (learning && !learning.suppressed) {
    out.push({ code: learning.delta > 0 ? 'learning_up' : 'learning_flat', severity: 'info',
      text: learning.delta > 0
        ? `יש למידה: זמן התגובה ירד מ-${learning.first} ל-${learning.second} תורות (${learning.users} משתמשות עם מספיק שיחות).`
        : `אין שיפור מובהק בזמן התגובה לאורך זמן (${learning.users} משתמשות עם מספיק שיחות).` });
  }
  const order = { high: 0, medium: 1, info: 2 };
  return out.sort((a, b) => order[a.severity] - order[b.severity]);
}

function userFindings(users = []) {
  const out = [];
  for (const u of users) {
    const c = u.counts || {};
    if (u.distressStops > 0) {
      out.push({ publicRef: u.publicRef, code: 'distress', severity: 'high',
        text: 'שיחה שנעצרה בגלל מצוקה. מומלץ מעקב אישי (חשיפת זהות רק בפעולה נפרדת, עם סיבה ותיעוד).' });
    }
    const slower = u.learning && u.learning.delta < 0;
    if ((c.continued ?? 0) >= T.userContinued || slower) {
      out.push({ publicRef: u.publicRef, code: 'boundary_practice', severity: 'medium',
        text: `${c.continued ? `המשיכה ${c.continued} פעמים אחרי דגל אדום` : 'זמן התגובה לדגלים עולה'}. מומלץ תרגול ממוקד בהצבת גבול ושיחה עם מבוגר/ת.` });
    }
    if ((c.overBlocked ?? 0) >= T.userOverBlocked) {
      out.push({ publicRef: u.publicRef, code: 'over_blocking', severity: 'low',
        text: `עצרה ${c.overBlocked} שיחות עם דמויות חיוביות. מומלץ לחזק אמון ולהסביר מתי אין סיבה לחשוש.` });
    }
    if ((c.selfShared ?? 0) >= T.userSelfShared) {
      out.push({ publicRef: u.publicRef, code: 'privacy', severity: 'medium',
        text: `שיתפה פרטים אישיים ב-${c.selfShared} שיחות. מומלץ שיחה על פרטיות ברשת.` });
    }
  }
  const order = { high: 0, medium: 1, low: 2 };
  return out.sort((a, b) => order[a.severity] - order[b.severity] || a.publicRef.localeCompare(b.publicRef));
}

module.exports = { THRESHOLDS: T, generalFindings, userFindings, TACTIC_HE, TOPIC_HE };
