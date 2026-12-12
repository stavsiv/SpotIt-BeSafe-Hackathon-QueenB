const { COOKIE_NAME } = require('./tokens');

const uuid = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

function createAuthMiddleware({ users, tokens }) {
  // מזהה את המשתמשת לפי עוגיית ההתחברות בלבד, אף פעם לא לפי גוף הבקשה.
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

// הגנת CSRF: בקשות שמשנות נתונים חייבות להיות JSON. טופס מאתר זר לא יכול לשלוח JSON בלי
// אישור CORS, ועם העוגייה sameSite=lax זה חוסם שליחה מאתרים אחרים.
function requireJsonForWrites(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || req.is('application/json')) return next();
  return res.status(415).json({ error: 'json_required' });
}

module.exports = { createAuthMiddleware, requireRole, requireJsonForWrites };
