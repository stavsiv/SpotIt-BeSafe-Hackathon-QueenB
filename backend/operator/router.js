// /api/operator: operator-only data. By public_ref only, no names or emails.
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
  // All characters with role and tactic: operator only. Students see this only in the chat summary.
  router.get('/agents', (req, res, next) => {
    pool.query(`SELECT id, display_name AS name, topic, role, tactic, max_level AS "maxLevel", is_active AS "isActive"
      FROM agents WHERE role IN ('positive', 'harmful') ORDER BY topic, role DESC, display_name`)
      .then(({ rows }) => res.json({ agents: rows }), next);
  });
  router.use((err, req, res, next) => res.headersSent ? next(err) : res.status(500).json({ error: 'internal_error' }));
  return router;
}

module.exports = { createOperatorRouter };
