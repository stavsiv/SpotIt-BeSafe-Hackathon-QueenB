import { BREAKDOWN_LABELS, groupLabel, pct, num, tacticName } from '../../lib/analytics';

export default function BreakdownTable({ by, rows, onBy }) {
  return (
    <>
      <div className="seg" role="group" aria-label="פילוח לפי">
        {Object.entries(BREAKDOWN_LABELS).map(([k, l]) => (
          <button key={k} className={`seg-btn ${by === k ? 'is-on' : ''}`} aria-pressed={by === k} onClick={() => onBy(k)}>{l}</button>
        ))}
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead><tr>
            <th scope="col">{BREAKDOWN_LABELS[by]}</th>{by === 'agent' && <th scope="col">סוג / טקטיקה</th>}
            <th scope="col">שיחות</th><th scope="col">משתמשות</th><th scope="col">זיהוי (B1)</th><th scope="col">תורות עד תגובה</th>
            <th scope="col">המשך אחרי דגל</th><th scope="col">חסימה מוגזמת</th><th scope="col">שיתוף פרטים</th>
          </tr></thead>
          <tbody>{rows.map(r => (
            <tr key={r.key}>
              <td dir={by === 'ageBand' ? 'ltr' : undefined} style={{ textAlign: 'right' }}>{groupLabel(by, r)}</td>
              {by === 'agent' && <td>{r.agentRole === 'harmful' ? <span className="tag tag-red">פוגעני · {tacticName(r.tactic)}</span> : <span className="tag tag-green">חיובי</span>}</td>}
              {r.suppressed ? <td colSpan={7} className="suppressed">פחות מ־5 משתמשות, הנתונים מוסתרים</td> : (
                <>
                  <td>{num(r.chats)}</td><td>{num(r.users)}</td><td>{pct(r.recognitionRate)}</td><td>{num(r.avgReactionTurns)}</td>
                  <td>{pct(r.continuedAfterFlagRate)}</td><td>{pct(r.overBlockingRate)}</td><td>{pct(r.selfShareRate)}</td>
                </>
              )}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
