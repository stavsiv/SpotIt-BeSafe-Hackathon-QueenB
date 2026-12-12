const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'spotit_session';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function createTokens(secret) {
  if (typeof secret !== 'string' || secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
  return {
    sign: userId => jwt.sign({}, secret, { subject: userId, expiresIn: '7d', algorithm: 'HS256' }),
    verify: token => {
      try { return jwt.verify(token, secret, { algorithms: ['HS256'] }).sub ?? null; } catch { return null; }
    }
  };
}

function cookieOptions(env = process.env) {
  return { httpOnly: true, sameSite: 'lax', secure: env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE_MS };
}

module.exports = { createTokens, cookieOptions, COOKIE_NAME };
