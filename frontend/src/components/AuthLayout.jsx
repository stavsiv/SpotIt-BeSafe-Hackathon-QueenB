import { IconShieldHeart } from '@tabler/icons-react';
import { useState } from 'react';
import { he } from '../i18n/he';
import HelpDialog from './HelpDialog';
import { Wordmark } from './Logo';

// Wrapper for login and register: pastel brand side and a form card. Rooms show only after login.
export default function AuthLayout({ title, children }) {
  const [help, setHelp] = useState(false);
  return (
    <div className="auth">
      <header className="auth-top">
        <Wordmark size={26} className="brand" />
        <button className="btn btn-danger-outline btn-sm" onClick={() => setHelp(true)}><IconShieldHeart size={18} />{he.nav.help}</button>
      </header>
      <div className="auth-body">
        <aside className="auth-intro">
          <Wordmark as="h1" size={48} className="auth-brand" />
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
