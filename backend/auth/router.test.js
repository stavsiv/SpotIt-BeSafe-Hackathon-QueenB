// End-to-end tests for /api/auth and /api/operator against a real server, with an in-memory user store.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { createApp } = require('../server');
const { createTokens } = require('./tokens');
const { createPasswords } = require('./passwords');
const { createAuthMiddleware } = require('./middleware');
const { createAuthRouter } = require('./router');
const { createOperatorRouter } = require('../operator/router');

function memoryUsers() {
  const rows = [];
  const insert = (f, role) => {
    if (rows.some(r => r.email === f.email)) return { error: 'email_taken' };
    if (rows.some(r => r.nickname === f.nickname)) return { error: 'nickname_taken' };
    const row = { id: crypto.randomUUID(), public_ref: 'U-TEST' + rows.length, nickname: f.nickname, email: f.email, role,
      age_band: f.ageBand, consent_status: role === 'student' ? 'granted' : 'pending', password_hash: f.passwordHash };
    rows.push(row); return { user: row };
  };
  return { rows,
    createStudent: async f => insert(f, 'student'), createOperator: async f => insert(f, 'operator'),
    findByEmail: async e => rows.find(r => r.email === e) ?? null,
    findById: async id => rows.find(r => r.id === id) ?? null,
    updateNickname: async (id, n) => rows.some(r => r.nickname === n && r.id !== id) ? { error: 'nickname_taken' }
      : (Object.assign(rows.find(r => r.id === id), { nickname: n }), { user: rows.find(r => r.id === id) }),
    updateAvatar: async (id, a) => (Object.assign(rows.find(r => r.id === id), { avatar: a }), { user: rows.find(r => r.id === id) }),
    touchLastLogin: async () => {} };
}

async function setup() {
  const users = memoryUsers();
  const tokens = createTokens('x'.repeat(32));
  const passwords = createPasswords({ rounds: 4 });
  const { authenticate } = createAuthMiddleware({ users, tokens });
  const pool = { query: async () => ({ rows: [{ publicRef: 'U-AAAAAAA', chatsTotal: 3 }] }) };
  const auth = { authenticate, authRouter: createAuthRouter({ users, tokens, passwords, authenticate, env: {}, limit: 1000 }),
    operatorRouter: createOperatorRouter({ pool, authenticate }) };
  const server = createApp({ auth }).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, path, { body, cookie, type = 'application/json' } = {}) => {
    const res = await fetch(base + path, { method, headers: { ...(type && { 'content-type': type }), ...(cookie && { cookie }) },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
    const set = res.headers.getSetCookie().find(c => c.startsWith('spotit_session='));
    return { status: res.status, body: res.status === 204 ? null : await res.json(), cookie: set?.split(';')[0], setCookie: set };
  };
  return { users, passwords, call, close: () => new Promise(r => server.close(r)) };
}

const student = { email: 'noa@example.com', password: 'secret123', firstName: 'נועה', lastName: 'לוי', nickname: 'נועה_ספורט', birthYear: new Date().getFullYear() - 13, consent: true };

test('register, login, me, nickname change and logout', async t => {
  const { users, call, close } = await setup(); t.after(close);

  assert.equal((await call('POST', '/api/auth/register', { body: { ...student, consent: false } })).body.error, 'consent_required');

  const reg = await call('POST', '/api/auth/register', { body: student });
  assert.equal(reg.status, 201);
  assert.deepEqual(reg.body.user, { publicRef: 'U-TEST0', nickname: 'נועה_ספורט', role: 'student', ageBand: '12-13', consentStatus: 'granted', avatar: null });
  assert.match(reg.setCookie, /HttpOnly/i);
  assert.match(reg.setCookie, /SameSite=Lax/i);
  assert.notEqual(users.rows[0].password_hash, student.password);
  assert.match(users.rows[0].password_hash, /^\$2[aby]\$/);
  assert.equal(JSON.stringify(reg.body).includes('noa@example.com'), false);

  assert.equal((await call('POST', '/api/auth/register', { body: { ...student, nickname: 'אחר' } })).status, 409);

  const wrong = await call('POST', '/api/auth/login', { body: { email: student.email, password: 'wrong-pass' } });
  const unknown = await call('POST', '/api/auth/login', { body: { email: 'nobody@example.com', password: 'wrong-pass' } });
  assert.deepEqual([wrong.status, wrong.body], [401, { error: 'invalid_credentials' }]);
  assert.deepEqual(unknown.body, wrong.body);

  const login = await call('POST', '/api/auth/login', { body: { email: 'NOA@example.com', password: student.password } });
  assert.equal(login.status, 200);
  const cookie = login.cookie;

  assert.equal((await call('GET', '/api/auth/me')).status, 401);
  assert.equal((await call('GET', '/api/auth/me', { cookie })).body.user.nickname, 'נועה_ספורט');

  const renamed = await call('PATCH', '/api/auth/me/nickname', { cookie, body: { nickname: 'כוכבת הים' } });
  assert.equal(renamed.body.user.nickname, 'כוכבת הים');
  assert.equal((await call('PATCH', '/api/auth/me/nickname', { cookie, body: { nickname: 'dana0521234567' } })).status, 400);

  await call('POST', '/api/auth/register', { body: { ...student, email: 'maya@example.com', nickname: 'מאיה' } });
  assert.equal((await call('PATCH', '/api/auth/me/nickname', { cookie, body: { nickname: 'מאיה' } })).body.error, 'nickname_taken');

  assert.equal((await call('PATCH', '/api/auth/me/avatar', { cookie, body: { avatar: 'gaming' } })).body.user.avatar, 'gaming');
  assert.equal((await call('PATCH', '/api/auth/me/avatar', { cookie, body: { avatar: 'https://evil.example/x.png' } })).body.error, 'invalid_avatar');
  assert.equal((await call('PATCH', '/api/auth/me/avatar', { cookie, body: { avatar: null } })).body.user.avatar, null);

  const out = await call('POST', '/api/auth/logout', { cookie, body: {} });
  assert.equal(out.status, 204);
  assert.match(out.setCookie, /Expires=Thu, 01 Jan 1970/);
});

test('operator routes are protected by role', async t => {
  const { users, passwords, call, close } = await setup(); t.after(close);
  const s = await call('POST', '/api/auth/register', { body: student });
  assert.equal((await call('GET', '/api/operator/progress')).status, 401);
  assert.equal((await call('GET', '/api/operator/progress', { cookie: s.cookie })).status, 403);

  await users.createOperator({ email: 'op@example.com', nickname: 'מפעיל', ageBand: '14+', passwordHash: await passwords.hash('operator123') });
  const op = await call('POST', '/api/auth/login', { body: { email: 'op@example.com', password: 'operator123' } });
  assert.equal(op.body.user.role, 'operator');
  const progress = await call('GET', '/api/operator/progress', { cookie: op.cookie });
  assert.equal(progress.status, 200);
  assert.deepEqual(progress.body.users, [{ publicRef: 'U-AAAAAAA', chatsTotal: 3 }]);
});

test('writes must be JSON and forged cookies are rejected', async t => {
  const { call, close } = await setup(); t.after(close);
  assert.equal((await call('POST', '/api/auth/login', { body: 'email=a', type: 'application/x-www-form-urlencoded' })).status, 415);
  assert.equal((await call('POST', '/api/auth/login', { body: '{bad json' })).status, 400);
  const forged = createTokens('y'.repeat(32)).sign(crypto.randomUUID());
  assert.equal((await call('GET', '/api/auth/me', { cookie: 'spotit_session=' + forged })).status, 401);
});
