export class ApiError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}

// כל בקשה עוברת דרך כאן. בקשות שמשנות נתונים נשלחות כ-JSON (השרת דורש את זה).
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
  try { data = await res.json(); } catch { /* תשובה בלי JSON */ }
  if (!res.ok) throw new ApiError(res.status, data?.error || (res.status >= 500 ? 'internal_error' : 'default'));
  return data;
}
