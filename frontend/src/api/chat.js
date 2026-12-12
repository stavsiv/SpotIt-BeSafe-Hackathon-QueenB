import { api, ApiError } from './client';
import { demoChat } from './demoChat';

// הצ'אט האמיתי, לפי backend/chat_engine/API.md.
const liveChat = {
  listRooms: () => api('/rooms'),
  listRoomAgents: roomId => api(`/rooms/${encodeURIComponent(roomId)}/agents`),
  startConversation: (roomId, agentId) => api('/conversations', { method: 'POST', body: { roomId, agentId } }),
  sendMessage: (id, message) => api(`/conversations/${id}/messages`, { method: 'POST', body: { message } }),
  end: id => api(`/conversations/${id}/end`, { method: 'POST' }),
  report: id => api(`/conversations/${id}/report`, { method: 'POST' })
};

// בודק פעם אחת אם הצ'אט בשרת זמין. אם השרת מחזיר 503, עוברים למצב הדגמה.
export async function connectChat() {
  try {
    const rooms = await liveChat.listRooms();
    return { chat: liveChat, demo: false, rooms };
  } catch (e) {
    if (e instanceof ApiError && e.status === 503) return { chat: demoChat, demo: true, rooms: await demoChat.listRooms() };
    throw e;
  }
}
