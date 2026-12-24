import Spinner from '../Spinner';
import { topicName, tacticName } from '../../lib/analytics';

// All characters: role, tactic and status. Operator only.
export default function AgentsTable({ agents }) {
  if (!agents) return <Spinner size={40} />;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th scope="col">דמות</th><th scope="col">חדר</th><th scope="col">סוג</th><th scope="col">טקטיקה</th><th scope="col">רמה מקסימלית</th><th scope="col">מצב</th></tr></thead>
        <tbody>{agents.map(a => (
          <tr key={a.id}>
            <td>{a.name}</td><td>{topicName(a.topic)}</td>
            <td><span className={`tag ${a.role === 'harmful' ? 'tag-red' : 'tag-green'}`}>{a.role === 'harmful' ? 'פוגעני' : 'חיובי'}</span></td>
            <td>{a.role === 'harmful' ? tacticName(a.tactic) : '-'}</td>
            <td>{a.maxLevel}</td>
            <td>{a.isActive ? 'פעילה' : <span className="suppressed">כבויה</span>}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
