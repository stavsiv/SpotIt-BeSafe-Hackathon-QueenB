import { useState } from 'react';
import { tacticName } from '../../lib/analytics';

const SHOW = 8;

export default function FlagsTable({ rows, all = false }) {
  const [open, setOpen] = useState(all);
  if (!rows.length) return <p className="hint">לא נרשמו דגלים בטווח שנבחר.</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th scope="col">דגל</th><th scope="col">מי</th><th scope="col">טקטיקת הסוכן</th><th scope="col">אירועים</th><th scope="col">שיחות</th><th scope="col">משתמשות</th></tr></thead>
        <tbody>{(open ? rows : rows.slice(0, SHOW)).map((r, i) => (
          <tr key={i}>
            <td><span className={`tag ${r.kind === 'red' ? 'tag-red' : r.kind === 'green' ? 'tag-green' : 'tag-safety'}`}>{r.nameHe}</span></td>
            <td>{r.sender === 'user' ? 'המשתמשת' : 'הסוכן'}</td>
            <td>{r.tactic ? tacticName(r.tactic) : 'סוכן חיובי'}</td>
            {r.suppressed ? <td colSpan={3} className="suppressed">&lt;5</td> : <><td>{r.events}</td><td>{r.chats}</td><td>{r.users}</td></>}
          </tr>
        ))}</tbody>
      </table>
      {rows.length > SHOW && (
        <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={() => setOpen(o => !o)}>
          {open ? 'הצגת פחות' : `הצגת כל ${rows.length} השורות`}
        </button>
      )}
    </div>
  );
}
