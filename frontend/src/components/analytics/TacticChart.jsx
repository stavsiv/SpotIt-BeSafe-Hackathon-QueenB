import { tacticName } from '../../lib/analytics';
import { LIMITS, toneOf } from '../../lib/analyticsInfo';

const TICKS = [100, 75, 50, 25, 0];

// Columns: recognition (B1) per tactic, lowest first, with a threshold line. Hover for details.
export default function TacticChart({ rows }) {
  if (!rows.length) return <p className="hint">אין עדיין שיחות עם דמויות פוגעניות בטווח שנבחר.</p>;
  const visible = rows.filter(r => !r.suppressed).sort((a, b) => (a.recognitionRate ?? 0) - (b.recognitionRate ?? 0));
  const hidden = rows.filter(r => r.suppressed);
  const all = [...visible, ...hidden];
  return (
    <div className="colchart">
      <div className="colchart-plot">
        <div className="colchart-grid" aria-hidden="true">
          {TICKS.map(t => <div key={t} className="colchart-tick" style={{ bottom: `${t}%` }}><span>{t}%</span></div>)}
          <div className="colchart-limit" style={{ bottom: `${LIMITS.lowRecognition}%` }}><span>סף</span></div>
        </div>
        <div className="colchart-cols">
          {all.map((r, i) => {
            const v = r.recognitionRate ?? 0;
            const edge = i === 0 ? 'tip-start' : i === all.length - 1 ? 'tip-end' : 'tip-center';
            if (r.suppressed) {
              return (
                <div key={r.key} className={`colchart-col tipwrap ${edge}`} tabIndex={0} aria-label={`${tacticName(r.key)}: מוסתר, פחות מ־5 משתמשות`}>
                  <div className="colchart-bar is-hidden" style={{ height: '100%' }}><span>&lt;5</span></div>
                  <span role="tooltip" className="tip">פחות מ־5 משתמשות, הנתון מוסתר</span>
                </div>
              );
            }
            return (
              <div key={r.key} className={`colchart-col tipwrap ${edge}`} tabIndex={0} style={{ '--h': `${v}%` }}
                aria-label={`${tacticName(r.key)}: ${v}% זיהוי, ${r.chats} שיחות`}>
                <span className="colchart-val">{v}%</span>
                <div className={`colchart-bar is-${toneOf('recognitionRate', v)}`} style={{ height: `${Math.max(v, 1.5)}%` }} />
                <span role="tooltip" className="tip tip-rich">
                  <b>{tacticName(r.key)}</b>
                  <span>זיהוי: <b>{v}%</b> ({r.counts.b1} מתוך {r.counts.harmfulChats} שיחות)</span>
                  <span>המשך אחרי דגל: <b>{r.continuedAfterFlagRate ?? '-'}%</b></span>
                  <span>דיווח: <b>{r.reportRate ?? '-'}%</b> · משתמשות: <b>{r.users}</b></span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="colchart-labels" aria-hidden="true">
        {all.map(r => <span key={r.key}>{tacticName(r.key)}</span>)}
      </div>
      <div className="chart-legend" aria-hidden="true">
        <span><i className="dot-line" />סף ההמלצה ({LIMITS.lowRecognition}%)</span>
        <span><i className="dot is-bad" />מתחת ל־{LIMITS.lowRecognition}%</span>
        <span><i className="dot is-warn" />{LIMITS.lowRecognition}% עד {LIMITS.okRecognition}%</span>
        <span><i className="dot is-good" />{LIMITS.okRecognition}% ומעלה</span>
      </div>
    </div>
  );
}
