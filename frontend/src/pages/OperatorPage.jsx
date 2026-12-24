import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconLogout, IconPrinter, IconFileSpreadsheet, IconTargetArrow, IconChartDonut, IconChartBar, IconBulb, IconTable } from '@tabler/icons-react';
import { analyticsApi, filtersToQuery } from '../api/analytics';
import { useAuth } from '../context/AuthContext';
import { he, errorText } from '../i18n/he';
import { Wordmark } from '../components/Logo';
import FiltersBar from '../components/analytics/FiltersBar';
import Spinner from '../components/Spinner';
import Panel from '../components/analytics/Panel';
import KpiCards from '../components/analytics/KpiCards';
import TacticChart from '../components/analytics/TacticChart';
import OutcomeDonut from '../components/analytics/OutcomeDonut';
import CompareChart, { CompareTools } from '../components/analytics/CompareChart';
import RecsPanel from '../components/analytics/RecsPanel';
import DetailsTabs from '../components/analytics/DetailsTabs';
import { INFO } from '../lib/analyticsInfo';
import '../styles/analytics.css';
import { downloadCsv, usersCsvRows, USERS_CSV_HEADER } from '../lib/analytics';

const EMPTY = { from: '', to: '', ageBand: '', topic: '' };

// Operator dashboard: metrics by anonymous code only, no message text.
export default function OperatorPage() {
  const { logout, handleAuthError } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState(EMPTY);
  const [by, setBy] = useState('topic');
  const [metric, setMetric] = useState('recognitionRate');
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
    <div className="operator operator-v2">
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
            <KpiCards data={data.overview} />
            <div className="opd-grid">
              <Panel className="opd-tactics" icon={IconTargetArrow} title="זיהוי לפי טקטיקה" info={INFO.tactics}>
                <TacticChart rows={data.byTactic} />
              </Panel>
              <Panel className="opd-outcomes" icon={IconChartDonut} title="איך הסתיימו השיחות" info={INFO.outcomes}>
                {data.overview.suppressed ? <p className="hint">מוסתר: פחות מ־5 משתמשות.</p> : <OutcomeDonut outcomes={data.overview.outcomes} />}
              </Panel>
              <Panel className="opd-recs" icon={IconBulb} title="המלצות למפעיל/ה" info={INFO.recs}>
                <RecsPanel findings={data.findings} />
              </Panel>
              <Panel className="opd-compare" icon={IconChartBar} title="השוואה בין קבוצות" info={INFO.compare}
                tools={<CompareTools by={by} onBy={setBy} metric={metric} onMetric={setMetric} />}>
                <CompareChart by={by} metric={metric} rows={breakdown} />
              </Panel>
            </div>
            <Panel icon={IconTable} title="פירוט מלא" info={INFO.details}>
              <DetailsTabs data={data} agents={agents} by={by} onBy={setBy} breakdown={breakdown} />
            </Panel>
          </>
        )}
      </main>
    </div>
  );
}
