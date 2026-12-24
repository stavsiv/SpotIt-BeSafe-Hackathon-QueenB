import { useEffect, useState } from 'react';
import Spinner from '../components/Spinner';
import { Link, useLocation } from 'react-router-dom';
import { IconPrinter, IconArrowRight } from '@tabler/icons-react';
import { analyticsApi } from '../api/analytics';
import { useAuth } from '../context/AuthContext';
import { errorText } from '../i18n/he';
import { Wordmark } from '../components/Logo';
import KpiTiles from '../components/analytics/KpiTiles';
import TacticBars from '../components/analytics/TacticBars';
import BreakdownTable from '../components/analytics/BreakdownTable';
import UsersTable from '../components/analytics/UsersTable';
import Findings from '../components/analytics/Findings';
import { topicName } from '../lib/analytics';

// Printable operator report (or save as PDF via browser print). Built from /analytics/report.
export default function OperatorReportPage() {
  const { search } = useLocation();
  const { handleAuthError } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const filters = Object.fromEntries(new URLSearchParams(search));

  useEffect(() => {
    analyticsApi.report(filters).then(setData).catch(e => { handleAuthError(e); setError(e.code); });
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const range = [filters.from && `מ־${filters.from}`, filters.to && `עד ${filters.to}`].filter(Boolean).join(' ') || 'כל התקופה';
  const scope = [filters.ageBand && `גיל ${filters.ageBand}`, filters.topic && `נושא ${topicName(filters.topic)}`].filter(Boolean).join(' · ') || 'כל הגילאים והנושאים';

  return (
    <div className="report-page">
      <div className="report-toolbar no-print">
        <Link className="btn btn-ghost btn-sm" to="/operator"><IconArrowRight size={16} />חזרה לדשבורד</Link>
        <button className="btn btn-primary btn-sm" onClick={() => window.print()} disabled={!data}><IconPrinter size={16} />הדפסה / שמירה כ־PDF</button>
      </div>
      <article className="report">
        <header className="report-head">
          <Wordmark size={28} />
          <div>
            <h1>דוח פעילות ולמידה</h1>
            <p className="hint">{range} · {scope}{data && ` · הופק ${new Date(data.generatedAt).toLocaleString('he-IL')}`}</p>
            <p className="hint">נתונים לפי קוד אנונימי בלבד, בלי טקסט הודעות. קבוצות של פחות מ־5 משתמשות מוסתרות.</p>
          </div>
        </header>
        {error && <div className="alert alert-error" role="alert">{errorText(error)}</div>}
        {!data && !error && <Spinner label="מפיק דוח..." />}
        {data && (
          <>
            <section className="report-sec"><h2>ממצאים והמלצות</h2><Findings findings={data.findings} /></section>
            <section className="report-sec"><h2>מדדי ליבה</h2><KpiTiles data={data.overview} /></section>
            <section className="report-sec"><h2>זיהוי לפי טקטיקה</h2><TacticBars rows={data.byTactic} /></section>
            <section className="report-sec"><h2>לפי נושא</h2><BreakdownTable by="topic" rows={data.byTopic} onBy={() => {}} /></section>
            <section className="report-sec"><h2>לפי טווח גיל</h2><BreakdownTable by="ageBand" rows={data.byAge} onBy={() => {}} /></section>
            <section className="report-sec"><h2>לפי משתמשת</h2><UsersTable rows={data.users} /></section>
          </>
        )}
      </article>
    </div>
  );
}
