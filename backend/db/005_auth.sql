-- 005_auth.sql
-- הרשמה והתחברות עם אימייל וסיסמה (משימה #6).
-- הסיסמה נשמרת רק כ-hash של bcrypt, לעולם לא כטקסט.
--
-- הסכמה בסבב ההאקתון: תיבת סימון חובה בהרשמה ("קיבלתי אישור מהורה או מורה").
-- לפני שימוש אמיתי עם קטינות נדרשים אימות אימייל והסכמת הורים מלאה (מסמך v3, טבלאות
-- parental_consents ו-auth_tokens), מדיניות שמירת נתונים ובדיקה משפטית.

BEGIN;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password_hash text;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS consent_version varchar(10);
COMMIT;
