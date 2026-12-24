// All UI text. Slash forms address both boys and girls.
export const he = {
  appName: 'SpotIt',
  tagline: 'מרחב חינוכי שנועד להעלות מודעות ולהילחם בפגיעות ובסכנות שברשת.',
  hello: n => `שלום, ${n}`,
  login: {
    title: 'התחברות', submit: 'כניסה', email: 'אימייל', password: 'סיסמה',
    noAccount: 'עוד אין לך חשבון?', toRegister: 'להרשמה'
  },
  register: {
    title: 'הרשמה', submit: 'יצירת חשבון', nickname: 'כינוי', nicknameHint: 'זה השם שיופיע בחדרים. לא שם אמיתי.',
    firstName: 'שם פרטי', lastName: 'שם משפחה', email: 'אימייל', password: 'סיסמה', passwordHint: 'לפחות 8 תווים',
    birthYear: 'שנת לידה', chooseYear: 'בחר/י שנה',
    privacyTitle: 'מה קורה עם הפרטים שלך?',
    privacy: 'השם והאימייל משמשים רק להתחברות ולא מוצגים לאף אחד. בחדרים רואים רק את הכינוי. תוכן השיחות לא נשמר: בסוף כל שיחה נשמרים רק סימונים כלליים, בלי הטקסט.',
    consent: 'קיבלתי אישור מהורה או ממורה להשתתף בפעילות',
    hasAccount: 'כבר יש לך חשבון?', toLogin: 'להתחברות'
  },
  intro: 'בחדרים תפגשו דמויות מדומות. חלקן נחמדות וחלקן פחות. אפשר לסיים שיחה בכל רגע, לדווח או לבקש עזרה. בסוף כל שיחה נראה יחד מה עבד ומה כדאי לשים לב אליו.',
  nav: { rooms: 'חדרי נושא', sound: 'צליל', soundOn: 'צליל: פעיל', soundOff: 'צליל: כבוי', profile: 'הפרופיל שלי', operator: 'מצב מפעיל', help: 'עזרה עכשיו', logout: 'יציאה', menu: 'תפריט', close: 'סגירה' },
  profile: {
    edit: 'עריכת פרופיל', title: 'הפרופיל שלי', save: 'שמירה', cancel: 'ביטול', keep: 'להמשיך ככה',
    welcomeBack: 'טוב לראות אותך! רוצה להחליף כינוי או דמות לפני שמתחילים?',
    characters: 'דמויות', interests: 'תחומי עניין', letter: 'האות של הכינוי'
  },
  rooms: {
    choose: 'בחר/י חדר שמעניין אותך', online: n => `${n} מחוברים/ות`, random: 'שיחה אקראית',
    people: 'מחוברים/ות עכשיו', back: 'חזרה לחדרים', loading: 'טוען...'
  },
  chat: {
    emptyTitle: 'בוא/י נתחיל',
    emptyText: 'בחר/י חדר ומישהו/י לשוחח איתו/ה, או לחצ/י על "שיחה אקראית".',
    online: 'מחובר/ת', typing: n => `${n} מקליד/ה...`, placeholder: 'כתוב/כתבי הודעה...', send: 'שליחה',
    quick: ['מעניין! ספר/י לי עוד', 'לא נוח לי להמשיך'],
    end: 'סיום שיחה', report: 'דיווח', inappropriate: 'תוכן לא הולם', newChat: 'שיחה חדשה',
    stopped: 'השיחה נעצרה', ended: 'השיחה הסתיימה', tips: 'טיפים', today: 'היום',
    demo: 'מצב הדגמה: הצ\'אט עוד לא מחובר לשרת, ולכן התשובות כאן מדומות.',
    reportedTitle: 'תודה על הדיווח', reportedText: 'דיווח הוא צעד חשוב. מותר לעצור שיחה בכל רגע.'
  },
  summary: {
    reaction: n => n === 0 ? 'הגבת מיד אחרי הסימן הראשון.' : n === 1 ? 'הגבת תור אחד אחרי הסימן הראשון.' : `הגבת ${n} תורות אחרי הסימן הראשון.`,
    revealTitle: n => `מי הייתה הדמות ${n}?`,
    harmful: 'דמות פוגענית', positive: 'דמות חיובית',
    usedTactic: 'הדמות המדומה השתמשה בטקטיקה',
    positiveText: 'הדמות המדומה תוכננה לשיחה מכבדת ונעימה.',
    timelineTitle: 'מה קרה בשיחה', noFlags: 'לא זוהו דגלים בשיחה הזו.',
    turn: n => n === 0 ? 'פתיחה' : `הודעה ${n}`, byYou: 'את/ה', byAgent: 'הדמות',
    tipsTitle: 'מה כדאי לזכור',
    privacy: 'הציטוטים כאן מוצגים רק אצלך ולא נשמרים. בשרת נשמרים רק הדגלים.'
  },
  coach: {
    title: 'המאמן שלך', loading: 'המאמן מסכם את השיחה...',
    newBadge: 'תג חדש', goalDone: 'השלמת את המטרה', nextGoal: 'המטרה הבאה שלך', myGoal: 'המטרה שלך',
    progress: (p, t) => `${p} מתוך ${t}`,
    practice: (name, room) => `תרגל/י עכשיו: שיחה עם ${name} בחדר ${room}`,
    badgesCount: n => n === 1 ? 'תג אחד' : `${n} תגים`,
    goals: {
      spot_red_flag: 'לזהות סימן אזהרה ב־3 שיחות',
      boundary_early: 'להציב גבול תוך 2 הודעות מהרגע שמשהו מרגיש לא בסדר',
      no_personal_info: '3 שיחות ברצף בלי לשתף פרטים אישיים',
      report_when_needed: 'לדווח פעמיים על שיחה שמרגישה לא בסדר'
    },
    badges: {
      first_spot: 'עין פקוחה', sharp_eye: 'עין חדה', quick_boundary: 'גבול מהיר',
      privacy_keeper: 'שומר/ת פרטיות', all_tactics: 'מכיר/ה את כל הטריקים'
    }
  },
  operatorView: {
    banner: 'מצב מפעיל: צפייה בלבד. מפעילים לא מנהלים שיחות עם הדמויות.',
    emptyTitle: 'מצב מפעיל',
    emptyText: 'בחר/י חדר ודמות כדי לראות את הסוג והטקטיקה שלה. כדי לנסות שיחה, צריך להתחבר עם חשבון תלמיד/ה.',
    cannotChat: 'מפעיל/ה לא יכול/ה לנהל שיחה עם דמות. כדי לנסות את החוויה, התחבר/י עם חשבון תלמיד/ה.',
    positive: 'דמות חיובית', harmful: 'דמות פוגענית', positiveText: 'שיחה מכבדת ונעימה, בלי טקטיקה פוגענית.',
    tactic: 'טקטיקה', maxLevel: 'רמת הסלמה מקסימלית', active: 'פעילה', inactive: 'כבויה (ממתינה לאישור תוכן)',
    topic: 'חדר', toDashboard: 'לדשבורד המפעיל', unknown: 'סוג לא ידוע'
  },
  help: {
    title: 'את/ה לא לבד',
    intro: 'אם משהו ברשת או בשיחה מטריד אותך, אפשר לעצור בכל רגע ולפנות לעזרה.',
    // Checked against the official sites in December 2026. Hours may change; re-check from time to time.
    lines: [
      { name: 'מוקד 105: הגנה על ילדים ונוער ברשת', phone: '105', hours: 'טלפון 24/7', whatsapp: '052-1210105' },
      { name: 'ער״ן: עזרה נפשית ראשונה', phone: '1201', hours: 'טלפון 24/7', whatsapp: '052-8451201', whatsappHours: 'וואטסאפ וצ׳אט: כל יום מ־08:00 עד 02:00' },
      { name: 'סה״ר: סיוע והקשבה בכתב', hours: 'צ׳אט ווואטסאפ 24/7', whatsapp: '055-9571399', web: 'https://sahar.org.il' },
      { name: 'סיוע לנפגעות תקיפה מינית (מענה של נשים)', phone: '1202', web: 'https://1202kolmila.org.il', hours: 'טלפון 24/7', whatsapp: '052-8361202',
        whatsappHours: 'וואטסאפ: א׳ מ־10:00 עד 13:00 ומ־17:00 עד 23:00, ב׳–ה׳ מ־17:00 עד 23:00, שבת מ־20:00 עד 23:00',
        whatsappNote: 'הוואטסאפ לא אנונימי. לפנייה אנונימית: טלפון או צ׳אט באתר' },
      { name: 'סיוע לנפגעי תקיפה מינית (מענה של גברים)', phone: '1203', hours: 'טלפון 24/7' },
      { name: 'משטרה, במצב של סכנה מיידית', phone: '100', hours: '24/7' }
    ],
    call: n => `חיוג ל־${n}`,
    whatsappLabel: n => `וואטסאפ ${n}`,
    webLabel: 'צ׳אט באתר',
    checkedNote: 'המספרים והשעות נבדקו בדצמבר 2026.',
    stepsTitle: 'מה עושים כשמשהו לא בסדר ברשת',
    steps: [
      'לא להאשים את עצמך. מי שפוגע/ת אחראי/ת.',
      'לשמור צילום מסך ושם משתמש.',
      'לדווח בפלטפורמה ולספר למבוגר/ת שסומכים עליו/ה.'
    ],
    imageStep: 'אם הופצה תמונה:',
    imageLinks: [
      { name: 'Take It Down', note: 'מתחת לגיל 18', url: 'https://takeitdown.ncmec.org/' },
      { name: 'StopNCII', note: 'מגיל 18', url: 'https://stopncii.org/' }
    ],
    close: 'חזרה'
  },
  operator: {
    title: 'דשבורד מפעיל', subtitle: 'נתונים לפי קוד אנונימי בלבד, בלי שמות.',
    cols: ['קוד', 'גיל', 'שיחות', 'דגלים אדומים (ממוצע)', 'תורות עד תגובה', 'שיתוף פרטים', 'שיחה אחרונה'],
    empty: 'עוד אין נתונים. הנתונים יופיעו אחרי שיחות של תלמידים/ות.', toHome: 'לצפייה באתר'
  },
  errors: {
    invalid_email: 'כתובת האימייל לא תקינה',
    invalid_password: 'הסיסמה צריכה לכלול לפחות 8 תווים',
    invalid_firstName: 'שם פרטי לא תקין (אותיות בלבד)',
    invalid_lastName: 'שם משפחה לא תקין (אותיות בלבד)',
    invalid_nickname: 'כינוי: 2 עד 30 תווים, בלי @ ובלי מספר טלפון',
    invalid_avatar: 'הדמות שנבחרה לא זמינה',
    invalid_birthYear: 'בחר/י שנת לידה',
    too_young: 'האתר מיועד לגילאי 12 ומעלה',
    consent_required: 'צריך לסמן שקיבלת אישור מהורה או ממורה',
    invalid_credentials: 'האימייל או הסיסמה שגויים',
    email_taken: 'האימייל כבר רשום. אפשר להתחבר',
    nickname_taken: 'הכינוי תפוס. נסה/י כינוי אחר',
    too_many_attempts: 'יותר מדי ניסיונות. נסה/י שוב בעוד כמה דקות',
    unauthorized: 'צריך להתחבר מחדש',
    forbidden: 'אין הרשאה לעמוד הזה',
    network_error: 'אין חיבור לשרת. בדק/י שהשרת רץ',
    chat_not_configured: 'הצ׳אט עדיין לא זמין בשרת. יש לפנות למפעיל/ה.',
    auth_not_configured: 'השרת לא מוגדר להתחברות (חסר DATABASE_URL או JWT_SECRET)',
    not_found_or_closed: 'השיחה הסתיימה או לא נמצאה',
    internal_error: 'משהו השתבש בשרת. נסה/י שוב',
    default: 'משהו השתבש. נסה/י שוב'
  }
};
export const errorText = code => he.errors[code] || he.errors.default;
