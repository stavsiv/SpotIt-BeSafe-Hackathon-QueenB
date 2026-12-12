import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Loading() {
  return <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: 'var(--c-ink-soft)' }} role="status">טוען...</div>;
}

export function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export function RequireRole({ role, children }) {
  const { user, ready } = useAuth();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return children;
}

// דפי התחברות והרשמה: מי שכבר מחובר/ת עובר/ת ישר פנימה.
export function GuestOnly({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <Loading />;
  if (user) return <Navigate to={user.role === 'operator' ? '/operator' : '/'} replace />;
  return children;
}
