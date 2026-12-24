const { COOKIE_NAME } = require('./tokens');

const uuid = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

function createAuthMiddleware({ users, tokens }) {
  // Identifies the user by the session cookie only, never by the request body.
  function authenticate(req, res, next) {
    const id = tokens.verify(req.cookies?.[COOKIE_NAME] ?? '');
    if (!uuid(id)) return res.status(401).json({ error: 'unauthorized' });
    users.findById(id).then(user => {
      if (!user) { res.clearCookie(COOKIE_NAME, { path: '/' }); return res.status(401).json({ error: 'unauthorized' }); }
      req.user = { id: user.id, role: user.role, consentStatus: user.consent_status };
      next();
    }, next);
  }
  return { authenticate };
}

function requireRole(role) {
  return (req, res, next) => req.user?.role === role ? next() : res.status(403).json({ error: 'forbidden' });
}

// CSRF protection: writes must be JSON. A form on another site cannot send JSON without
// a CORS preflight, and with the sameSite=lax cookie this blocks cross-site writes.
function requireJsonForWrites(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || req.is('application/json')) return next();
  return res.status(415).json({ error: 'json_required' });
}

module.exports = { createAuthMiddleware, requireRole, requireJsonForWrites };
