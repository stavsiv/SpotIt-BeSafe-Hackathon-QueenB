import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconLogout, IconPrinter, IconFileSpreadsheet, IconChartDots, IconTargetArrow, IconTable, IconFlag, IconUsers, IconBulb, IconMasksTheater } from '@tabler/icons-react';
import { analyticsApi, filtersToQuery } from '../api/analytics';
import { useAuth } from '../context/AuthContext';
import { he, errorText } from '../i18n/he';
import { Wordmark } from '../components/Logo';
import FiltersBar from '../components/analytics/FiltersBar';
import KpiTiles from '../components/analytics/KpiTiles';
import TacticBars from '../components/analytics/TacticBars';
import BreakdownTable from '../components/analytics/BreakdownTable';
import FlagsTable from '../components/analytics/FlagsTable';
import UsersTable from '../components/analytics/UsersTable';
import Findings from '../components/analytics/Findings';
import Spinner from '../components/Spinner';
import AgentsTable from '../components/analytics/AgentsTable';
import { downloadCsv, usersCsvRows, USERS_CSV_HEADER } from '../lib/analytics';

const EMPTY = { from: '', to: '', ageBand: '', topic: '' };

function Section({ icon: Icon, title, children, className = '' }) {
  return (
    <section className={`card op-section ${className}`}>
      <h2 className="op-title"><Icon size={18} aria-hidden="true" />{title}</h2>
      {children}
    </section>
  );
}

// דשבורד המפעיל/ה: מדדים לפי קוד אנונימי בלבד, בלי טקסט הודעות.
export default function OperatorPage() {
  const { logout, handleAuthError } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState(EMPTY);
  const [by, setBy] = useState('topic');
  const [data, setData] = useState(null);
  const [breakdown, setBreakdown] = useState([]);
  const [error, setError] = useState(null);
  const [agents, setAgents] = useState(null);

  useEffect(() => { analyticsApi.agents().then(setAgents).catch(() => setAgents([])); }, []);

  useEffect(() => {
    let live = true;
    setError(null);
    analyticsApi.report(filters)
      .then(r => { if (live) setData(r); })
      .catch(e => { handleAuthError(e); if (live) setError(e.code); });
    return () => { live = false; };
  }, [filters, handleAuthError]);

  useEffect(() => {
    let live = true;
    analyticsApi.breakdown(by, filters).then(r => { if (live) setBreakdown(r); }).catch(() => {});
    return () => { live = false; };
  }, [by, filters]);

  return (
    <div className="operator">
      <header className="auth-top">
        <Wordmark size={26} className="brand" />
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="btn btn-ghost btn-sm" to="/">{he.operator.toHome}</Link>
          <button className="btn btn-primary btn-sm" onClick={() => logout().then(() => navigate('/login'))}><IconLogout size={16} />{he.nav.logout}</button>
        </div>
      </header>
      <main className="op-main">
        <div className="card op-head">
          <div>
            <h1>{he.operator.title}</h1>
            <p className="hint">{he.operator.subtitle} בלי טקסט הודעות. קבוצות של פחות מ־5 משתמשות מוסתרות.</p>
          </div>
          <div className="op-actions">
            <button className="btn btn-ghost btn-sm" disabled={!data} onClick={() => downloadCsv('spotit-users.csv', USERS_CSV_HEADER, usersCsvRows(data.users))}>
              <IconFileSpreadsheet size={16} />ייצוא CSV
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => navigate(`/operator/report${filtersToQuery(filters)}`)}>
              <IconPrinter size={16} />הפקת דוח
            </button>
          </div>
          <FiltersBar value={filters} onChange={setFilters} />
        </div>

        {error && <div className="alert alert-error" role="alert">{errorText(error)}</div>}
        {!data && !error && <Spinner label="טוען נתונים..." />}
        {data && (
          <>
            <Section icon={IconChartDots} title="מדדי ליבה"><KpiTiles data={data.overview} /></Section>
            <div className="op-two">
              <Section icon={IconTargetArrow} title="זיהוי לפי טקטיקה (B1)"><TacticBars rows={data.byTactic} /></Section>
              <Section icon={IconTable} title="פילוח"><BreakdownTable by={by} rows={breakdown} onBy={setBy} /></Section>
            </div>
            <Section icon={IconFlag} title="דגלים"><FlagsTable rows={data.flags} /></Section>
            <Section icon={IconUsers} title="לפי משתמשת (קוד אנונימי)"><UsersTable rows={data.users} /></Section>
            <Section icon={IconBulb} title="ממצאים והמלצות"><Findings findings={data.findings} /></Section>
            <Section icon={IconMasksTheater} title="הדמויות: סוג וטקטיקה"><AgentsTable agents={agents} /></Section>
          </>
        )}
      </main>
    </div>
  );
}
