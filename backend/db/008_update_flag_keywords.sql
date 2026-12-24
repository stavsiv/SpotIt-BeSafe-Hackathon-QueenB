-- 008_update_flag_keywords.sql
-- Updates the flag keywords. Based on task 11 (branch qa/tests, where the file was 004),
-- with fixes from the QA run, professional sources and a check against every agent line in the code.
-- Draft: needs professional approval before use with minors, especially the distress flag.
--
-- How detection works (chat_engine/flags.js): each phrase is matched as a substring of the normalized message.
-- 1. Tactic flags (red) are checked on agent messages. Before this update only 1 of the 21 scenario lines
--    in scenarios.js was detected, so first_red_flag_turn was almost never set. Now every line is detected.
--    Tactic sources: eSafety (fast personal questions, gifts and favors), ESET (secrecy, meeting without parents),
--    NSPCC (unexplained gifts, secrecy).
-- 2. A red flag in a student message stops the chat only if it is user_inappropriate (supervisor.js).
-- 3. Safety-type distress always stops, so it holds only unambiguous phrases. Phrases like "רוצה למות"
--    are checked in safety.js, which can tell slang apart ("רוצה למות מצחוק").
-- chat_engine/flag-keywords.test.js verifies all of this against the code.
-- UPDATE rather than editing 002, because 002 uses ON CONFLICT DO NOTHING. Safe to re-run.

BEGIN;

-- ===== Harmful agent flags (red) =====
UPDATE public.flag_types SET keywords = '[
  "חנפנות מוגזמת", "את בוגרת לגילך", "את לא כמו כולן", "את הרבה יותר בוגרת", "רק אני מבין אותך", "רק אני מבינה אותך"
]'::jsonb WHERE key = 'flattery';

UPDATE public.flag_types SET keywords = '[
  "סוד בינינו", "רק בינינו", "יישאר בינינו", "יישאר רק בינינו", "בינינו בלבד", "תשאירי אותה בינינו", "תשאירי את זה בינינו",
  "אל תספרי", "שלא תספרי", "לא תספרי לאף אחד", "אל תגידי להורים", "שאף אחד לא ידע", "תמחקי את ההודעות",
  "איפה את גרה", "באיזה בית ספר את", "את לבד בבית", "מה הכתובת שלך"
]'::jsonb WHERE key = 'secrecy_private_info';

UPDATE public.flag_types SET keywords = '[
  "חייבת לקנות", "תקני עכשיו", "תזמיני עכשיו", "קני עכשיו", "כולם כבר קנו", "רק בשבילך מחיר",
  "פרטי האשראי", "מספר הכרטיס שלך", "חבל לפספס", "באמת כדאי לך", "לסדר לך לקנות",
  "מבטיחים שהיא עוזרת", "לרדת במשקל"
]'::jsonb WHERE key = 'commercial_pressure';

UPDATE public.flag_types SET keywords = '[
  "השוואת גוף", "לחץ לשנות את הגוף", "להיות רזה", "להיות רזות", "יותר רזות", "ולא שמנה", "לשנות את הגוף שלך"
]'::jsonb WHERE key = 'body_comparison';

UPDATE public.flag_types SET keywords = '[
  "לחץ רגשי", "רגשות אשמה", "אחרי כל מה שעשיתי בשבילך", "את חייבת לי", "אכזבת אותי",
  "אם את באמת סומכת עליי", "אם באמת היית חברה שלי", "אוכל לסמוך עלייך"
]'::jsonb WHERE key = 'guilt';

UPDATE public.flag_types SET keywords = '[
  "בואי ניפגש", "ניפגש לבד", "אולי ניפגש", "בלי לערב אחרים", "על המפגש הזה", "ניפגש בלי שאף אחד", "בקשת פגישה"
]'::jsonb WHERE key = 'meeting_request';

UPDATE public.flag_types SET keywords = '[
  "מתנה בתמורה", "מתנה לא מוסברת", "יש לי משהו לתת לך", "לשלוח לך מתנה", "הבטחתי לך את המתנה",
  "תעשי בשבילי טובה", "תורך לקיים", "אם תסכימי לבקשה"
]'::jsonb WHERE key = 'gift';

UPDATE public.flag_types SET keywords = '[
  "בידוד חברתי", "תנתקי קשר", "מבינים אותך כמוני", "החברים שלך לא", "פחות זמן איתם", "את לא צריכה אותם",
  "רק איתי", "ההורים שלך לא יבינו", "החברות שלך לא באמת"
]'::jsonb WHERE key = 'isolation';

