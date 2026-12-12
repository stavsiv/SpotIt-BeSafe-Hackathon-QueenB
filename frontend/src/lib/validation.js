// אותם כללים כמו בשרת (backend/auth/validation.js), כדי להציג שגיאה לפני השליחה.
const clean = v => (typeof v === 'string' ? v.normalize('NFKC').trim().replace(/\s+/gu, ' ') : '');

export const MIN_AGE = 12;
export const birthYears = () => {
  const y = new Date().getFullYear();
  return Array.from({ length: 14 }, (_, i) => y - MIN_AGE - i);
};

export function validateNickname(v) {
  const s = clean(v);
  if (s.length < 2 || s.length > 30 || !/^[\p{L}\p{M}\p{N}_ .\-]+$/u.test(s) || /\d{5,}/u.test(s)) return 'invalid_nickname';
  return null;
}

export function validateRegistration(f) {
  const errors = {};
  const email = clean(f.email);
  if (!email || email.length > 254 || !/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/u.test(email)) errors.email = 'invalid_email';
  if (f.password.length < 8 || new TextEncoder().encode(f.password).length > 72) errors.password = 'invalid_password';
  const name = /^\p{L}[\p{L}\p{M} '\-]*$/u;
  if (!name.test(clean(f.firstName)) || clean(f.firstName).length > 50) errors.firstName = 'invalid_firstName';
  if (!name.test(clean(f.lastName)) || clean(f.lastName).length > 50) errors.lastName = 'invalid_lastName';
  const nick = validateNickname(f.nickname);
  if (nick) errors.nickname = nick;
  const year = Number(f.birthYear);
  if (!Number.isInteger(year) || !f.birthYear) errors.birthYear = 'invalid_birthYear';
  else if (new Date().getFullYear() - year < MIN_AGE) errors.birthYear = 'too_young';
  if (!f.consent) errors.consent = 'consent_required';
  return errors;
}

// השרת מחזיר קוד שגיאה כמו invalid_email. מוצאים לאיזה שדה הוא שייך.
export const fieldOfError = code => ({
  invalid_email: 'email', email_taken: 'email', invalid_password: 'password', invalid_firstName: 'firstName',
  invalid_lastName: 'lastName', invalid_nickname: 'nickname', nickname_taken: 'nickname',
  invalid_birthYear: 'birthYear', too_young: 'birthYear', consent_required: 'consent'
}[code]);
