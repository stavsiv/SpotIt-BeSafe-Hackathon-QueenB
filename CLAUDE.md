# SpotIt (BeSafe-Hackathon-QueenB)

An educational web app. Teenage girls (12+) chat with simulated characters. Some characters are positive and some are harmful. The goal is to learn to spot red flags.

## Stack
- `backend/`: Node + Express 5, PostgreSQL on Neon. Migrations are numbered SQL files in `backend/db/`.
- `frontend/`: React 19 + Vite + react-router 7. Vite proxies `/api` and `/health` to `127.0.0.1:3000`.
- Run the backend: `cd backend && npm start`. Run the frontend: `cd frontend && npm run dev`.
- Tests: `cd backend && npm test`. The test runner is `node --test`.

## Team rules
- **Do not modify `backend/chat_engine/`** (a teammate owns it) without the user's explicit approval. Propose a patch instead.
- **Never read, print or commit `.env` or `backend/content-review.json`.** Both are local only. The user edits `.env` herself.
- Ask before overwriting shared files or running anything against Neon. This includes seeds, migrations and deletes.
- Git: work on feature branches. Push with `git push -u origin <branch>`, because a new branch may track someone else's branch.
- Migration numbers collide across branches: `004` exists on both `qa/tests` and `feature/character-personalities`. Check before adding a new one.

## Chat engine (how it works, read-only)
- Chat runs only when auth is configured, `OPENAI_API_KEY` and `OPENAI_MODEL` are set, and `CONTENT_REVIEW_FILE` points to a review manifest `{reviewReference, responseIds[], scenarioTactics[]}`.
- OpenAI only selects among approved scripted response IDs. It never writes free text.
- Harmful content must stay gated by professional review.
- `startConversation` works for students with consent only. Operators get a read-only view in the frontend: `OperatorAgentCard`.

## Privacy (schema doc v3)
- No message text is stored anywhere. In the frontend it lives only in React state.
- Operators see users by `public_ref` only, never names or emails.
- Aggregates are suppressed for groups with fewer than 5 users (`MIN_GROUP = 5`).
- Students must never see an agent's role or tactic during a chat. `/rooms/:id/agents` returns only `{id, name}`. Operators get role and tactic through `GET /api/operator/agents`.
- Outcome codes:
  - A: supervisor stop
  - B1: stopped after a red flag
  - B2: over-blocking
  - B3: stopped with no clear reason
  - C: positive end
  - E: distress
  - D (`ignored_flag`): continued after a red flag

## Analytics (`backend/analytics/`, see `API.md`)
- Operator-only routes under `/api/operator/analytics/*`: overview, breakdown, flags, users, report.
- Findings and recommendations come from fixed rules in `recommendations.js`, with no LLM. Thresholds are in `T`.
- Demo data: `npm run seed-demo-analytics -- --confirm` adds it and `-- --clean` removes it. Demo users have `org_code='DEMO'`.

## Frontend conventions
- Hebrew and RTL. Use gender slash forms (בחר/י). UI text lives in `src/i18n/he.js`.
- Design tokens are in `src/styles/tokens.css`. Layout is in `layout.css`. Icons come from `@tabler/icons-react`. The font is Rubik via `@fontsource`; do not use Google Fonts.
- Use `dir="ltr"` for codes, emails, passwords and age bands.
- Shared pieces: `Spinner` (logo loader), `PasswordInput`, `Logo` (`Wordmark`, `LogoMark`), `Avatar`.

## Known issues
- `chat_engine/game-flow.test.js` has one failing test, "first reviewed warning…". It expects `missed_flags` but gets `reaction_uncertain`. It is pre-existing and belongs to the chat engine owner.
