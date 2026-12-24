import { useState } from 'react';
import { IconCheck } from '@tabler/icons-react';
import Modal from './Modal';
import Avatar from './Avatar';
import { he, errorText } from '../i18n/he';
import { useAuth } from '../context/AuthContext';
import { validateNickname } from '../lib/validation';
import { AvatarArt, CHARACTERS, INTERESTS } from '../lib/avatars';

// "My profile": nickname and avatar. mode="welcome" is shown after login.
export default function ProfileDialog({ open, onClose, mode }) {
  const { user, setNickname, setAvatar } = useAuth();
  const [nickname, setNick] = useState(user?.nickname ?? '');
  const [avatar, setAv] = useState(user?.avatar ?? null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const nickChanged = nickname.trim() !== user.nickname;
    if (nickChanged) { const local = validateNickname(nickname); if (local) return setError(local); }
    setBusy(true); setError(null);
    try {
      if (avatar !== (user.avatar ?? null)) await setAvatar(avatar);
      if (nickChanged) await setNickname(nickname.trim());
      onClose();
    } catch (err) { setError(err.code); } finally { setBusy(false); }
  }

  const option = (key, label) => (
    <button type="button" key={key ?? 'letter'} className={`av-option ${avatar === key ? 'is-on' : ''}`} onClick={() => setAv(key)}
      role="radio" aria-checked={avatar === key} aria-label={label} title={label}>
      {key ? <AvatarArt avatar={key} size={52} /> : <Avatar name={nickname.trim() || user.nickname} size={52} />}
      {avatar === key && <span className="av-check" aria-hidden="true"><IconCheck size={14} stroke={3} /></span>}
    </button>
  );

  return (
    <Modal open={open} onClose={onClose} title={he.profile.title} wide>
      <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 'var(--sp-4)' }}>
        {mode === 'welcome' && <p>{he.profile.welcomeBack}</p>}
        <div className="profile-preview">
          <Avatar name={nickname.trim() || user.nickname} avatar={avatar} size={64} />
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="nick">{he.register.nickname}</label>
            <input id="nick" className="input" value={nickname} maxLength={30}
              onChange={e => { setNick(e.target.value); setError(null); }}
              aria-invalid={error === 'invalid_nickname' || error === 'nickname_taken'} aria-describedby="nick-hint nick-err" />
            <span id="nick-hint" className="hint">{he.register.nicknameHint}</span>
          </div>
        </div>
        {error && <span id="nick-err" className="field-error" role="alert">{errorText(error)}</span>}

        <fieldset className="av-group">
          <legend>{he.profile.characters}</legend>
          <div className="av-grid" role="radiogroup" aria-label={he.profile.characters}>
            {option(null, he.profile.letter)}
            {CHARACTERS.map(c => option(c.key, c.label))}
          </div>
        </fieldset>
        <fieldset className="av-group">
          <legend>{he.profile.interests}</legend>
          <div className="av-grid" role="radiogroup" aria-label={he.profile.interests}>
            {INTERESTS.map(i => option(i.key, i.label))}
          </div>
        </fieldset>

        <div style={{ display: 'flex', gap: 'var(--sp-2)', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>{mode === 'welcome' ? he.profile.keep : he.profile.cancel}</button>
          <button className="btn btn-primary" disabled={busy}>{he.profile.save}</button>
        </div>
      </form>
    </Modal>
  );
}
