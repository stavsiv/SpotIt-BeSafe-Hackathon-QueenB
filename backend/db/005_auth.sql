-- 005_auth.sql
-- Email and password registration and login (task #6).
-- The password is stored only as a bcrypt hash, never as text.
--
-- Consent for the hackathon round: a required checkbox at registration ("I have a parent's or teacher's approval").
-- Before real use with minors: email verification and full parental consent (schema doc v3, tables
-- parental_consents and auth_tokens), a data retention policy and a legal review.

BEGIN;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password_hash text;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS consent_version varchar(10);
COMMIT;
