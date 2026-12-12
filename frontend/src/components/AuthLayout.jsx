import { IconShieldHeart } from '@tabler/icons-react';
import { useState } from 'react';
import { he } from '../i18n/he';
import HelpDialog from './HelpDialog';
import { ORDER, TOPICS, toneStyle } from '../lib/topics';

// מעטפת למסכי ההתחברות וההרשמה: צד מיתוג פסטלי וכרטיס טופס.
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
          <div className="auth-tiles" aria-hidden="true">
            {ORDER.map(id => { const t = TOPICS[id]; return <span key={id} className="auth-tile" style={toneStyle(t.tone)}><t.Icon size={22} stroke={1.7} />{t.name}</span>; })}
          </div>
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
