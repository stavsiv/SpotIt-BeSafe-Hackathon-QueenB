import { IconFlag, IconFlagFilled, IconSparkles, IconMasksTheater, IconBulb, IconArrowRight, IconMessagePlus } from '@tabler/icons-react';
import Avatar from './Avatar';
import CoachCard from './CoachCard';
import { he } from '../i18n/he';
import { agentAvatar } from '../lib/avatars';
import { tacticOf } from '../lib/tactics';
import { useAuth } from '../context/AuthContext';

const GOOD = ['B1', 'C'];

// End-of-chat summary. Flags and character type come from the server; quotes come only from browser memory.
export default function SummaryView({ chat, onNewChat, onRooms, onPractice, onCoach }) {
  const { user } = useAuth();
  const s = chat.result;
  const timeline = s.timeline ?? [];
  const quote = item => chat.messages.find(m => m.turn === item.turn && m.from === (item.sender === 'user' ? 'me' : 'them'))?.text;
  const tips = [...new Map(
    [...timeline.map(t => ({ name: t.nameHe, tip: t.tipHe })), ...(s.tips ?? []).map(t => ({ name: t.name_he, tip: t.tip_he }))]
      .filter(v => v.tip?.trim())
      .map(v => [v.tip.trim(), v])
  ).values()];
  const s2 = he.summary;

  return (
    <div className="summary" aria-live="polite">
      <section className={`sum-card sum-result ${GOOD.includes(s.code) ? 'good' : 'neutral'}`}>
        <IconSparkles size={26} stroke={1.7} aria-hidden="true" />
        <div>
          <h2>{s.title}</h2>
          {s.text && <p>{s.text}</p>}
          {Number.isInteger(s.missedFlags) && <p>סימני אזהרה שלא זוהו: {s.missedFlags}</p>}
          {s.reactionTurns != null && <p className="hint">{s2.reaction(s.reactionTurns)}</p>}
        </div>
      </section>

      {s.agent && (
        <section className="sum-card sum-reveal" aria-labelledby="reveal-title">
          <Avatar name={chat.agent.name} avatar={agentAvatar(chat.agent.id, user.avatar)} size={52} />
          <div>
            <h3 id="reveal-title"><IconMasksTheater size={18} aria-hidden="true" /> {s2.revealTitle(chat.agent.name)}</h3>
            {s.agent.role === 'harmful' ? (
              <p><span className="tag tag-red">{s2.harmful}</span> {s2.usedTactic} <b>{tacticOf(s.agent.tactic).name}</b>. {tacticOf(s.agent.tactic).text}</p>
            ) : (
              <p><span className="tag tag-green">{s2.positive}</span> {s2.positiveText}</p>
            )}
          </div>
        </section>
      )}

      <CoachCard conversationId={chat.id} onPractice={onPractice} onLoaded={onCoach} />

      {s.timeline && (
        <section className="sum-card" aria-labelledby="tl-title">
          <h3 id="tl-title"><IconFlag size={18} aria-hidden="true" /> {s2.timelineTitle}</h3>
          {timeline.length === 0 ? <p className="hint">{s2.noFlags}</p> : (
            <ol className="timeline">
              {timeline.map((t, i) => (
                <li key={i} className={`tl-item ${t.kind}`}>
                  <span className="tl-dot" aria-hidden="true"><IconFlagFilled size={14} /></span>
                  <div className="tl-body">
                    <div className="tl-meta">
                      <span className={`tag ${t.kind === 'red' ? 'tag-red' : t.kind === 'green' ? 'tag-green' : 'tag-safety'}`}>{t.nameHe}</span>
                      <span className="hint">{s2.turn(t.turn)} · {t.sender === 'user' ? s2.byYou : s2.byAgent}</span>
                    </div>
                    {quote(t) && <blockquote className={`tl-quote ${t.sender === 'user' ? 'me' : 'them'}`}>{quote(t)}</blockquote>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {tips.length > 0 && (
        <section className="sum-card" aria-labelledby="tips-title">
          <h3 id="tips-title"><IconBulb size={18} aria-hidden="true" /> {s2.tipsTitle}</h3>
          <ul className="sum-tips">{tips.map(t => <li key={t.tip.trim()}><b>{t.name}:</b> {t.tip}</li>)}</ul>
        </section>
      )}

      <p className="hint sum-privacy">{s2.privacy}</p>
      <div className="sum-actions">
        <button className="btn btn-primary" onClick={onNewChat}><IconMessagePlus size={18} />{he.chat.newChat}</button>
        <button className="btn btn-ghost" onClick={onRooms}><IconArrowRight size={18} />{he.rooms.back}</button>
      </div>
    </div>
  );
}
