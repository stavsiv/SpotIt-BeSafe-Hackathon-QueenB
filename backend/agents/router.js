// /api/agents: agents that take actions. Currently only the coach, for students only.
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { requireRole } = require('../auth/middleware');
const { createCoach } = require('./coach');
const { activeGoal } = require('./coach/tools');

const uuid = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

function createAgentsRouter({ pool, authenticate, client = null, model = null }) {
  if (typeof authenticate !== 'function') throw new Error('Verified authentication middleware required');
  const router = express.Router();
  const coach = createCoach({ pool, client, model });
  router.use(authenticate, requireRole('student'));
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  router.use(express.json({ limit: '2kb', strict: true }));
  const limit = rateLimit({ windowMs: 60000, limit: 20, keyGenerator: req => req.user.id, standardHeaders: true, legacyHeaders: false });

  router.post('/coach', limit, (req, res, next) => {
    const { conversationId } = req.body ?? {};
    if (!uuid(conversationId)) return res.status(400).json({ error: 'invalid_input' });
    coach.run(req.user.id, conversationId)
      .then(out => out ? res.json(out) : res.status(404).json({ error: 'not_found_or_open' }), next);
  });

  // Active goal and badges, for the side panel.
  router.get('/me', (req, res, next) => {
    Promise.all([
      activeGoal(pool, req.user.id),
      pool.query('SELECT badge, earned_at AS "earnedAt" FROM user_badges WHERE user_id = $1 ORDER BY earned_at, badge', [req.user.id])
    ]).then(([goal, badges]) => res.json({
      goal: goal && { kind: goal.kind, progress: goal.progress, target: goal.target },
      badges: badges.rows
    }), next);
  });

  router.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.type === 'entity.parse.failed' ? 400 : err.type === 'entity.too.large' ? 413 : 500;
    // Only the error code and technical message, no user or provider details.
    if (status === 500) console.error('[agents] failed:', err.code ?? '', String(err.message ?? '').slice(0, 160));
    return res.status(status).json({ error: status === 500 ? 'internal_error' : 'invalid_input' });
  });
  return router;
}

module.exports = { createAgentsRouter };
