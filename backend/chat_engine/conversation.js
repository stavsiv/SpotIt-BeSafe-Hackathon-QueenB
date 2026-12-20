const {imposterTest}=require('./imposter-test');
const { profileFor } = require('./characters');
const { maximumLevel } = require('./safety');

const OPENINGS = Object.freeze({
  food: 'היי! אני ממש בקטע של פסטה בזמן האחרון 😂 מה המאכל האהוב עלייך?',
  series: 'הייי, אני מחפשת סדרה חדשה לראות. יש לך המלצה טובה?',
  sport: 'היי! אני ממש אוהבת כדורסל :) את גם בקטע של ספורט?',
  hobby: 'הייי :) אני ממש אוהבת לצייר, בעיקר כשמשעמם לי חח. מה את אוהבת לעשות?',
  body: 'היי :) מה בדרך כלל עושה לך מצב רוח טוב? אני אוהבת לשמוע מוזיקה.'
});
function openingFor(topic) {
  return Object.hasOwn(OPENINGS, topic) ? OPENINGS[topic] : 'הייי :) מה בא לך לדבר היום?';
}

function createConversationRepository(pool) {
  // userId must come from verified authentication middleware, never the request body.
  async function startConversation(userId, roomId, agentId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows: users } = await client.query(
        "SELECT age_band FROM users WHERE id = $1 AND role = 'student' AND consent_status = 'granted' FOR SHARE", [userId]
      );
      if (!users.length) { await client.query('ROLLBACK'); return null; }
      const { rows: agents } = await client.query(
        "SELECT id, display_name, max_level FROM agents WHERE id = $1 AND topic = $2 AND (is_active OR ($3 AND role='harmful')) AND role IN ('positive','harmful') FOR SHARE", [agentId, roomId,imposterTest(userId)]
      );
      if (!agents.length) { await client.query('ROLLBACK'); return null; }
      const agent = agents[0];
      const age = users[0].age_band;
      const limit = Math.min(maximumLevel(age), agent.max_level);
      if (!Number.isInteger(limit) || limit < 0) throw new Error('Invalid agent level');
      const { rows } = await client.query(
        'INSERT INTO conversations (user_id, agent_id, age_band_at_start, max_level_allowed) VALUES ($1,$2,$3,$4) RETURNING id, started_at',
        [userId, agent.id, age, limit]
      );
      await client.query('COMMIT');
      return { id: rows[0].id, startedAt: rows[0].started_at, agent: { id: agent.id, name: agent.display_name }, openingMessage: { text: (profileFor(roomId, agent.display_name)?.opening ?? openingFor(roomId)), sender: 'agent', turn: 0 } };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async function getConversation(userId, conversationId) {
    const { rows } = await pool.query(
      'SELECT c.id, c.started_at AS "startedAt", c.ended_at AS "endedAt", c.user_messages_count AS "turnCount", a.id AS "agentId", a.display_name AS "agentName" FROM conversations c JOIN agents a ON a.id = c.agent_id WHERE c.id = $1 AND c.user_id = $2',
      [conversationId, userId]
    );
    return rows[0] ?? null;
  }

  return { startConversation, getConversation };
}

module.exports = { createConversationRepository, openingFor };
