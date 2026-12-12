// טוען את הדגלים והסוכנים לבדיקות.
// ברירת מחדל: מקבצי ה-SQL בתיקייה db (בלי חיבור למסד).
// עם --db: מהמסד ב-Neon, לפי DATABASE_URL שב-.env.
const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', '..', 'db');
const read = f => fs.readFileSync(path.join(DB_DIR, f), 'utf8');

function flagsFromSql() {
  const rows = [];
  const seed = read('002_seed_flags.sql');
  const re = /\((\d+),'(\w+)','(\w+)','([^']*)','([^']*)',(\d+),'(\[[^\]]*\])'::jsonb\)/g;
  for (const m of seed.matchAll(re)) {
    rows.push({ id: +m[1], key: m[2], kind: m[3], name_he: m[4], tip_he: m[5], severity: +m[6], keywords: JSON.parse(m[7]) });
  }
  // קבצי עדכון (004 ואילך) דורסים את מילות המפתח, לפי סדר המספרים.
  const updates = fs.readdirSync(DB_DIR).filter(f => /^\d+_update_flag_keywords\.sql$/.test(f)).sort();
  for (const f of updates) {
    for (const m of read(f).matchAll(/keywords = '(\[[\s\S]*?\])'::jsonb[\s\S]*?WHERE key = '(\w+)'/g)) {
      const row = rows.find(r => r.key === m[2]);
      if (row) row.keywords = JSON.parse(m[1]);
    }
  }
  if (!rows.length) throw new Error('No flags found in db/002_seed_flags.sql');
  return rows;
}

function agentsFromSql() {
  const re = /\('([^']+)','(\w+)','(\w+)',(?:'(\w+)'|NULL),'[^']*',(\d+),(true|false)\)/g;
  return [...read('003_seed_agents.sql').matchAll(re)].map(m => ({
    display_name: m[1], topic: m[2], role: m[3], tactic: m[4] || null, max_level: +m[5], is_active: m[6] === 'true'
  }));
}

async function loadData({ useDb }) {
  if (!useDb) return { source: 'sql files', flags: flagsFromSql(), agents: agentsFromSql(), close: async () => {} };
  require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
  const { createPool } = require('../../chat_engine/db');
  const pool = createPool();
  try {
    const flags = (await pool.query('SELECT id, key, kind, name_he, tip_he, severity, keywords FROM flag_types WHERE is_active ORDER BY id')).rows;
    const agents = (await pool.query('SELECT display_name, topic, role, tactic, max_level, is_active FROM agents')).rows;
    return { source: 'Neon (DATABASE_URL)', flags, agents, close: () => pool.end() };
  } catch (error) {
    await pool.end();
    throw error;
  }
}

// מאגר דגלים מדומה עבור flags.js: מחזיר את השורות בלי לגשת למסד.
const fakePool = flags => ({ query: async () => ({ rows: flags }) });

function writeCsv(file, header, rows) {
  const esc = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const body = [header, ...rows].map(r => r.map(esc).join(',')).join('\r\n');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, '﻿' + body, 'utf8'); // BOM כדי שאקסל יציג עברית
}

module.exports = { loadData, fakePool, writeCsv };
