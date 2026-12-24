import { useEffect, useState } from 'react';
import { IconTargetArrow, IconAward, IconFlag, IconPlayerPlay, IconCircleCheck } from '@tabler/icons-react';
import Spinner from './Spinner';
import { agentsApi } from '../api/agents';
import { he } from '../i18n/he';
import { topicOf } from '../lib/topics';

// "Your coach" card on the summary screen. The coach runs on the server once per chat.
// On error, or after a distress stop, the card is simply not shown.
export default function CoachCard({ conversationId, onPractice, onLoaded }) {
  const [state, setState] = useState({ status: 'loading' });
  const c = he.coach;

  useEffect(() => {
    let live = true;
    agentsApi.coach(conversationId)
      .then(out => { if (!live) return; setState(out?.skipped ? { status: 'hidden' } : { status: 'ok', out }); if (!out?.skipped) onLoaded?.(out); })
      .catch(() => live && setState({ status: 'hidden' }));
    return () => { live = false; };
  }, [conversationId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (state.status === 'hidden') return null;
  if (state.status === 'loading') return <section className="sum-card coach-card"><Spinner size={36} label={c.loading} /></section>;

  const { message, completedGoal, badges = [], goal, next } = state.out;
  return (
    <section className="sum-card coach-card" aria-labelledby="coach-title">
      <div className="coach-head">
        <h3 id="coach-title"><IconTargetArrow size={18} aria-hidden="true" /> {c.title}</h3>
        {badges.map(b => (
          <span key={b} className="tag tag-green coach-badge"><IconAward size={14} aria-hidden="true" /> {c.newBadge}: {c.badges[b]}</span>
        ))}
      </div>
      <p className="coach-msg">{message}</p>
      {completedGoal && (
        <p className="coach-done"><IconCircleCheck size={16} aria-hidden="true" /> {c.goalDone}: {c.goals[completedGoal]}</p>
      )}
      {goal && (
        <div className="coach-goal">
          <div className="hint">{completedGoal ? c.nextGoal : c.myGoal}</div>
          <div className="coach-goal-row">
            <IconFlag size={16} aria-hidden="true" />
            <span>{c.goals[goal.kind]} <span className="hint">({c.progress(goal.progress, goal.target)})</span></span>
          </div>
          <div className="coach-bar" role="progressbar" aria-valuemin={0} aria-valuemax={goal.target} aria-valuenow={goal.progress} aria-label={c.goals[goal.kind]}>
            <span style={{ width: `${(goal.progress / goal.target) * 100}%` }} />
          </div>
        </div>
      )}
      {next && (
        <button className="btn btn-primary coach-practice" onClick={() => onPractice?.(next)}>
          <IconPlayerPlay size={18} aria-hidden="true" />{c.practice(next.agent.name, topicOf(next.room).name)}
        </button>
      )}
    </section>
  );
}
