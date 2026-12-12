import { IconShieldHeart } from '@tabler/icons-react';
import { useState } from 'react';
import { he } from '../i18n/he';
import HelpDialog from './HelpDialog';

// מעטפת למסכי ההתחברות וההרשמה: צד מיתוג פסטלי וכרטיס טופס. החדרים מוצגים רק אחרי ההתחברות.
export default function AuthLayout({ title, children }) {
  const [help, setHelp] = useState(false);
  return (
    <div className="auth">
      <header className="auth-top">
        <span className="brand">{he.appName}<span className="brand-dot" aria-hidden="true" /></span>
        <button className="btn btn-danger-outline btn-sm" onClick={() => setHelp(true)}><IconShieldHeart size={18} />{he.nav.help}</button>
      </header>
      <div className="auth-body">
        <aside className="auth-intro">
          <h1 className="auth-brand">{he.appName}</h1>
          <p className="auth-tagline">{he.tagline}</p>
          <div className="auth-intro-box"><b>לפני שנכנסים: </b>{he.intro}</div>
        </aside>
        <main className="auth-card card">
          <h2 className="auth-title">{title}</h2>
          {children}
        </main>
      </div>
      <HelpDialog open={help} onClose={() => setHelp(false)} />
    </div>
  );
}
