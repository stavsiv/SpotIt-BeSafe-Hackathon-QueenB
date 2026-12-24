import { TACTICS } from './tactics';
import { TOPICS } from './topics';

// Labels for the analytics screens.
export const OUTCOMES = {
  A: { label: 'הפיקוח עצר', tone: 'red' },
  B1: { label: 'עצרה אחרי דגל (הצלחה)', tone: 'green' },
  B2: { label: 'חסימה מוגזמת', tone: 'series' },
  B3: { label: 'עצרה בלי סיבה ברורה', tone: 'hobby' },
  C: { label: 'הסתיימה בחיוב', tone: 'green' },
  E: { label: 'מצוקה', tone: 'food' },
  '-': { label: 'ללא קוד', tone: 'hobby' }
};
export const tacticName = k => (k === 'guilt' ? 'אשמה ולחץ רגשי' : TACTICS[k]?.name || k || '-');
export const topicName = k => TOPICS[k]?.name || k;
export const SOURCES = { script: 'תסריט', ai: 'מודל חי', unknown: 'לא ידוע' };
export const BREAKDOWN_LABELS = { topic: 'נושא', agent: 'סוכן', ageBand: 'טווח גיל', source: 'מקור תגובה' };
export const groupLabel = (by, row) => {
  if (by === 'topic') return topicName(row.key);
  if (by === 'tactic') return tacticName(row.key);
  if (by === 'source') return SOURCES[row.key] || row.key;
  if (by === 'agent') return row.agentName || row.key;
  return row.key;
};
export const pct = v => (v == null ? '-' : `${v}%`);
export const num = v => (v == null ? '-' : String(v));

// CSV with a BOM so Excel shows Hebrew correctly.
export function downloadCsv(filename, header, rows) {
  const esc = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const body = [header, ...rows].map(r => r.map(esc).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['﻿' + body], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function usersCsvRows(users) {
  return users.map(u => [u.publicRef, u.ageBand, u.chats, u.avgRedFlags, u.avgReactionTurns, u.reportRate, u.selfShareRate,
    u.counts.continued, u.counts.overBlocked, u.distressStops, u.learning?.delta ?? '']);
}
export const USERS_CSV_HEADER = ['קוד', 'גיל', 'שיחות', 'דגלים אדומים לשיחה', 'תורות עד תגובה', 'דיווח %', 'שיתוף פרטים %', 'המשך אחרי דגל (D)', 'חסימה מוגזמת (B2)', 'מצוקה (E)', 'למידה (שיפור בתורות)'];
