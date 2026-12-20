-- 006_avatar.sql
-- אוואטר לבחירה בפרופיל: נשמר רק שם מתוך רשימה סגורה (למשל 'hoodie' או 'gaming'), לא תמונה.
-- ריק = מוצגת האות הראשונה של הכינוי.
-- חשוב: להריץ לפני שמעלים את הקוד, כי auth/users.js קורא את העמודה הזו.

BEGIN;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar varchar(30);
COMMIT;
