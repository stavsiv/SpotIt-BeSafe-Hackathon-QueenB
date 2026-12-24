import { IconPencil, IconArrowRight, IconArrowsShuffle, IconFlag, IconAward } from '@tabler/icons-react';
import { he } from '../i18n/he';
import { useAuth } from '../context/AuthContext';
import { ORDER, topicOf, toneStyle } from '../lib/topics';
import Avatar from './Avatar';
import { agentAvatar } from '../lib/avatars';
import Spinner from './Spinner';
import { tacticOf } from '../lib/tactics';

// Side panel: greeting, nickname, topic rooms, and after choosing one, the users in the room.
export default function SidePanel({ rooms, room, agents, loadingAgents, activeAgentId, onRoom, onBack, onAgent, onRandom, onProfile, operator = false, agentInfo = {}, coach = null }) {
  const { user } = useAuth();
  const sorted = [...rooms].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  return (
    <div className="side">
      <section className="card side-hello">
        <div className="hello-row">
          <button className="me-avatar" onClick={onProfile} aria-label={he.profile.edit}><Avatar name={user.nickname} avatar={user.avatar} size={44} /></button>
          <h1 className="hello"><span>שלום,</span><span>{user.nickname}</span></h1>
          <button className="nick-edit" onClick={onProfile} aria-label={he.profile.edit} title={he.profile.edit}><IconPencil size={16} /></button>
        </div>
        <p className="tagline">{he.tagline}</p>
        {!operator && coach?.goal && (
          <div className="my-goal">
            <div className="my-goal-row"><IconFlag size={15} aria-hidden="true" /><span>{he.coach.myGoal}: {he.coach.goals[coach.goal.kind]}</span></div>
            <div className="my-goal-row hint">
              <span>{he.coach.progress(coach.goal.progress, coach.goal.target)}</span>
              {coach.badges?.length > 0 && <span className="my-badges" title={coach.badges.map(b => he.coach.badges[b.badge]).join(', ')}><IconAward size={15} aria-hidden="true" />{he.coach.badgesCount(coach.badges.length)}</span>}
            </div>
          </div>
        )}
      </section>

      {!room ? (
        <section aria-labelledby="rooms-title">
          <h2 id="rooms-title" className="side-title">{he.rooms.choose}</h2>
          <div className="topic-grid">
            {sorted.map(r => {
              const t = topicOf(r.id);
              return (
                <button key={r.id} className="topic-tile" style={toneStyle(t.tone)} onClick={() => onRoom(r.id)}>
                  <t.Icon size={24} stroke={1.7} aria-hidden="true" />
                  <span className="topic-name">{t.name}</span>
                  <span className="topic-desc">{t.desc}</span>
                  <span className="topic-count">{he.rooms.online(r.agentCount)}</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="card people" aria-labelledby="people-title">
          <div className="people-head">
            <button className="icon-btn" onClick={onBack} aria-label={he.rooms.back}><IconArrowRight size={20} /></button>
            <h2 id="people-title" className="people-title"># {topicOf(room).name}</h2>
          </div>
          <p className="hint" style={{ padding: '0 var(--sp-2) var(--sp-2)' }}>{he.rooms.people}</p>
          {loadingAgents ? <Spinner size={40} label={he.rooms.loading} /> : (
            <ul className="people-list">
              {agents.map(a => (
                <li key={a.id}>
                  <button className={`person ${a.id === activeAgentId ? 'is-active' : ''}`} onClick={() => onAgent(a)} aria-current={a.id === activeAgentId}>
                    <Avatar name={a.name} avatar={agentAvatar(a.id, user.avatar)} online />
                    <span className="person-name">{a.name}</span>
                    {operator && agentInfo[a.id] && (
                      <span className={`tag ${agentInfo[a.id].role === 'harmful' ? 'tag-red' : 'tag-green'} person-tag`}>
                        {agentInfo[a.id].role === 'harmful' ? `פוגעני · ${tacticOf(agentInfo[a.id].tactic).name}` : 'חיובי'}
                      </span>
                    )}
                    <span className="sr-only">{he.chat.online}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {operator
            ? <p className="hint op-note">{he.operatorView.banner}</p>
            : <button className="btn btn-primary random-btn" onClick={onRandom} disabled={!agents.length}>
                <IconArrowsShuffle size={18} />{he.rooms.random}
              </button>}
        </section>
      )}
    </div>
  );
}
