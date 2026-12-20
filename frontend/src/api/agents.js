import { api } from './client';

// סוכנים שמבצעים פעולות (backend/agents). כרגע רק המאמן, לתלמידות בלבד.
// בקשה אחת לכל שיחה, גם כש-React מריץ את האפקט פעמיים (StrictMode בפיתוח).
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
