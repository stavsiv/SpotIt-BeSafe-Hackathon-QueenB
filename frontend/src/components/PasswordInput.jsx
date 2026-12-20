import { useState } from 'react';
import { IconEye, IconEyeOff } from '@tabler/icons-react';

// שדה סיסמה עם כפתור הצגה/הסתרה של מה שהוקלד.
export default function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="password-wrap">
      <input {...props} type={show ? 'text' : 'password'} dir="ltr" />
      <button type="button" className="password-toggle" onClick={() => setShow(s => !s)}
        aria-label={show ? 'הסתרת הסיסמה' : 'הצגת הסיסמה'} aria-pressed={show} aria-controls={props.id}>
        {show ? <IconEyeOff size={20} stroke={1.8} /> : <IconEye size={20} stroke={1.8} />}
      </button>
    </div>
  );
}
