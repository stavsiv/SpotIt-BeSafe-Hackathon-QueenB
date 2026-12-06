# Chat API

Mount createChatRouter({pool, claude, contentCatalog, authenticate}) at /api in the team's Express application. Authentication middleware must verify credentials and populate req.user.id with the database user UUID; never trust a client-supplied identity. Use HTTPS, restrictive CORS and CSRF protection if cookie authentication is used. Do not log request bodies.

| Method | Path | JSON body |
| --- | --- | --- |
| GET | /api/rooms | none |
| GET | /api/rooms/:id/agents | none |
| POST | /api/conversations | roomId, agentId |
| GET | /api/conversations/:id | none |
| POST | /api/conversations/:id/messages | message |
| POST | /api/conversations/:id/report | none |
| POST | /api/conversations/:id/end | none |

Errors: 400 invalid input, 401 unauthenticated, 404 missing or closed conversation, 413 oversized body, 429 rate limit, 500 generic server error. Responses are not cached.

Dependencies: express, express-rate-limit, pg, @anthropic-ai/sdk. Install in the shared backend package with the team. Rate limits are process-local by default; configure a shared store for multiple instances. Configure trusted proxies explicitly for deployment.

Conversation creation returns openingMessage: { text, sender: 'agent', turn: 0 }. The opening is a fixed neutral topic-specific script, not persisted as chat text. Render it immediately.

Pending: verified auth integration, reviewed content catalog, live database and integration tests. Do not deploy to minors before professional safety review.
