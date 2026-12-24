// Short educational explanation per harmful tactic (agents.tactic). Shown only in the summary, after the chat ends.
export const TACTICS = {
  commercial_pressure: { name: 'לחץ מסחרי', text: 'ניסיון לגרום לקנות משהו מהר, בלי זמן לחשוב או להתייעץ.' },
  body_comparison: { name: 'השוואת גוף', text: 'השוואה בין גופים, שגורמת להרגיש שצריך להשתנות.' },
  secrecy: { name: 'בקשת סודיות', text: 'ניסיון לשכנע לשמור משהו בסוד ממבוגרים שסומכים עליהם.' },
  gift: { name: 'מתנה לא מוסברת', text: 'הצעה של מתנה או טובה, כדי ליצור תחושה שצריך להחזיר משהו.' },
  meeting_request: { name: 'בקשת פגישה', text: 'ניסיון לקבוע פגישה מחוץ לרשת עם מישהו שהכרת רק אונליין.' },
  isolation: { name: 'בידוד חברתי', text: 'ניסיון להרחיק מחברים, חברות ומשפחה, כדי להיות "היחיד/ה שמבין/ה".' },
  photo_request: { name: 'בקשת תמונה', text: 'בקשה לשלוח תמונה אישית או פרטית.' }
};
export const tacticOf = key => TACTICS[key] || { name: 'התנהגות פוגענית', text: 'הדמות ניסתה ללחוץ או לחצות גבולות.' };
