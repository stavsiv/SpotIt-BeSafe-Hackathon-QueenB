import { useState } from 'react';
import UsersTable from './UsersTable';
import FlagsTable from './FlagsTable';
import BreakdownTable from './BreakdownTable';
import AgentsTable from './AgentsTable';

// הטבלאות המלאות, בלשוניות, כדי שהעמוד הראשי יישאר נקי.
export default function DetailsTabs({ data, agents, by, onBy, breakdown }) {
  const tabs = [
    { id: 'users', label: `משתמשות (${data.users.length})`, body: () => <UsersTable rows={data.users} /> },
    { id: 'breakdown', label: 'טבלת פילוח', body: () => <BreakdownTable by={by} rows={breakdown} onBy={onBy} /> },
    { id: 'flags', label: `דגלים (${data.flags.length})`, body: () => <FlagsTable rows={data.flags} /> },
    { id: 'agents', label: 'הדמויות', body: () => <AgentsTable agents={agents} /> }
  ];
  const [tab, setTab] = useState('users');
  const cur = tabs.find(t => t.id === tab);
  return (
    <>
      <div className="tabs" role="tablist" aria-label="טבלאות">
        {tabs.map(t => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="details-panel"
            className={`tab ${tab === t.id ? 'is-on' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>
      <div id="details-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className={tab === 'agents' || tab === 'users' ? 'details-scroll' : ''}>{cur.body()}</div>
    </>
  );
}
