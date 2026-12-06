// Temporary demo catalog. Replace with PostgreSQL-backed repository after issues #3/#5.
const rooms = [
  { id: 'hobbies', name: 'תחביבים', agents: [
    { id: 'h1', name: 'נועה', bio: 'אוהבת ציור', role: 'positive' },
    { id: 'h2', name: 'דניאל', bio: 'אוהב מוזיקה', role: 'positive' },
    { id: 'h3', name: 'מאיה', bio: 'אוהבת צילום', role: 'positive' },
    { id: 'h4', name: 'אדם', bio: 'אוהב יצירה', role: 'imposter' },
  ] },
];

function publicAgent({ id, name, bio }) {
  return { id, name, bio };
}

function listRooms() {
  return rooms.map(({ id, name, agents }) => ({ id, name, agentCount: agents.length }));
}

function listRoomAgents(roomId) {
  const room = rooms.find(item => item.id === roomId);
  return room ? room.agents.map(publicAgent) : null;
}

// Internal use only. Never serialize this result into an API response.
function getInternalAgent(roomId, agentId) {
  const room = rooms.find(item => item.id === roomId);
  const agent = room?.agents.find(item => item.id === agentId);
  return agent ? { ...agent } : null;
}

module.exports = { listRooms, listRoomAgents, getInternalAgent };
