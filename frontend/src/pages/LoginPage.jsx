import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { he, errorText } from '../i18n/he';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!email.trim() || !password) return setError('invalid_credentials');
    setBusy(true); setError(null);
    try {
      const user = await login(email.trim(), password);
      navigate(user.role === 'operator' ? '/operator' : '/', { replace: true });
    } catch (err) { setError(err.code); } finally { setBusy(false); }
  }

  return (
    <AuthLayout title={he.login.title}>
      <form onSubmit={submit} noValidate className="form">
        {error && <div className="alert alert-error" role="alert">{errorText(error)}</div>}
        <div className="field">
          <label htmlFor="email">{he.login.email}</label>
          <input id="email" className="input" type="email" autoComplete="email" dir="ltr" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="password">{he.login.password}</label>
          <PasswordInput id="password" className="input" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary" disabled={busy}>{he.login.submit}</button>
        <p className="switch">{he.login.noAccount} <Link to="/register">{he.login.toRegister}</Link></p>
      </form>
    </AuthLayout>
  );
}
