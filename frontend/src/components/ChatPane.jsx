import { useEffect, useRef, useState } from 'react';
import { IconMenu2, IconSend2, IconShieldHeart, IconMessageCircle, IconVolume, IconVolumeOff, IconInfoCircle } from '@tabler/icons-react';
import { he } from '../i18n/he';
import { topicOf } from '../lib/topics';
import Avatar from './Avatar';
import SummaryView from './SummaryView';
import { Wordmark } from './Logo';
import { agentAvatar } from '../lib/avatars';
import { useAuth } from '../context/AuthContext';

// Chat window. Message text lives only in React state and is never stored.
export default function ChatPane({ chat, typing, demo, busy, sound, onSend, onFinish, onNewChat, onRooms, onOpenMenu, onHelp, onPractice, onCoach }) {
  const { user } = useAuth();
  const [draft, setDraft] = useState('');
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const live = chat && !chat.ended;

  useEffect(() => {
    // When a summary arrives, scroll to its top; otherwise to the end of the chat.
    const summary = chat?.result?.full && document.querySelector('.summary');
    if (summary) summary.scrollIntoView({ block: 'start', behavior: 'smooth' });
    else endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [chat?.messages.length, typing, chat?.result]);
  useEffect(() => { if (live) inputRef.current?.focus(); }, [chat?.id, live]);

  function submit(text) {
    const t = text.trim();
    if (!t || !live || busy) return;
    onSend(t);
    setDraft('');
  }

  return (
    <section className="chat card" aria-label="צ'אט">
      <header className="chat-head">
        <button className="icon-btn only-mobile" onClick={onOpenMenu} aria-label={he.nav.menu}><IconMenu2 size={22} /></button>
        {chat ? (
          <>
            <Avatar name={chat.agent.name} avatar={agentAvatar(chat.agent.id, user.avatar)} online={!chat.ended} size={42} />
            <div className="chat-who">
              <div className="chat-name">{chat.agent.name}</div>
              <div className="chat-status">{chat.ended ? (chat.result?.full ? he.chat.ended : he.chat.stopped) : `${he.chat.online} · # ${topicOf(chat.room).name}`}</div>
            </div>
          </>
        ) : <div className="chat-who"><Wordmark size={22} /></div>}
        <button className="icon-btn soft only-mobile" onClick={sound.toggle} aria-label={sound.enabled ? he.nav.soundOn : he.nav.soundOff}>
          {sound.enabled ? <IconVolume size={20} /> : <IconVolumeOff size={20} />}
        </button>
        <button className="btn btn-danger-outline btn-sm help-pill" onClick={onHelp}><IconShieldHeart size={18} />{he.nav.help}</button>
      </header>

      {demo && <div className="demo-bar" role="note"><IconInfoCircle size={16} aria-hidden="true" />{he.chat.demo}</div>}

      {!chat ? (
        <div className="chat-empty">
          <div className="empty-icon" aria-hidden="true"><IconMessageCircle size={34} stroke={1.6} /></div>
          <h2>{he.chat.emptyTitle}</h2>
          <p>{he.chat.emptyText}</p>
          <p className="intro">{he.intro}</p>
          <button className="btn btn-primary only-mobile" onClick={onOpenMenu}>{he.nav.rooms}</button>
        </div>
      ) : (
        <>
          <div className="messages" aria-live="polite" aria-relevant="additions">
            <div className="day-chip">{he.chat.today}</div>
            {chat.messages.map(m => (
              <div key={m.id} className={`msg-row ${m.from}`}>
                {m.from === 'them' && m.type !== 'educational_card' && <Avatar name={chat.agent.name} avatar={agentAvatar(chat.agent.id, user.avatar)} size={28} />}
                <div className={`bubble ${m.type === 'educational_card' ? 'system' : m.from}`}>
                  {m.type === 'educational_card' && <div><strong>תרחיש לימודי מדומה</strong></div>}
                  <span className="sr-only">{m.from === 'me' ? 'את/ה: ' : `${chat.agent.name}: `}</span>{m.text}
                </div>
                {m.from === 'me' && <Avatar name={user.nickname} avatar={user.avatar} size={28} />}
              </div>
            ))}
            {typing && <div className="typing" role="status"><span className="dots" aria-hidden="true"><i /><i /><i /></span>{he.chat.typing(chat.agent.name)}</div>}
            {chat.result?.full && <SummaryView chat={chat} onNewChat={onNewChat} onRooms={onRooms} onPractice={onPractice} onCoach={onCoach} />}
            {chat.result && !chat.result.full && (
              <div className="result card" role="status">
                <h3>{chat.result.title}</h3>
                <p>{chat.result.text}</p>
                {chat.result.tips?.length > 0 && (
                  <>
                    <h4>{he.chat.tips}</h4>
                    <ul>{chat.result.tips.map(t => <li key={t.name_he}><b>{t.name_he}:</b> {t.tip_he}</li>)}</ul>
                  </>
                )}
                <button className="btn btn-primary btn-sm" onClick={onNewChat}>{he.chat.newChat}</button>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {live && (
            <footer className="composer">
              <div className="quick">
                {he.chat.quick.map(q => <button key={q} className="chip" onClick={() => submit(q)} disabled={busy}>{q}</button>)}
              </div>
              <form className="input-row" onSubmit={e => { e.preventDefault(); submit(draft); }}>
                <label htmlFor="msg" className="sr-only">{he.chat.placeholder}</label>
                <input id="msg" ref={inputRef} className="msg-input" value={draft} maxLength={2000} autoComplete="off"
                  placeholder={he.chat.placeholder} onChange={e => setDraft(e.target.value)} />
                <button className="send-btn" aria-label={he.chat.send} disabled={!draft.trim() || busy}><IconSend2 size={20} /></button>
              </form>
              <div className="actions">
                <button className="btn btn-primary btn-sm" onClick={() => onFinish('end')} disabled={busy}>{he.chat.end}</button>
                <button className="btn btn-danger btn-sm" onClick={() => onFinish('report')} disabled={busy}>{he.chat.report}</button>
                <button className="btn btn-danger-outline btn-sm" onClick={() => onFinish('inappropriate')} disabled={busy}>{he.chat.inappropriate}</button>
              </div>
            </footer>
          )}
        </>
      )}
    </section>
  );
}
