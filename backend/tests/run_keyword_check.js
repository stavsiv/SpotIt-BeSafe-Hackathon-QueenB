// משימה 11, חלק 3: בודק את דיוק מילות המפתח מול תיוג ידני.
// הרצה:  node tests/run_keyword_check.js        (מילות מפתח מקבצי ה-SQL)
//        node tests/run_keyword_check.js --db   (מילות מפתח מ-Neon)
const path = require('path');
const { createFlagRepository } = require('../chat_engine/flags');
const { loadData, fakePool, writeCsv } = require('./lib/load_data');
const data = require('./keywords/labeled_messages.json');

async function run() {
  let close = async () => {};
  try {
  const { source, flags, close: release } = await loadData({ useDb: process.argv.includes('--db') });
  close = release;
  const repo = createFlagRepository(fakePool(flags));
  const stats = {}; const s = k => (stats[k] ??= { tp: 0, fn: 0, fp: 0 });
  const rows = []; const misses = []; const falseAlarms = [];

  for (const m of data.messages) {
    const found = (await repo.detectFlags(m.text)).map(f => f.key);
    const fn = m.expected.filter(k => !found.includes(k));
    const fp = found.filter(k => !m.expected.includes(k));
    m.expected.filter(k => found.includes(k)).forEach(k => s(k).tp++);
    fn.forEach(k => { s(k).fn++; misses.push(`[${k}] "${m.text}"${m.note ? ` (${m.note})` : ''}`); });
    fp.forEach(k => { s(k).fp++; falseAlarms.push(`[${k}] "${m.text}"${m.note ? ` (${m.note})` : ''}`); });
    const result = !fn.length && !fp.length ? 'תקין' : [fn.length && 'החמצה', fp.length && 'התרעת שווא'].filter(Boolean).join(' + ');
    rows.push([m.text, m.sender, m.expected.join(' ') || '-', found.join(' ') || '-', result, m.note || '']);
  }

  const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
  const table = Object.entries(stats).sort().map(([k, v]) =>
    [k, flags.find(f => f.key === k)?.kind, v.tp, v.fn, v.fp, pct(v.tp, v.tp + v.fn), pct(v.tp, v.tp + v.fp)]);
  const out = path.join(__dirname, 'reports');
  writeCsv(path.join(out, 'keyword_messages.csv'), ['הודעה', 'שולח', 'צפוי', 'זוהה', 'תוצאה', 'הערה'], rows);
  writeCsv(path.join(out, 'keyword_summary.csv'), ['דגל', 'סוג', 'זוהו נכון', 'הוחמצו', 'התרעות שווא', 'כיסוי (recall)', 'דיוק (precision)'], table);

  const ok = rows.filter(r => r[4] === 'תקין').length;
  console.log(`מקור מילות המפתח: ${source}`);
  console.log(`הודעות: ${ok}/${rows.length} תקינות\n`);
  console.log('דגל                 | נכון | הוחמץ | שווא | כיסוי | דיוק');
  table.forEach(r => console.log(`${r[0].padEnd(20)} | ${String(r[2]).padStart(4)} | ${String(r[3]).padStart(5)} | ${String(r[4]).padStart(4)} | ${r[5].padStart(5)} | ${r[6]}`));
  if (misses.length) { console.log('\nהחמצות (היה צריך לזהות):'); misses.forEach(x => console.log('  - ' + x)); }
  if (falseAlarms.length) { console.log('\nהתרעות שווא (זוהה בלי סיבה):'); falseAlarms.forEach(x => console.log('  - ' + x)); }
  console.log(`\nדוחות: tests/reports/keyword_messages.csv, tests/reports/keyword_summary.csv`);
  process.exitCode = misses.length || falseAlarms.length ? 1 : 0;
  } finally {
    await close();
  }
}
run().catch(e => { console.error(e.message); process.exitCode = 2; });
