import { api } from './client';

// Action agents (backend/agents). Currently only the coach, for students.
// One request per chat, even when React runs the effect twice (StrictMode in dev).
const coachRuns = new Map();

export const agentsApi = {
  coach: conversationId => {
    if (!coachRuns.has(conversationId)) {
      const run = api('/agents/coach', { method: 'POST', body: { conversationId } });
      run.catch(() => coachRuns.delete(conversationId));
      coachRuns.set(conversationId, run);
    }
    return coachRuns.get(conversationId);
  },
  me: () => api('/agents/me')
};
