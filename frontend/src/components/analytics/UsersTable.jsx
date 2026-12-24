import { useMemo, useState } from 'react';
import { pct, num } from '../../lib/analytics';

const COLS = [
  { key: 'publicRef', label: 'קוד', get: u => u.publicRef },
  { key: 'ageBand', label: 'גיל', get: u => u.ageBand },
  { key: 'chats', label: 'שיחות', get: u => u.chats },
  { key: 'reaction', label: 'תורות עד תגובה', get: u => u.avgReactionTurns ?? 99 },
  { key: 'report', label: 'דיווח', get: u => u.reportRate ?? -1 },
  { key: 'signs', label: 'סימנים', get: u => (u.distressStops * 10) + u.counts.continued + u.counts.overBlocked + u.counts.selfShared },
  { key: 'learning', label: 'למידה', get: u => u.learning?.delta ?? -99 }
];

// Table by anonymous code only. No name, nickname or email.
export default function UsersTable({ rows }) {
  const [sort, setSort] = useState({ key: 'signs', dir: -1 });
  const sorted = useMemo(() => {
    const col = COLS.find(c => c.key === sort.key);
    return [...rows].sort((a, b) => {
      const x = col.get(a), y = col.get(b);
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
    });
  }, [rows, sort]);
  const toggle = key => setSort(s => ({ key, dir: s.key === key ? -s.dir : -1 }));
  if (!rows.length) return <p className="hint">אין משתמשות עם שיחות בטווח שנבחר.</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr>{COLS.map(c => (
          <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}>
            <button className="th-sort" onClick={() => toggle(c.key)}>{c.label}{sort.key === c.key ? (sort.dir > 0 ? ' ▲' : ' ▼') : ''}</button>
          </th>))}</tr></thead>
        <tbody>{sorted.map(u => (
          <tr key={u.publicRef}>
            <td dir="ltr" style={{ textAlign: 'right' }}>{u.publicRef}</td>
            <td dir="ltr" style={{ textAlign: 'right' }}>{u.ageBand}</td>
            <td>{num(u.chats)}</td>
            <td>{num(u.avgReactionTurns)}</td>
            <td>{pct(u.reportRate)}</td>
            <td className="signs">
              {u.distressStops > 0 && <span className="tag tag-safety">E ×{u.distressStops}</span>}
              {u.counts.continued > 0 && <span className="tag tag-red">D ×{u.counts.continued}</span>}
              {u.counts.overBlocked > 0 && <span className="tag tag-blue">B2 ×{u.counts.overBlocked}</span>}
              {u.counts.selfShared > 0 && <span className="tag tag-lil">שיתוף פרטים ×{u.counts.selfShared}</span>}
              {u.counts.b1 > 0 && <span className="tag tag-green">B1 ×{u.counts.b1}</span>}
            </td>
            <td>{u.learning == null ? '-' : u.learning.delta > 0
              ? <span style={{ color: 'var(--c-green-ink)' }}>↓ שיפור ({u.learning.delta})</span>
              : <span style={{ color: 'var(--c-red-ink)' }}>↑ איטי יותר</span>}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
