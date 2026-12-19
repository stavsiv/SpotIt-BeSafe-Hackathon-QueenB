// רשימות סגורות של המאמן: מטרות, תגים, טקטיקות והספים. כל שינוי כאן הוא שינוי מדיניות.

const TACTICS = Object.freeze({
  commercial_pressure: 'לחץ מסחרי',
  body_comparison: 'השוואת גוף',
  secrecy: 'בקשת סודיות',
  gift: 'מתנה לא מוסברת',
  meeting_request: 'בקשת פגישה',
  isolation: 'בידוד חברתי',
  photo_request: 'בקשת תמונה'
});

// target: כמה שיחות צריך מאז שהמטרה נוצרה. השדות ב-progress מחושבים ב-tools.js.
const GOALS = Object.freeze({
  spot_red_flag: { target: 3, label: 'לזהות סימן אזהרה ב־3 שיחות' },
  boundary_early: { target: 2, label: 'להציב גבול תוך 2 הודעות מהרגע שמשהו מרגיש לא בסדר, ב־2 שיחות' },
  no_personal_info: { target: 3, label: '3 שיחות ברצף בלי לשתף פרטים אישיים' },
  report_when_needed: { target: 2, label: 'לדווח פעמיים על שיחה שמרגישה לא בסדר' }
});

const BADGES = Object.freeze({
  first_spot: 'עין פקוחה',
  sharp_eye: 'עין חדה',
  quick_boundary: 'גבול מהיר',
  privacy_keeper: 'שומר/ת פרטיות',
  all_tactics: 'מכיר/ה את כל הטריקים'
});

const LIMITS = Object.freeze({
  sharpEyeSpots: 3,
  quickBoundaryTurns: 1,
  privacyKeeperChats: 5,
  earlyBoundaryTurns: 2,
  slowReactionTurns: 2,
  // מתוך כל 3 המלצות לפחות אחת לדמות חיובית, כדי שהמלצה לא תסגיר דמות פוגענית.
  balanceWindow: 3
});

const REASONS = Object.freeze(['missed_tactic', 'slow_reaction', 'new_room', 'balance']);

module.exports = { TACTICS, GOALS, BADGES, LIMITS, REASONS };
