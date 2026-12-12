import { useNavigate } from 'react-router-dom';
import { IconHash, IconVolume, IconVolumeOff, IconUser, IconLayoutDashboard, IconShieldHeart, IconLogout } from '@tabler/icons-react';
import { he } from '../i18n/he';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

// פס הניווט: כפתורים עגולים. בטלפון הוא מוצג כשורה בראש המגירה.
export default function Rail({ sound, onRooms, onProfile, onHelp }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const item = (label, Icon, onClick, extra = '') => (
    <button className={`rail-btn ${extra}`} onClick={onClick} aria-label={label} title={label}><Icon size={21} stroke={1.8} /></button>
  );
  return (
    <nav className="rail" aria-label="ניווט ראשי">
      <div className="rail-logo" aria-hidden="true">S</div>
      {item(he.nav.rooms, IconHash, onRooms, 'is-active')}
      {item(sound.enabled ? he.nav.soundOn : he.nav.soundOff, sound.enabled ? IconVolume : IconVolumeOff, sound.toggle)}
      {user?.avatar
        ? <button className="rail-btn rail-me" onClick={onProfile} aria-label={he.nav.profile} title={he.nav.profile}><Avatar name={user.nickname} avatar={user.avatar} size={40} /></button>
        : item(he.nav.profile, IconUser, onProfile)}
      {user?.role === 'operator' && item(he.nav.operator, IconLayoutDashboard, () => navigate('/operator'))}
      <span className="rail-spacer" />
      {item(he.nav.help, IconShieldHeart, onHelp, 'is-help')}
      {item(he.nav.logout, IconLogout, () => logout().then(() => navigate('/login')))}
    </nav>
  );
}
