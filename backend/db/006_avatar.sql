-- 006_avatar.sql
-- Profile avatar: only a name from a closed list is stored (e.g. 'hoodie' or 'gaming'), never an image.
-- Empty = show the first letter of the nickname.
-- Important: run before deploying the code, because auth/users.js reads this column.

BEGIN;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar varchar(30);
COMMIT;
