import { api } from './client';

// The real chat API, see backend/chat_engine/API.md.
const liveChat = {
  listRooms: () => api('/rooms'),
  listRoomAgents: roomId => api(`/rooms/${encodeURIComponent(roomId)}/agents`),
  startConversation: (roomId, agentId) => api('/conversations', { method: 'POST', body: { roomId, agentId } }),
  sendMessage: (id, message) => api(`/conversations/${id}/messages`, { method: 'POST', body: { message } }),
  end: id => api(`/conversations/${id}/end`, { method: 'POST' }),
  report: id => api(`/conversations/${id}/report`, { method: 'POST' })
};

// Live API only: never substitute simulated conversations for server errors.
export async function connectChat() {
  const rooms = await liveChat.listRooms();
  return { chat: liveChat, demo: false, rooms };
}
