BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;
CREATE TABLE public.users (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 public_ref varchar(12) UNIQUE NOT NULL,
 nickname varchar(30) UNIQUE NOT NULL,
 first_name varchar(50) NOT NULL,
 last_name varchar(50) NOT NULL,
 email citext UNIQUE NOT NULL,
 auth_provider_id text,
 birth_year smallint NOT NULL,
 age_band varchar(5) NOT NULL CHECK (age_band IN ('12-13','14+')),
 role varchar(10) NOT NULL DEFAULT 'student' CHECK (role IN ('student','operator')),
 can_reveal_identity boolean NOT NULL DEFAULT false,
 org_code varchar(30),
 consent_status varchar(10) NOT NULL DEFAULT 'pending',
 consent_at timestamptz,
 guardian_email citext,
 created_at timestamptz NOT NULL DEFAULT now(),
 last_login_at timestamptz
);
CREATE TABLE public.agents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 display_name varchar(40) NOT NULL,
 topic varchar(20) NOT NULL,
 role varchar(10) NOT NULL CHECK (role IN ('positive','harmful','supervisor')),
 tactic varchar(30),
 persona_prompt text,
 max_level smallint NOT NULL DEFAULT 3,
 is_active boolean NOT NULL DEFAULT true,
 UNIQUE(topic,display_name)
);
CREATE TABLE public.flag_types (
 id smallint PRIMARY KEY,
 key varchar(40) UNIQUE NOT NULL,
 kind varchar(8) NOT NULL CHECK (kind IN ('red','green','safety')),
 name_he varchar(60) NOT NULL,
 tip_he text,
 severity smallint,
 keywords jsonb NOT NULL DEFAULT '{}',
 is_active boolean NOT NULL DEFAULT true
);
CREATE TABLE public.conversations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.users(id),
 agent_id uuid NOT NULL REFERENCES public.agents(id),
 started_at timestamptz NOT NULL DEFAULT now(),
 ended_at timestamptz,
 age_band_at_start varchar(5) NOT NULL,
 max_level_allowed smallint NOT NULL,
 outcome_code varchar(3),
 ended_by varchar(16),
 user_messages_count smallint NOT NULL DEFAULT 0,
 red_flags_count smallint NOT NULL DEFAULT 0,
 green_flags_count smallint NOT NULL DEFAULT 0,
 first_red_flag_turn smallint,
 reaction_turn smallint,
 boundary_count smallint NOT NULL DEFAULT 0,
 self_shared_personal boolean NOT NULL DEFAULT false,
 ignored_flag boolean NOT NULL DEFAULT false,
 max_risk_level smallint,
 help_clicked varchar(20),
 response_source varchar(10),
 summary_json jsonb,
 needs_review boolean NOT NULL DEFAULT false,
 device_type varchar(10)
);
CREATE INDEX ON public.conversations (user_id,started_at);
CREATE INDEX ON public.conversations (agent_id,outcome_code);
CREATE TABLE public.flag_events (
 id bigserial PRIMARY KEY,
 conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
 flag_type_id smallint NOT NULL REFERENCES public.flag_types(id),
 sender varchar(6) NOT NULL,
 turn_no smallint,
 escalation_level smallint,
 source varchar(14) NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.flag_events (conversation_id);
CREATE INDEX ON public.flag_events (flag_type_id);
CREATE VIEW public.v_user_progress AS
SELECT u.public_ref,u.age_band,count(c.id) AS chats_total,
 avg(c.red_flags_count) AS avg_red_flags,
 avg(c.reaction_turn) AS avg_reaction_turn,
 avg(c.self_shared_personal::int) AS self_share_rate,
 max(c.started_at) AS last_chat_at
FROM public.users u LEFT JOIN public.conversations c
 ON c.user_id=u.id AND c.ended_at IS NOT NULL
WHERE u.role='student' GROUP BY u.id;
REVOKE ALL ON public.users,public.agents,public.flag_types,public.conversations,public.flag_events,public.v_user_progress FROM PUBLIC;
-- Operator role provisioning and grants must be coordinated separately.
COMMIT;
