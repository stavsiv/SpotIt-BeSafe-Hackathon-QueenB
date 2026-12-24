import { useState } from 'react';
import { IconAlertOctagon, IconAlertTriangle, IconInfoCircle, IconUser } from '@tabler/icons-react';

const LEVEL = {
  high: { label: 'דחוף', icon: IconAlertOctagon },
  medium: { label: 'לשים לב', icon: IconAlertTriangle },
  low: { label: 'נמוך', icon: IconInfoCircle },
  info: { label: 'מידע', icon: IconInfoCircle }
};
const SHOW_USERS = 5;

// Recommendations panel: class-level recommendations, then personal ones by anonymous code.
export default function RecsPanel({ findings }) {
  const [tab, setTab] = useState('general');
  const [more, setMore] = useState(false);
  const { general = [], perUser = [] } = findings || {};
  const count = sev => [...general, ...perUser].filter(f => f.severity === sev).length;
  const list = tab === 'general' ? general : perUser;
  const shown = tab === 'users' && !more ? list.slice(0, SHOW_USERS) : list;
  return (
    <div className="recs">
      <div className="recs-sum" aria-label="סיכום המלצות">
        <span className="recs-chip is-high">{count('high')} דחוף</span>
        <span className="recs-chip is-medium">{count('medium')} לשים לב</span>
        <span className="recs-chip is-info">{count('info') + count('low')} מידע</span>
      </div>
      <div className="seg seg-sm" role="tablist" aria-label="סוג ההמלצות">
        <button type="button" role="tab" aria-selected={tab === 'general'} className={`seg-btn ${tab === 'general' ? 'is-on' : ''}`} onClick={() => setTab('general')}>לכיתה ({general.length})</button>
        <button type="button" role="tab" aria-selected={tab === 'users'} className={`seg-btn ${tab === 'users' ? 'is-on' : ''}`} onClick={() => setTab('users')}>אישיות ({perUser.length})</button>
      </div>
      {!list.length && <p className="hint">אין המלצות בטווח שנבחר.</p>}
      <ul className="recs-list" role="tabpanel">
        {shown.map((f, i) => {
          const L = LEVEL[f.severity] || LEVEL.info;
          return (
            <li key={`${tab}${i}`} className={`rec is-${f.severity}`}>
              <span className="rec-icon"><L.icon size={17} aria-hidden="true" /></span>
              <div>
                <div className="rec-meta">
                  <span className="rec-level">{L.label}</span>
                  {f.publicRef && <span className="rec-ref" dir="ltr"><IconUser size={12} aria-hidden="true" />{f.publicRef}</span>}
                </div>
                <p>{f.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {tab === 'users' && list.length > SHOW_USERS && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMore(o => !o)}>
          {more ? 'הצגת פחות' : `הצגת כל ${list.length} ההמלצות האישיות`}
        </button>
      )}
    </div>
  );
}
