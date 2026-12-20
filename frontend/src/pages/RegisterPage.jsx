import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconShieldLock } from '@tabler/icons-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { he, errorText } from '../i18n/he';
import { birthYears, fieldOfError, validateRegistration } from '../lib/validation';

const EMPTY = { nickname: '', firstName: '', lastName: '', email: '', password: '', birthYear: '', consent: false };

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => { setF(cur => ({ ...cur, [k]: v })); setErrors(cur => ({ ...cur, [k]: undefined })); };

  async function submit(e) {
    e.preventDefault();
    const local = validateRegistration(f);
    setErrors(local); setGeneral(null);
    if (Object.keys(local).length) { document.getElementById(Object.keys(local)[0])?.focus(); return; }
    setBusy(true);
    try {
      await register({ ...f, email: f.email.trim(), nickname: f.nickname.trim(), firstName: f.firstName.trim(), lastName: f.lastName.trim() });
      navigate('/', { replace: true });
    } catch (err) {
      const field = fieldOfError(err.code);
      if (field) setErrors({ [field]: err.code }); else setGeneral(err.code);
    } finally { setBusy(false); }
  }

  const input = (k, label, props = {}, hint) => (
    <div className="field">
      <label htmlFor={k}>{label}</label>
      {(() => {
        const Field = props.type === 'password' ? PasswordInput : 'input';
        return <Field id={k} className="input" value={f[k]} onChange={e => set(k, e.target.value)}
          aria-invalid={Boolean(errors[k])} aria-describedby={`${k}-err ${k}-hint`} {...props} />;
      })()}
      {hint && <span id={`${k}-hint`} className="hint">{hint}</span>}
      {errors[k] && <span id={`${k}-err`} className="field-error">{errorText(errors[k])}</span>}
    </div>
  );

  return (
    <AuthLayout title={he.register.title}>
      <form onSubmit={submit} noValidate className="form">
        {general && <div className="alert alert-error" role="alert">{errorText(general)}</div>}
        {input('nickname', he.register.nickname, { maxLength: 30, placeholder: 'כוכב/ת_הים' }, he.register.nicknameHint)}
        <div className="row-2">
          {input('firstName', he.register.firstName, { autoComplete: 'given-name', maxLength: 50 })}
          {input('lastName', he.register.lastName, { autoComplete: 'family-name', maxLength: 50 })}
        </div>
        {input('email', he.register.email, { type: 'email', autoComplete: 'email', dir: 'ltr' })}
        {input('password', he.register.password, { type: 'password', autoComplete: 'new-password', dir: 'ltr' }, he.register.passwordHint)}
        <div className="field">
          <label htmlFor="birthYear">{he.register.birthYear}</label>
          <select id="birthYear" className="input" value={f.birthYear} onChange={e => set('birthYear', e.target.value)}
            aria-invalid={Boolean(errors.birthYear)} aria-describedby="birthYear-err">
            <option value="">{he.register.chooseYear}</option>
            {birthYears().map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          {errors.birthYear && <span id="birthYear-err" className="field-error">{errorText(errors.birthYear)}</span>}
        </div>
        <div className="privacy">
          <IconShieldLock size={22} stroke={1.7} aria-hidden="true" />
          <div><b>{he.register.privacyTitle}</b><p>{he.register.privacy}</p></div>
        </div>
        <label className="consent">
          <input id="consent" type="checkbox" checked={f.consent} onChange={e => set('consent', e.target.checked)}
            aria-invalid={Boolean(errors.consent)} aria-describedby="consent-err" />
          <span>{he.register.consent}</span>
        </label>
        {errors.consent && <span id="consent-err" className="field-error">{errorText(errors.consent)}</span>}
        <button className="btn btn-primary" disabled={busy}>{he.register.submit}</button>
        <p className="switch">{he.register.hasAccount} <Link to="/login">{he.register.toLogin}</Link></p>
      </form>
    </AuthLayout>
  );
}
