import { tacticName } from '../../lib/analytics';

// Recognition (B1) by tactic, lowest first, with reaction time (print report).
export default function TacticBars({ rows }) {
  const visible = rows.filter(r => !r.suppressed).sort((a, b) => (a.recognitionRate ?? 0) - (b.recognitionRate ?? 0));
  const hidden = rows.filter(r => r.suppressed);
  const tone = v => (v < 40 ? 'red' : v < 60 ? 'food' : 'green');
  if (!rows.length) return <p className="hint">אין עדיין שיחות עם דמויות פוגעניות בטווח שנבחר.</p>;
  return (
    <div className="bars">
      {visible.map(r => (
        <div className="bar-row" key={r.key}>
          <span className="bar-label">{tacticName(r.key)}</span>
          <div className="bar-track" role="img" aria-label={`${tacticName(r.key)}: ${r.recognitionRate}% זיהוי`}>
            <div className="bar-fill" style={{ width: `${r.recognitionRate ?? 0}%`, background: `var(--c-${tone(r.recognitionRate ?? 0)})` }} />
          </div>
          <b className="bar-value">{r.recognitionRate ?? '-'}%</b>
          <span className="bar-extra hint">{r.avgReactionTurns ?? '-'} תורות</span>
        </div>
      ))}
      {hidden.map(r => (
        <div className="bar-row" key={r.key}>
          <span className="bar-label">{tacticName(r.key)}</span><div className="bar-track" /><span className="suppressed">&lt;5</span><span />
        </div>
      ))}
      <p className="hint">"&lt;5" = פחות מ־5 משתמשות, הנתון מוסתר.</p>
    </div>
  );
}
