// /api/operator: נתונים למפעיל בלבד. רק לפי public_ref, בלי שמות או אימיילים.
const express = require('express');
const { requireRole } = require('../auth/middleware');

function createOperatorRouter({ pool, authenticate }) {
  const router = express.Router();
  router.use(authenticate, requireRole('operator'));
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  router.get('/progress', (req, res, next) => {
    pool.query(`SELECT public_ref AS "publicRef", age_band AS "ageBand", chats_total AS "chatsTotal",
        avg_red_flags AS "avgRedFlags", avg_reaction_turn AS "avgReactionTurn",
        self_share_rate AS "selfShareRate", last_chat_at AS "lastChatAt"
      FROM v_user_progress ORDER BY public_ref`)
      .then(({ rows }) => res.json({ users: rows }), next);
  });
  router.use((err, req, res, next) => res.headersSent ? next(err) : res.status(500).json({ error: 'internal_error' }));
  return router;
}

module.exports = { createOperatorRouter };
