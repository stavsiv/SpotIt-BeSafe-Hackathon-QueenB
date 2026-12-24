import { Link } from 'react-router-dom';
import { IconEye, IconLayoutDashboard } from '@tabler/icons-react';
import Avatar from './Avatar';
import { he } from '../i18n/he';
import { agentAvatar } from '../lib/avatars';
import { TACTICS } from '../lib/tactics';
import { topicOf } from '../lib/topics';

const t = he.operatorView;

// In operator mode, clicking a character shows its details instead of opening a chat.
export default function OperatorAgentCard({ agent, info }) {
  if (!agent) {
    return (
      <section className="chat card op-preview" aria-label={t.emptyTitle}>
        <div className="chat-empty">
          <div className="empty-icon" aria-hidden="true"><IconEye size={34} stroke={1.6} /></div>
          <h2>{t.emptyTitle}</h2>
          <p>{t.emptyText}</p>
          <Link className="btn btn-primary" to="/operator"><IconLayoutDashboard size={18} />{t.toDashboard}</Link>
        </div>
      </section>
    );
  }
  const harmful = info?.role === 'harmful';
  const tactic = harmful ? TACTICS[info.tactic] : null;
  return (
    <section className="chat card op-preview" aria-label={agent.name}>
      <div className="op-agent-head">
        <Avatar name={agent.name} avatar={agentAvatar(agent.id)} size={64} />
        <div>
          <h2>{agent.name}</h2>
          {info && <span className={`tag ${harmful ? 'tag-red' : 'tag-green'}`}>{harmful ? t.harmful : t.positive}</span>}
          {!info && <span className="tag tag-lil">{t.unknown}</span>}
        </div>
      </div>
      {info && (
        <dl className="op-agent-facts">
          <div><dt>{t.topic}</dt><dd>{topicOf(info.topic).name}</dd></div>
          <div><dt>{t.tactic}</dt><dd>{harmful ? <><b>{tactic?.name || info.tactic}</b>. {tactic?.text}</> : t.positiveText}</dd></div>
          <div><dt>{t.maxLevel}</dt><dd>{info.maxLevel}</dd></div>
          <div><dt>{t.active}</dt><dd>{info.isActive ? t.active : t.inactive}</dd></div>
        </dl>
      )}
      <p className="alert alert-info">{t.cannotChat}</p>
    </section>
  );
}
