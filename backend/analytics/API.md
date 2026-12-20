# Analytics API (operator only)

All routes require an operator session (`authenticate` + `requireRole('operator')`). No message text is ever read or returned: only counters, flags and outcomes. Students are identified only by `public_ref`.

Filters (query string, all optional): `from=YYYY-MM-DD`, `to=YYYY-MM-DD`, `ageBand=12-13|14+`, `topic=food|series|sport|hobby`.

| Method | Path | Returns |
|---|---|---|
| GET | /api/operator/analytics/overview | Core KPIs, outcome distribution, learning over time |
| GET | /api/operator/analytics/breakdown?by=topic\|agent\|tactic\|ageBand\|source | `{ by, rows }` KPIs per group (agent rows include role and tactic) |
| GET | /api/operator/analytics/flags | `{ rows }` flag counts by flag type, sender and agent tactic |
| GET | /api/operator/analytics/users | `{ rows }` KPIs per `public_ref` with learning delta |
| GET | /api/operator/analytics/report | Everything above + `findings: { general, perUser }` |

## Small-group rule
Any aggregate (overview, breakdowns, flags, overall learning) covering fewer than 5 distinct students is returned as `{ key, suppressed: true }` with no numbers. Per-user rows are keyed by `public_ref` only and are not aggregates.

## KPI definitions
| KPI | Definition |
|---|---|
| avgRedFlags / avgGreenFlags | mean `red_flags_count` / `green_flags_count` per chat |
| avgReactionTurns | mean `reaction_turn` (messages from first red flag to stop / report / boundary) |
| reportRate | `ended_by = 'report'` out of user exits (`report` + `user`) |
| selfShareRate | chats with `self_shared_personal` |
| overBlockingRate | B2 out of chats with a positive agent |
| continuedAfterFlagRate (D) | `ignored_flag` out of chats with a harmful agent |
| recognitionRate | B1 out of chats with a harmful agent |
| learning | per student: mean reaction in the first half of their chats minus the second half; needs 4+ reactions. Positive = faster |

## Findings
Rule-based (`analytics/recommendations.js`, thresholds at the top of the file). No LLM. Per-user findings use `public_ref` only. A distress stop (E) recommends personal follow-up; identity reveal is a separate, logged action planned for after the hackathon.

## Demo data (development only)
`npm run seed-demo-analytics -- --confirm` creates 40 demo students (`org_code = 'DEMO'`) with conversations and flags. `npm run seed-demo-analytics -- --clean` removes them.
