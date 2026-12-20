import { toneFor, toneStyle } from '../lib/topics';
import { AvatarArt } from '../lib/avatars';

// אוואטר: דמות או תחום עניין אם נבחרו, אחרת האות הראשונה של השם.
export default function Avatar({ name, avatar, online, size = 38 }) {
  const art = avatar ? <AvatarArt avatar={avatar} size={size} /> : null;
  return (
    <span className="avatar" style={{ ...(art ? {} : toneStyle(toneFor(name))), width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {art ?? [...name][0]}
      {online && <span className="online" />}
    </span>
  );
}
