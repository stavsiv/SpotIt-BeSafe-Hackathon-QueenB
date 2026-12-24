import { useState } from 'react';
import { OUTCOMES } from '../../lib/analytics';

// One color per outcome code (CSS vars in analytics.css).
const COLOR = { B1: 'var(--chart-b1)', C: 'var(--chart-c)', A: 'var(--chart-a)', B2: 'var(--chart-b2)', B3: 'var(--chart-b3)', E: 'var(--chart-e)', '-': 'var(--chart-none)' };
const ORDER = ['B1', 'C', 'B3', 'B2', 'A', 'E', '-'];
const R = 52, C = 2 * Math.PI * R;

// Outcome-code donut. Hovering a slice or a legend row shows it in the center.
export default function OutcomeDonut({ outcomes }) {
  const [active, setActive] = useState(null);
  const rows = [...outcomes].sort((a, b) => ORDER.indexOf(a.code) - ORDER.indexOf(b.code));
  const total = rows.reduce((s, o) => s + o.chats, 0);
  if (!total) return <p className="hint">אין שיחות בטווח שנבחר.</p>;
  const good = rows.filter(o => o.code === 'B1' || o.code === 'C').reduce((s, o) => s + o.chats, 0);
  const cur = rows.find(o => o.code === active);
  let offset = 0;
  return (
    <div className="donut">
      <div className="donut-chart">
        <svg viewBox="0 0 140 140" role="img" aria-label={`התפלגות קודי סיום: ${rows.map(o => `${o.code} ${o.rate}%`).join(', ')}`}>
          <circle cx="70" cy="70" r={R} fill="none" style={{ stroke: 'var(--c-side)' }} strokeWidth="18" />
          {rows.map(o => {
            const len = (o.chats / total) * C;
            const seg = (
              <circle key={o.code} cx="70" cy="70" r={R} fill="none" style={{ stroke: COLOR[o.code] || COLOR['-'] }}
                strokeWidth={active === o.code ? 24 : 18} strokeDasharray={`${Math.max(len - 1.5, 0.5)} ${C}`} strokeDashoffset={-offset}
                transform="rotate(-90 70 70)" className="donut-seg" opacity={active && active !== o.code ? 0.35 : 1}
                onMouseEnter={() => setActive(o.code)} onMouseLeave={() => setActive(null)} />
            );
            offset += len;
            return seg;
          })}
        </svg>
        <div className="donut-center" aria-hidden="true">
          {cur ? (<><b>{cur.rate}%</b><span>{cur.code} · {cur.chats} שיחות</span></>)
            : (<><b>{Math.round((100 * good) / total)}%</b><span>סיום טוב (B1 + C)</span></>)}
        </div>
      </div>
      <ul className="donut-legend">
        {rows.map(o => (
          <li key={o.code} tabIndex={0} className={active === o.code ? 'is-on' : ''}
            onMouseEnter={() => setActive(o.code)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(o.code)} onBlur={() => setActive(null)}>
            <i style={{ background: COLOR[o.code] || COLOR['-'] }} />
            <span className="donut-code">{o.code}</span>
            <span className="donut-label">{OUTCOMES[o.code]?.label || o.code}</span>
            <b>{o.rate}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
