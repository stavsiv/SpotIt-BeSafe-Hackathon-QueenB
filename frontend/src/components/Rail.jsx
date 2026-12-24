import { useNavigate } from 'react-router-dom';
import { IconMessages, IconVolume, IconVolumeOff, IconLayoutDashboard, IconShieldHeart, IconLogout } from '@tabler/icons-react';
import { he } from '../i18n/he';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';
import { LogoMark } from './Logo';

// Nav rail, top: logo, profile, topic rooms, sound (and operator mode for operators). Bottom: help and logout.
// On phones it is a row at the top of the drawer.
export default function Rail({ sound, onRooms, onProfile, onHelp }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const item = (label, Icon, onClick, extra = '') => (
    <button className={`rail-btn ${extra}`} onClick={onClick} aria-label={label} title={label}><Icon size={21} stroke={1.8} /></button>
  );
  return (
    <nav className="rail" aria-label="ניווט ראשי">
      <div className="rail-logo"><LogoMark size={30} /><span className="sr-only">SpotIt</span></div>
      <button className="rail-btn rail-me" onClick={onProfile} aria-label={he.nav.profile} title={he.nav.profile}>
        <Avatar name={user.nickname} avatar={user.avatar} size={40} />
      </button>
      {item(he.nav.rooms, IconMessages, onRooms, 'is-active')}
      {item(sound.enabled ? he.nav.soundOn : he.nav.soundOff, sound.enabled ? IconVolume : IconVolumeOff, sound.toggle)}
      {user.role === 'operator' && item(he.nav.operator, IconLayoutDashboard, () => navigate('/operator'))}
      <span className="rail-spacer" />
      {item(he.nav.help, IconShieldHeart, onHelp, 'is-help')}
      {item(he.nav.logout, IconLogout, () => logout().then(() => navigate('/login')))}
    </nav>
  );
}
