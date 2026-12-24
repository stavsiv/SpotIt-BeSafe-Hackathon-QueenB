import { BREAKDOWN_LABELS, groupLabel, tacticName } from '../../lib/analytics';
import { METRICS, toneOf } from '../../lib/analyticsInfo';

// Horizontal bars: one metric by the chosen breakdown. Hover a row for all of the group's metrics.
export function CompareTools({ by, onBy, metric, onMetric }) {
  return (
    <>
      <div className="seg seg-sm" role="group" aria-label="פילוח לפי">
        {Object.entries(BREAKDOWN_LABELS).map(([k, l]) => (
          <button key={k} type="button" className={`seg-btn ${by === k ? 'is-on' : ''}`} aria-pressed={by === k} onClick={() => onBy(k)}>{l}</button>
        ))}
      </div>
      <label className="metric-pick">
        <span className="sr-only">מדד</span>
        <select className="input input-sm" value={metric} onChange={e => onMetric(e.target.value)}>
          {Object.entries(METRICS).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
        </select>
      </label>
    </>
  );
}

export default function CompareChart({ by, metric, rows }) {
  const m = METRICS[metric];
  const fmt = v => (v == null ? '-' : `${v}${m.unit}`);
  const shown = rows.filter(r => !r.suppressed);
  const visible = shown.filter(r => r[metric] != null);
  const na = shown.filter(r => r[metric] == null);
  const hidden = rows.filter(r => r.suppressed);
  if (!rows.length) return <p className="hint">אין נתונים בטווח שנבחר.</p>;
  const max = m.max ?? Math.max(1, ...visible.map(r => r[metric] ?? 0));
  const sorted = [...visible].sort((a, b) => (b[metric] ?? -1) - (a[metric] ?? -1));
  return (
    <div className={`hbars ${by === 'agent' ? 'is-long' : ''}`}>
      <p className="hint hbars-caption">{m.info}</p>
      {sorted.map((r, i) => {
        const v = r[metric];
        const tone = toneOf(metric, v);
        return (
          <div key={r.key} className={`hbar tipwrap ${i < 2 ? 'tip-below' : ''} tip-center`} tabIndex={0}
            aria-label={`${groupLabel(by, r)}: ${m.label} ${fmt(v)}`}>
            <span className="hbar-label" dir={by === 'ageBand' ? 'ltr' : undefined}>
              {groupLabel(by, r)}
              {by === 'agent' && <small className={r.agentRole === 'harmful' ? 'is-harm' : 'is-pos'}>{r.agentRole === 'harmful' ? tacticName(r.tactic) : 'חיובית'}</small>}
            </span>
            <span className="hbar-track">
              {v == null ? <span className="hbar-na">לא רלוונטי</span>
                : <span className={`hbar-fill is-${tone}`} style={{ width: `${Math.max((100 * v) / max, 1.5)}%` }} />}
            </span>
            <b className="hbar-val">{fmt(v)}</b>
            <span role="tooltip" className="tip tip-rich">
              <b>{groupLabel(by, r)}</b>
              <span>{r.chats} שיחות · {r.users} משתמשות</span>
              {Object.entries(METRICS).map(([k, mm]) => (
                <span key={k} className={k === metric ? 'is-cur' : ''}>{mm.label}: <b>{r[k] == null ? '-' : `${r[k]}${mm.unit}`}</b></span>
              ))}
            </span>
          </div>
        );
      })}
      {!visible.length && <p className="hint">אין קבוצות שהמדד הזה רלוונטי להן.</p>}
      {na.length > 0 && (
        <p className="hint">לא רלוונטי למדד הזה ({na.length}): {na.map(r => groupLabel(by, r)).join(', ')}</p>
      )}
      {hidden.length > 0 && (
        <p className="hint">מוסתרות (פחות מ־5 משתמשות): {hidden.map(r => groupLabel(by, r)).join(', ')}</p>
      )}
    </div>
  );
}
