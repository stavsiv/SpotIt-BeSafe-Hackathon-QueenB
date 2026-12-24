// Validates register/login input, and derives the age band and anonymous code.
const crypto = require('crypto');

const MIN_AGE = 12;
// Closed list of avatars. Same keys in the frontend (frontend/src/lib/avatars.jsx).
const AVATARS = Object.freeze([
  'hoodie', 'cap', 'curls', 'bun', 'beanie', 'longhair', 'spacebuns', 'buzz', 'bucket', 'sidetail',
  'headphones', 'gaming', 'skate', 'camera', 'brush', 'music', 'basketball', 'planet'
]);
const CONSENT_VERSION = 'hack-v1';
const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I, which are easy to confuse

function text(value, max) {
  if (typeof value !== 'string') return null;
  const s = value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
  return s.length > 0 && s.length <= max ? s : null;
}

function email(value) {
  const s = text(value, 254);
  return s && /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/u.test(s) ? s.toLowerCase() : null;
}

// bcrypt only uses the first 72 bytes, so the limit is in bytes, not characters.
function password(value) {
  return typeof value === 'string' && value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72 ? value : null;
}

function personName(value) {
  const s = text(value, 50);
  return s && /^\p{L}[\p{L}\p{M} '\-]*$/u.test(s) ? s : null;
}

// The nickname is shown in rooms, so it must not be used to share an email or phone.
function nickname(value) {
  const s = text(value, 30);
  if (!s || s.length < 2) return null;
  if (!/^[\p{L}\p{M}\p{N}_ .\-]+$/u.test(s) || /\d{5,}/u.test(s)) return null;
  return s;
}

// Age is computed from the year only (no full birth date), as in schema doc v3.
// null clears the choice (back to the nickname initial).
function avatar(value) {
  if (value === null) return { value: null };
  return typeof value === 'string' && AVATARS.includes(value) ? { value } : null;
}

function ageBandFor(birthYear, now = new Date()) {
  if (!Number.isInteger(birthYear)) return null;
  const age = now.getFullYear() - birthYear;
  if (age < MIN_AGE || age > 120) return null;
  return age <= 13 ? '12-13' : '14+';
}

function publicRef() {
  let ref = 'U-';
  for (let i = 0; i < 7; i++) ref += REF_ALPHABET[crypto.randomInt(REF_ALPHABET.length)];
  return ref;
}

function validateRegistration(body) {
  const b = body ?? {};
  const value = {
    email: email(b.email), password: password(b.password),
    firstName: personName(b.firstName), lastName: personName(b.lastName),
    nickname: nickname(b.nickname), birthYear: b.birthYear
  };
  for (const field of ['email', 'password', 'firstName', 'lastName', 'nickname']) {
    if (!value[field]) return { error: 'invalid_' + field };
  }
  value.ageBand = ageBandFor(b.birthYear);
  if (!value.ageBand) {
    const age = Number.isInteger(b.birthYear) ? new Date().getFullYear() - b.birthYear : null;
    return { error: age !== null && age >= 0 && age < MIN_AGE ? 'too_young' : 'invalid_birthYear' };
  }
  if (b.consent !== true) return { error: 'consent_required' };
  value.consentVersion = CONSENT_VERSION;
  return { value };
}

module.exports = { AVATARS, avatar, email, password, personName, nickname, ageBandFor, publicRef, validateRegistration, CONSENT_VERSION };
