// /api/auth: register, login, logout, current user and nickname change.
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { validateRegistration, email: cleanEmail, nickname: cleanNickname, avatar: cleanAvatar } = require('./validation');
const { toPublic } = require('./users');
const { COOKIE_NAME, cookieOptions } = require('./tokens');

function createAuthRouter({ users, tokens, passwords, authenticate, env = process.env, limit = 10 }) {
  const router = express.Router();
  const wrap = fn => (req, res, next) => Promise.resolve().then(() => fn(req, res)).catch(next);
  const login = (res, user) => res.cookie(COOKIE_NAME, tokens.sign(user.id), cookieOptions(env));
  const attempts = rateLimit({ windowMs: 15 * 60 * 1000, limit, standardHeaders: true, legacyHeaders: false,
    message: { error: 'too_many_attempts' } });

  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  router.use(express.json({ limit: '16kb', strict: true }));

  router.post('/register', attempts, wrap(async (req, res) => {
    const { value, error } = validateRegistration(req.body);
    if (error) return res.status(400).json({ error });
    const result = await users.createStudent({ ...value, passwordHash: await passwords.hash(value.password) });
    if (result.error) return res.status(409).json({ error: result.error });
    login(res, result.user);
    return res.status(201).json({ user: toPublic(result.user) });
  }));

  router.post('/login', attempts, wrap(async (req, res) => {
    const email = cleanEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const user = email ? await users.findByEmail(email) : null;
    const ok = await passwords.verify(password, user?.password_hash);
    if (!user || !ok) return res.status(401).json({ error: 'invalid_credentials' });
    await users.touchLastLogin(user.id);
    login(res, user);
    return res.json({ user: toPublic(user) });
  }));

  router.post('/logout', (req, res) => {
    res.clearCookie(COOKIE_NAME, { path: '/' });
    res.status(204).end();
  });

  router.get('/me', authenticate, wrap(async (req, res) => {
    const user = await users.findById(req.user.id);
    return user ? res.json({ user: toPublic(user) }) : res.status(401).json({ error: 'unauthorized' });
  }));

  router.patch('/me/nickname', authenticate, wrap(async (req, res) => {
    const nickname = cleanNickname(req.body?.nickname);
    if (!nickname) return res.status(400).json({ error: 'invalid_nickname' });
    const result = await users.updateNickname(req.user.id, nickname);
    if (result.error) return res.status(result.error === 'nickname_taken' ? 409 : 404).json({ error: result.error });
    return res.json({ user: toPublic(result.user) });
  }));

  router.patch('/me/avatar', authenticate, wrap(async (req, res) => {
    const avatar = cleanAvatar(req.body?.avatar);
    if (!avatar) return res.status(400).json({ error: 'invalid_avatar' });
    const result = await users.updateAvatar(req.user.id, avatar.value);
    if (result.error) return res.status(404).json({ error: result.error });
    return res.json({ user: toPublic(result.user) });
  }));

  router.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.type === 'entity.too.large' ? 413 : err.type === 'entity.parse.failed' ? 400 : 500;
    return res.status(status).json({ error: status === 500 ? 'internal_error' : 'invalid_input' });
  });
  return router;
}

module.exports = { createAuthRouter };
