import { useCallback, useEffect, useRef, useState } from 'react';
import Rail from '../components/Rail';
import SidePanel from '../components/SidePanel';
import ChatPane from '../components/ChatPane';
import HelpDialog from '../components/HelpDialog';
import ProfileDialog from '../components/ProfileDialog';
import Spinner from '../components/Spinner';
import OperatorAgentCard from '../components/OperatorAgentCard';
import { analyticsApi } from '../api/analytics';
import { agentsApi } from '../api/agents';
import { connectChat } from '../api/chat';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../hooks/useSound';
import { he, errorText } from '../i18n/he';

let seq = 0;
const msg = (from, text, turn, type) => ({ id: ++seq, from, text, turn, type });

export default function HomePage() {
  const { user, handleAuthError, welcome, consumeWelcome } = useAuth();
  const isOperator = user?.role === 'operator';
  const [agentInfo, setAgentInfo] = useState({}); // operator: role and tactic per character
  const [preview, setPreview] = useState(null);   // operator: the character selected for preview
  const [coach, setCoach] = useState(null);       // student: active goal and badges from the coach
  const sound = useSound();
  const [api, setApi] = useState(null);          // { chat, demo }
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState(null);
  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [chat, setChat] = useState(null);         // { id, room, agent, messages, ended, result }
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [drawer, setDrawer] = useState(true);     // phone: drawer stays open until a chat is chosen
  const [help, setHelp] = useState(false);
  const [nick, setNick] = useState(welcome ? 'welcome' : null);
  const chatRef = useRef(chat);
  chatRef.current = chat;

  const fail = useCallback(e => { handleAuthError(e); setError(e.code); }, [handleAuthError]);

  useEffect(() => {
    consumeWelcome();
    connectChat().then(r => { setApi({ chat: r.chat, demo: r.demo }); setRooms(r.rooms); }).catch(fail);
    if (isOperator) analyticsApi.agents().then(list => setAgentInfo(Object.fromEntries(list.map(a => [a.id, a])))).catch(() => {});
    else loadCoach();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Goal and badges for the side panel. If the server isn't updated yet, nothing is shown.
  function loadCoach() { agentsApi.me().then(setCoach).catch(() => setCoach(null)); }

  async function openRoom(id) {
    setRoom(id); setPreview(null); setAgents([]); setLoadingAgents(true); setError(null);
    try { setAgents(await api.chat.listRoomAgents(id)); } catch (e) { fail(e); } finally { setLoadingAgents(false); }
  }

  // An open, unfinished chat is closed before starting a new one. Its text is discarded.
  async function closeOpenChat() {
    const c = chatRef.current;
    if (c && !c.ended) { try { await api.chat.end(c.id); } catch { /* already closed */ } }
  }

  async function startChat(agent, roomId = room) {
    // Operators don't run chats: show the character details instead.
    if (isOperator) { setPreview(agent); setDrawer(false); return; }
    if (busy) return;
    setBusy(true); setError(null);
    try {
      await closeOpenChat();
      const conv = await api.chat.startConversation(roomId, agent.id);
      if (!conv) throw Object.assign(new Error(), { code: 'not_found_or_closed' });
      setChat({ id: conv.id, room: roomId, agent: conv.agent, messages: [msg('them', conv.openingMessage.text, conv.openingMessage.turn ?? 0)], ended: false, result: null });
      setDrawer(false);
      sound.play();
    } catch (e) { fail(e); } finally { setBusy(false); }
  }

  async function send(text) {
    const c = chatRef.current;
    const pending = msg('me', text, null);
    setChat({ ...c, messages: [...c.messages, pending] });
    setBusy(true); setTyping(true); setError(null);
    try {
      const [res] = await Promise.all([api.chat.sendMessage(c.id, text), new Promise(r => setTimeout(r, 600))]);
      if (!res) { setChat(cur => ({ ...cur, ended: true })); setError('not_found_or_closed'); return; }
      setChat(cur => ({
        ...cur,
        messages: [
          ...cur.messages.map(m => (m.id === pending.id ? { ...m, turn: res.turn } : m)),
          ...(res.text ? [msg(res.ended ? 'system' : 'them', res.text, res.turn, res.type)] : [])
        ],
        ended: res.ended || cur.ended,
        result: res.ended ? (res.summary ? { ...res.summary, full: true } : { title: he.chat.stopped, text: '' }) : cur.result
      }));
      if (res.text) sound.play();
      if (res.ended && ['distress', 'safety_flag'].includes(res.reason)) setHelp(true);
    } catch (e) { fail(e); } finally { setTyping(false); setBusy(false); }
  }

  async function finish(kind) {
    const c = chatRef.current;
    setBusy(true); setError(null);
    try {
      const summary = kind === 'end' ? await api.chat.end(c.id) : await api.chat.report(c.id);
      const result = summary ?? { title: he.chat.stopped, text: '' };
      setChat({ ...c, ended: true, result: { ...result, title: result.title || he.chat.reportedTitle, full: true } });
    } catch (e) { fail(e); } finally { setBusy(false); }
  }

  const newChat = () => { setChat(null); setDrawer(true); };

  // "Practice now" from the coach: open the recommended room and start a chat with the character.
  async function practice(next) {
    await openRoom(next.room);
    await startChat(next.agent, next.room);
  }

  return (
    <div className="home" data-drawer={drawer ? 'open' : 'closed'}>
      <div className="nav-area">
        <Rail sound={sound} onRooms={() => { setRoom(null); setPreview(null); setDrawer(true); }} onProfile={() => setNick('edit')} onHelp={() => setHelp(true)} />
        {api ? (
          <SidePanel rooms={rooms} room={room} agents={agents} loadingAgents={loadingAgents} activeAgentId={isOperator ? preview?.id : chat?.agent.id}
            operator={isOperator} agentInfo={agentInfo} coach={coach}
            onRoom={openRoom} onBack={() => { setRoom(null); setPreview(null); }} onAgent={startChat}
            onRandom={() => agents.length && startChat(agents[Math.floor(Math.random() * agents.length)])}
            onProfile={() => setNick('edit')} />
        ) : <div className="side">{error ? <p className="hint" role="status">{errorText(error)}</p> : <Spinner label={he.rooms.loading} />}</div>}
      </div>
      <button className="scrim" aria-label={he.nav.close} onClick={() => setDrawer(false)} tabIndex={drawer ? 0 : -1} />
      <main className="chat-area">
        {error && api && <div className="alert alert-error toast" role="alert">{errorText(error)}</div>}
        {isOperator ? <OperatorAgentCard agent={preview} info={preview && agentInfo[preview.id]} /> : <ChatPane chat={chat} typing={typing} demo={api?.demo} busy={busy} sound={sound}
          onSend={send} onFinish={finish} onNewChat={newChat} onRooms={() => { setChat(null); setRoom(room); setDrawer(true); }} onOpenMenu={() => setDrawer(true)} onHelp={() => setHelp(true)}
          onPractice={practice} onCoach={loadCoach} />}
      </main>
      <HelpDialog open={help} onClose={() => setHelp(false)} />
      {nick && <ProfileDialog open mode={nick} onClose={() => setNick(null)} />}
    </div>
  );
}
