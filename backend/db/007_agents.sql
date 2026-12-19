-- 007_agents.sql
-- סוכן המאמן (Coach): מטרות, תגים, המלצות לתרגול ויומן ריצות.
-- אין כאן טקסט של שיחות. נשמרים רק קודים מרשימות סגורות.
-- להריץ אחרי 001-006. מתאימים מראש מול הצוות לפני הרצה על Neon.

BEGIN;

CREATE TABLE IF NOT EXISTS public.user_goals (
 id bigserial PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 kind varchar(30) NOT NULL CHECK (kind IN ('spot_red_flag','boundary_early','no_personal_info','report_when_needed')),
 target smallint NOT NULL CHECK (target BETWEEN 1 AND 10),
 status varchar(10) NOT NULL DEFAULT 'active' CHECK (status IN ('active','done')),
 created_at timestamptz NOT NULL DEFAULT now(),
 completed_at timestamptz
);
-- לכל תלמידה יש לכל היותר מטרה פעילה אחת.
CREATE UNIQUE INDEX IF NOT EXISTS user_goals_one_active ON public.user_goals (user_id) WHERE status = 'active';

CREATE TABLE IF NOT EXISTS public.user_badges (
 user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 badge varchar(30) NOT NULL CHECK (badge IN ('first_spot','sharp_eye','quick_boundary','privacy_keeper','all_tactics')),
 earned_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id, badge)
);

-- ההמלצה לתרגול הבא. positive ו-reason_code לשימוש פנימי בלבד, לא נשלחים לתלמידה.
CREATE TABLE IF NOT EXISTS public.recommendations (
 id bigserial PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
 agent_id uuid NOT NULL REFERENCES public.agents(id),
 room varchar(20) NOT NULL,
 positive boolean NOT NULL,
 reason_code varchar(20) NOT NULL CHECK (reason_code IN ('missed_tactic','slow_reaction','new_room','balance')),
 created_at timestamptz NOT NULL DEFAULT now(),
 used_at timestamptz
);
CREATE INDEX IF NOT EXISTS recommendations_user ON public.recommendations (user_id, created_at);

-- ריצה אחת לכל שיחה. result_json מכיל קודים בלבד, בלי הודעת המאמן.
CREATE TABLE IF NOT EXISTS public.agent_runs (
 id bigserial PRIMARY KEY,
 agent varchar(20) NOT NULL,
 user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
 conversation_id uuid NOT NULL UNIQUE REFERENCES public.conversations(id) ON DELETE CASCADE,
 mode varchar(6) NOT NULL CHECK (mode IN ('ai','rules')),
 tools_called jsonb NOT NULL DEFAULT '[]',
 status varchar(10) NOT NULL,
 result_json jsonb,
 created_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.user_goals, public.user_badges, public.recommendations, public.agent_runs FROM PUBLIC;

COMMIT;
