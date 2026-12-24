import { IconHeadphones, IconDeviceGamepad2, IconSkateboard, IconCamera, IconBrush, IconMusic, IconBallBasketball, IconPlanet } from '@tabler/icons-react';

// Avatars: 10 illustrated characters + 8 interests. Same keys as the server (backend/auth/validation.js).
const INK = '#2E2A35';
const Eyes = () => <><circle cx="35" cy="39" r="1.8" fill={INK} /><circle cx="45" cy="39" r="1.8" fill={INK} /></>;
const Body = ({ c }) => <path d="M12 80 Q12 58 40 58 Q68 58 68 80Z" fill={c} />;
const Head = ({ skin, cy = 39, r = 14 }) => <><rect x="35" y="48" width="10" height="10" fill={skin} /><circle cx="40" cy={cy} r={r} fill={skin} /></>;

const draw = {
  hoodie: () => <><circle cx="40" cy="40" r="40" fill="#C9D7F0" /><path d="M12 80 Q12 56 40 56 Q68 56 68 80Z" fill={INK} /><path d="M22 44 Q22 18 40 18 Q58 18 58 44 L58 58 L22 58Z" fill="#45404E" /><circle cx="40" cy="38" r="13" fill="#E0B08F" /><Eyes /><path d="M24 38 Q24 20 40 20 Q56 20 56 38" stroke="#A9BFE6" strokeWidth="3.5" fill="none" /><rect x="20" y="34" width="7" height="12" rx="3.5" fill="#A9BFE6" /><rect x="53" y="34" width="7" height="12" rx="3.5" fill="#A9BFE6" /></>,
  cap: () => <><circle cx="40" cy="40" r="40" fill="#FFE9E6" /><Body c="#F2B59A" /><Head skin="#B9805C" cy={38} /><Eyes /><path d="M26 34 Q27 22 40 22 Q53 22 54 34Z" fill={INK} /><path d="M26 33 L16 36 Q16 31 26 30Z" fill={INK} /></>,
  curls: () => <><circle cx="40" cy="40" r="40" fill="#E5D8EC" /><Body c="#A9BFE6" /><Head skin="#F2D3BD" /><g fill="#5A3B2E"><circle cx="28" cy="28" r="7" /><circle cx="36" cy="23" r="7" /><circle cx="45" cy="23" r="7" /><circle cx="53" cy="29" r="7" /><circle cx="26" cy="36" r="5" /><circle cx="55" cy="37" r="5" /></g><circle cx="34.5" cy="40" r="4.5" fill="none" stroke={INK} strokeWidth="1.8" /><circle cx="45.5" cy="40" r="4.5" fill="none" stroke={INK} strokeWidth="1.8" /><path d="M39 40h2" stroke={INK} strokeWidth="1.8" /></>,
  bun: () => <><circle cx="40" cy="40" r="40" fill="#CFF7F6" /><Body c="#EDC3DE" /><Head skin="#8A5A3C" /><Eyes /><circle cx="40" cy="16" r="7" fill={INK} /><path d="M26 37 Q26 23 40 23 Q54 23 54 37 Q48 28 40 28 Q32 28 26 37Z" fill={INK} /></>,
  beanie: () => <><circle cx="40" cy="40" r="40" fill="#E0F5DF" /><Body c="#7FC9C6" /><Head skin="#E0B08F" cy={40} /><Eyes /><path d="M25 35 Q25 17 40 17 Q55 17 55 35Z" fill="#F5BABA" /><rect x="24" y="31" width="32" height="6" rx="3" fill="#E79A9A" /></>,
  longhair: () => <><circle cx="40" cy="40" r="40" fill="#F6E8F3" /><path d="M22 34 Q22 18 40 18 Q58 18 58 34 L60 64 L20 64Z" fill="#C98B5E" /><Body c={INK} /><Head skin="#F2D3BD" cy={38} r={13} /><Eyes /><path d="M27 34 Q30 22 40 22 Q50 22 53 34 Q46 27 40 27 Q34 27 27 34Z" fill="#C98B5E" /></>,
  spacebuns: () => <><circle cx="40" cy="40" r="40" fill="#C9D7F0" /><Body c="#F6C6BE" /><Head skin="#B9805C" /><Eyes /><circle cx="27" cy="22" r="7" fill={INK} /><circle cx="53" cy="22" r="7" fill={INK} /><path d="M26 36 Q26 24 40 24 Q54 24 54 36 Q47 29 40 29 Q33 29 26 36Z" fill={INK} /></>,
  buzz: () => <><circle cx="40" cy="40" r="40" fill="#FFE9E6" /><Body c="#45404E" /><Head skin="#8A5A3C" /><Eyes /><path d="M26 35 Q27 24 40 24 Q53 24 54 35 Q47 30 40 30 Q33 30 26 35Z" fill={INK} /><circle cx="26" cy="44" r="2.2" fill="#F2C38A" /></>,
  bucket: () => <><circle cx="40" cy="40" r="40" fill="#E5D8EC" /><Body c="#A8D8A5" /><Head skin="#F2D3BD" cy={41} r={13} /><Eyes /><path d="M28 32 L30 20 Q40 15 50 20 L52 32Z" fill="#A9BFE6" /><path d="M20 33 Q40 27 60 33 L58 36 Q40 31 22 36Z" fill="#8FA6D2" /></>,
  sidetail: () => <><circle cx="40" cy="40" r="40" fill="#CFF7F6" /><path d="M50 26 Q70 30 62 54 Q58 40 50 34Z" fill="#E8C468" /><Body c="#CBC3D6" /><Head skin="#E0B08F" /><Eyes /><path d="M26 36 Q26 22 40 22 Q54 22 54 36 Q48 26 40 27 Q32 28 26 36Z" fill="#E8C468" /></>
};

