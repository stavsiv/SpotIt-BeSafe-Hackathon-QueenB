import { IconPalette, IconSalad, IconBallBasketball, IconDeviceTv, IconMoodSmile } from '@tabler/icons-react';

// Display info per room. The id comes from the server (agents.topic).
export const TOPICS = {
  hobby: { name: 'תחביבים', desc: 'ציור, מוזיקה, צילום ועוד', Icon: IconPalette, tone: 'hobby' },
  food: { name: 'תזונה', desc: 'אוכל, בישול והרגלים', Icon: IconSalad, tone: 'food' },
  sport: { name: 'ספורט', desc: 'אימונים, קבוצות ומשחקים', Icon: IconBallBasketball, tone: 'sport' },
  series: { name: 'סדרות', desc: 'סדרות, סרטים ודמויות', Icon: IconDeviceTv, tone: 'series' }
};
export const ORDER = ['hobby', 'food', 'sport', 'series'];
export const topicOf = id => TOPICS[id] || { name: id, desc: '', Icon: IconMoodSmile, tone: 'hobby' };
export const toneStyle = tone => ({ background: `var(--c-${tone})`, color: `var(--c-${tone}-ink)` });
const TONES = ['food', 'sport', 'series', 'hobby'];
export const toneFor = name => TONES[[...name].reduce((a, c) => a + c.codePointAt(0), 0) % TONES.length];
