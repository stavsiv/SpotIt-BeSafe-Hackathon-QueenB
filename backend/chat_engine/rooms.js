const {imposterTest}=require('./imposter-test');
// The pool is injected by the server (node-postgres Pool).
// Schema: agents(id, display_name, topic, role, tactic, persona_prompt, max_level, is_active).
function createRoomRepository(pool) {
  if (!pool || typeof pool.query !== 'function') throw new TypeError('Database pool required');

  async function listRooms(userId) {
    const { rows } = await pool.query(
      "SELECT topic AS id, count(*)::int AS \"agentCount\" FROM agents WHERE (is_active OR ($1 AND role='harmful')) AND role IN ('positive','harmful') GROUP BY topic ORDER BY topic", [imposterTest(userId)]
    );
    return rows;
  }

  async function listRoomAgents(roomId,userId) {
    const { rows } = await pool.query(
      "SELECT id, display_name AS name FROM agents WHERE topic = $1 AND (is_active OR ($2 AND role='harmful')) AND role IN ('positive','harmful') ORDER BY display_name", [roomId,imposterTest(userId)]
    );
    return rows;
  }

  // Server only: never return this object directly to clients.
  async function getInternalAgent(roomId, agentId) {
    const { rows } = await pool.query(
      "SELECT id, display_name AS name, topic, role, tactic, persona_prompt, max_level FROM agents WHERE topic = $1 AND id = $2 AND is_active AND role IN ('positive','harmful')", [roomId, agentId]
    );
    return rows[0] ?? null;
  }

  return { listRooms, listRoomAgents, getInternalAgent };
}

module.exports = { createRoomRepository };