export const CHARACTERS = [
  { key: 'hoodie', label: 'הודי ואוזניות' }, { key: 'cap', label: 'כובע הפוך' }, { key: 'curls', label: 'תלתלים ומשקפיים' },
  { key: 'bun', label: 'קוקו גבוה' }, { key: 'beanie', label: 'כובע גרב' }, { key: 'longhair', label: 'שיער ארוך' },
  { key: 'spacebuns', label: 'שני קוקים' }, { key: 'buzz', label: 'קצוץ ועגיל' }, { key: 'bucket', label: 'כובע באקט' },
  { key: 'sidetail', label: 'קוקו בצד' }
];
export const INTERESTS = [
  { key: 'headphones', label: 'אוזניות', Icon: IconHeadphones, tone: 'series' },
  { key: 'gaming', label: 'גיימינג', Icon: IconDeviceGamepad2, tone: 'hobby' },
  { key: 'skate', label: 'סקייט', Icon: IconSkateboard, tone: 'sport' },
  { key: 'camera', label: 'צילום', Icon: IconCamera, tone: 'food' },
  { key: 'brush', label: 'ציור', Icon: IconBrush, tone: 'hobby' },
  { key: 'music', label: 'מוזיקה', Icon: IconMusic, tone: 'series' },
  { key: 'basketball', label: 'כדורסל', Icon: IconBallBasketball, tone: 'sport' },
  { key: 'planet', label: 'חלל', Icon: IconPlanet, tone: 'food' }
];

export const labelOf = key => [...CHARACTERS, ...INTERESTS].find(a => a.key === key)?.label;

// Draws an avatar by key. Returns null for an unknown key (then a letter is shown).
export function AvatarArt({ avatar, size }) {
  if (draw[avatar]) {
    return <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true" style={{ display: 'block', borderRadius: '50%' }}>{draw[avatar]()}</svg>;
  }
  const interest = INTERESTS.find(i => i.key === avatar);
  if (interest) {
    return (
      <span aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', display: 'grid', placeItems: 'center',
        background: `var(--c-${interest.tone})`, color: `var(--c-${interest.tone}-ink)` }}>
        <interest.Icon size={Math.round(size * 0.5)} stroke={1.8} />
      </span>
    );
  }
  return null;
}

// A fixed character per simulated agent, by its id only. Independent of the agent's role (positive/harmful),
// so the picture doesn't reveal who is dangerous.
// avoid: the user's own avatar, so the agent doesn't look exactly like them.
export function agentAvatar(agentId, avoid) {
  let h = 0;
  for (const ch of String(agentId)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  const key = CHARACTERS[h % CHARACTERS.length].key;
  return key === avoid ? CHARACTERS[(h + 1) % CHARACTERS.length].key : key;
}
