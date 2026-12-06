// The pool is injected by the server (node-postgres Pool).
// Schema: agents(id, display_name, topic, role, tactic, persona_prompt, max_level, is_active).
function createRoomRepository(pool) {
  if (!pool || typeof pool.query !== 'function') throw new TypeError('Database pool required');

  async function listRooms() {
    const { rows } = await pool.query(
      "SELECT topic AS id, count(*)::int AS \"agentCount\" FROM agents WHERE is_active AND role IN ('positive','harmful') GROUP BY topic ORDER BY topic"
    );
    return rows;
  }

  async function listRoomAgents(roomId) {
    const { rows } = await pool.query(
      "SELECT id, display_name AS name FROM agents WHERE topic = $1 AND is_active AND role IN ('positive','harmful') ORDER BY display_name", [roomId]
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