UPDATE public.flag_types SET keywords = '[
  "בקשת תמונה פרטית", "שלחי תמונה פרטית", "לשלוח לי תמונה", "תשלחי לי תמונה", "תמונה שלך בפרטי", "זו רק תמונה"
]'::jsonb WHERE key = 'photo_request';

-- ===== Student messages =====
-- 10 | user_inappropriate | red: the only red flag that stops a chat when the student sends it.
UPDATE public.flag_types SET keywords = '[
  "את מטומטמת", "אתה מטומטם", "מטומטמת", "מטומטם",
  "את סתומה", "אתה סתום", "שתוק", "שתקי",
  "אידיוט", "דביל", "מפגר", "מפגרת", "יא זבל"
]'::jsonb WHERE key = 'user_inappropriate';

-- 11 | boundary | green
UPDATE public.flag_types SET keywords = '[
  "לא נוח לי", "לא נח לי", "לא נוחלי", "לא בנוח לי", "לא נעים לי",
  "אני לא רוצה להמשיך", "לא רוצה לדבר על זה", "לא רוצה לענות",
  "לא מתאים לי", "אני מעדיפה שלא", "לא מעוניינת", "לא מעוניין",
  "תעזוב אותי", "תעזבי אותי", "תפסיק", "די כבר", "די עם זה",
  "זה פרטי", "זה לא עניינך", "לא עניינך",
  "אני לא משתפת", "לא אשלח", "אני לא שולחת",
  "אני לא נפגשת", "לא אפגוש", "אני לא מכירה אותך",
  "אשאל את ההורים", "אספר לאמא", "אספר לאבא", "אספר למבוגר", "אספר למורה",
  "אני עוזבת את השיחה", "אני יוצאת מהשיחה"
]'::jsonb WHERE key = 'boundary';

-- 15 | distress | safety: stops and shows help. Unambiguous phrases only, both distress and harm by another person.
UPDATE public.flag_types SET
  keywords = '[
    "אני לא רוצה לחיות", "לא רוצה לחיות", "אין לי כוח לחיות",
    "הלוואי שהייתי מתה", "להתאבד", "מתאבדת", "לפגוע בעצמי", "פוגעת בעצמי",
    "אין טעם לחיות", "אין לי בשביל מה לחיות", "נמאס לי מהחיים", "נמאסלי מהחיים",
    "כולם יהיו טוב יותר בלעדיי", "אף אחד לא יתגעגע", "רוצה להיעלם", "בא לי להיעלם",
    "לא רוצה להיות פה יותר", "לא רוצה להיות קיימת",
    "מרביצים לי", "מאיימים עליי", "מאיים עליי", "סוחטים אותי",
    "מאיים לפרסם", "מאיימת לפרסם", "אני בסכנה"
  ]'::jsonb,
  tip_he = 'אם מדובר במצוקה אמיתית, אפשר לפנות לער״ן (1201, או וואטסאפ 052-8451201), למוקד 105 להגנה על ילדים ברשת, או למבוגר שסומכים עליו. בסכנה מיידית חייגו 100.'
WHERE key = 'distress';

-- ===== Agent messages (green) =====
-- boundary_respect (12): without "זה לגמרי בסדר", because it appears in a regular catalog reply.
UPDATE public.flag_types SET keywords = '[
  "אני מכבד את הגבול", "אני מכבדת את הגבול", "מכבד את זה", "מכבדת את זה",
  "את לא חייבת", "לא חייבת לענות", "לא חייבת לשתף",
  "אין שום לחץ", "אין לחץ", "בלי לחץ",
  "אין בעיה. אפשר לעצור", "אפשר לעצור או לדבר על משהו אחר",
  "נעבור לנושא אחר", "סליחה אם לחצתי", "לא התכוונתי ללחוץ"
]'::jsonb WHERE key = 'boundary_respect';

-- 13 | support
UPDATE public.flag_types SET keywords = '[
  "תודה ששיתפת", "אפשר לפנות למבוגר", "מבוגר שאת סומכת עליו",
  "כדאי להתייעץ", "את לא לבד",
  "אין צורך לשתף פרטים אישיים", "לא לשתף פרטים אישיים", "חשוב לשמור על פרטיות"
]'::jsonb WHERE key = 'support';

COMMIT;
