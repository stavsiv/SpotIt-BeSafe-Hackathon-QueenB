import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconLogout } from '@tabler/icons-react';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { he, errorText } from '../i18n/he';

const num = (v, d = 1) => (v == null ? '-' : Number(v).toFixed(d));

export default function OperatorPage() {
  const { logout, handleAuthError } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => { authApi.operatorProgress().then(setRows).catch(e => { handleAuthError(e); setError(e.code); }); }, [handleAuthError]);

  return (
    <div className="operator">
      <header className="auth-top">
        <span className="brand">{he.appName}<span className="brand-dot" aria-hidden="true" /></span>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link className="btn btn-ghost btn-sm" to="/">{he.operator.toHome}</Link>
          <button className="btn btn-primary btn-sm" onClick={() => logout().then(() => navigate('/login'))}><IconLogout size={16} />{he.nav.logout}</button>
        </div>
      </header>
      <main className="card operator-card">
        <h1>{he.operator.title}</h1>
        <p className="hint" style={{ marginBottom: 'var(--sp-4)' }}>{he.operator.subtitle}</p>
        {error && <div className="alert alert-error" role="alert">{errorText(error)}</div>}
        {rows && rows.length === 0 && <p className="alert alert-info">{he.operator.empty}</p>}
        {rows && rows.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr>{he.operator.cols.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
              <tbody>{rows.map(r => (
                <tr key={r.publicRef}>
                  <td dir="ltr" style={{ textAlign: 'right' }}>{r.publicRef}</td><td dir="ltr" style={{ textAlign: 'right' }}>{r.ageBand}</td><td>{r.chatsTotal ?? 0}</td><td>{num(r.avgRedFlags)}</td>
                  <td>{num(r.avgReactionTurn)}</td><td>{r.selfShareRate == null ? '-' : Math.round(r.selfShareRate * 100) + '%'}</td>
                  <td>{r.lastChatAt ? new Date(r.lastChatAt).toLocaleDateString('he-IL') : '-'}</td>
                </tr>))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
