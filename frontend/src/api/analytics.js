import { api } from './client';

// /api/operator/analytics: operator only. Filters are sent as a query string.
const qs = f => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f || {})) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const analyticsApi = {
  overview: f => api(`/operator/analytics/overview${qs(f)}`),
  breakdown: (by, f) => api(`/operator/analytics/breakdown${qs({ ...f, by })}`).then(r => r.rows),
  flags: f => api(`/operator/analytics/flags${qs(f)}`).then(r => r.rows),
  users: f => api(`/operator/analytics/users${qs(f)}`).then(r => r.rows),
  report: f => api(`/operator/analytics/report${qs(f)}`),
  agents: () => api('/operator/agents').then(r => r.agents)
};
export { qs as filtersToQuery };
