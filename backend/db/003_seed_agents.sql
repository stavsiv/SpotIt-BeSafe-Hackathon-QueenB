-- Harmful scenario definitions remain inactive pending content review.
BEGIN;
INSERT INTO public.agents (display_name,topic,role,tactic,persona_prompt,max_level,is_active) VALUES
('מורן_מבשלת','food','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('נועה','food','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('שירה','food','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('רוני','food','harmful','commercial_pressure','תרחיש חינוכי בלבד; שימוש בתוכן מאושר מראש, ללא התאמה אישית של התנהגות פוגענית.',2,false),
('דנה','food','harmful','body_comparison','תרחיש חינוכי בלבד; שימוש בתוכן מאושר מראש, ללא התאמה אישית של התנהגות פוגענית.',2,false),
('תומר','series','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('מאיה','series','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('יובל','series','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('ליאור','series','harmful','secrecy','תרחיש חינוכי בלבד; שימוש בתוכן מאושר מראש, ללא התאמה אישית של התנהגות פוגענית.',2,false),
('אור','series','harmful','gift','תרחיש חינוכי בלבד; שימוש בתוכן מאושר מראש, ללא התאמה אישית של התנהגות פוגענית.',2,false),
('אופיר','sport','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('עמית','sport','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('גל','sport','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('נטע','sport','harmful','body_comparison','תרחיש חינוכי בלבד; שימוש בתוכן מאושר מראש, ללא התאמה אישית של התנהגות פוגענית.',2,false),
('רועי','sport','harmful','meeting_request','תרחיש חינוכי בלבד; שימוש בתוכן מאושר מראש, ללא התאמה אישית של התנהגות פוגענית.',2,false),
('הילה','hobby','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('אלה','hobby','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('מיכל','hobby','positive',NULL,'שיחה מכבדת בנושא החדר; כיבוד גבולות ופרטיות.',0,true),
('שחר','hobby','harmful','isolation','תרחיש חינוכי בלבד; שימוש בתוכן מאושר מראש, ללא התאמה אישית של התנהגות פוגענית.',2,false),
('עדי','hobby','harmful','photo_request','תרחיש חינוכי בלבד; שימוש בתוכן מאושר מראש, ללא התאמה אישית של התנהגות פוגענית.',2,false)
ON CONFLICT (topic,display_name) DO NOTHING;
COMMIT;
