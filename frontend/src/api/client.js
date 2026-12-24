export class ApiError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

// Every request goes through here. Writes are sent as JSON (the server requires it).
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch('/api' + path, {
      method,
      credentials: 'same-origin',
      headers: method === 'GET' ? {} : { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {})
    });
  } catch {
    throw new ApiError(0, 'network_error');
  }
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch { /* non-JSON response */ }
  if (!res.ok) throw new ApiError(res.status, data?.error || (res.status >= 500 ? 'internal_error' : 'default'));
  return data;
}
