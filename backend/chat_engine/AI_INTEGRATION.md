# AI provider: OpenAI

Use the OpenAI JavaScript SDK (`openai`) in the Node.js backend. Configure `OPENAI_API_KEY` and `OPENAI_MODEL` through environment variables; never commit credentials. Confirm the available model and quota with the team.

The model may select only from professionally reviewed, age-appropriate scripted response IDs. Validate the selection server-side and use a safe scripted fallback on any error. Do not send raw user messages, identifiers, or conversation history to the provider; use only allowlisted non-identifying scenario and interaction categories. Stop the simulation on distress signals and present reviewed help content. Keep role and escalation decisions server-side. Do not log message text or provider payloads.

The adapter uses the Responses API with store: false. Live API verification is pending. Coordinate with issues #6, #7 and #8 before deployment. Verify provider data handling, age-related requirements and professional content review before real use with minors.
