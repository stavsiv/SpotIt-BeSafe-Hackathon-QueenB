// /api/operator/analytics: metrics and reports, operator only.
const express = require('express');
const { requireRole } = require('../auth/middleware');
const { parseFilters } = require('./filters');
const { BREAKDOWNS } = require('./queries');

function createAnalyticsRouter({ service, authenticate }) {
  const router = express.Router();
  router.use(authenticate, requireRole('operator'));
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  const handle = fn => (req, res, next) => {
    const { filters, error } = parseFilters(req.query);
    if (error) return res.status(400).json({ error });
    Promise.resolve().then(() => fn(req, filters)).then(data => res.json(data), next);
  };

  router.get('/overview', handle((req, f) => service.overview(f)));
  router.get('/breakdown', (req, res, next) => {
    if (!Object.hasOwn(BREAKDOWNS, req.query.by)) return res.status(400).json({ error: 'invalid_breakdown' });
    return handle((rq, f) => service.breakdown(rq.query.by, f).then(rows => ({ by: rq.query.by, rows })))(req, res, next);
  });
  router.get('/flags', handle((req, f) => service.flags(f).then(rows => ({ rows }))));
  router.get('/users', handle((req, f) => service.users(f).then(rows => ({ rows }))));
  router.get('/report', handle((req, f) => service.report(f)));

  router.use((err, req, res, next) => (res.headersSent ? next(err) : res.status(500).json({ error: 'internal_error' })));
  return router;
}

module.exports = { createAnalyticsRouter };
