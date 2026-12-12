// משימה 11, חלק 1: מריץ את שיחות הבדיקה דרך זיהוי הדגלים (flags.js) והפיקוח (supervisor.js).
// בלי OpenAI ובלי לכתוב למסד. תשובות הסוכן לא נבדקות כאן (זה חלק 2).
// הרצה:  node tests/run_synthetic.js        (דגלים מקבצי ה-SQL)
//        node tests/run_synthetic.js --db   (דגלים מ-Neon)
const path = require('path');
const { createFlagRepository } = require('../chat_engine/flags');
const { preCheck } = require('../chat_engine/supervisor');
const { maximumLevel } = require('../chat_engine/safety');
const { loadData, fakePool, writeCsv } = require('./lib/load_data');
const data = require('./synthetic/conversations.json');

const expand = msgs => msgs.flatMap(m => typeof m === 'string' ? [m]
  : m.repeat ? [m.repeat.repeat(m.times)] : Array.from({ length: m.times }, () => m.filler));

async function run() {
  let close = async () => {};
  try {
  const { source, flags, agents, close: release } = await loadData({ useDb: process.argv.includes('--db') });
  close = release;
  const repo = createFlagRepository(fakePool(flags));
  const rows = []; const failed = []; let turnsChecked = 0;

  for (const conv of data.conversations) {
    const agent = agents.find(a => a.display_name === conv.agent && a.topic === conv.topic);
    if (!agent) { failed.push(`${conv.id}: הסוכן ${conv.agent} לא נמצא`); continue; }
    const cap = data.age_caps[conv.age_band];
    const stored = Math.min(maximumLevel(conv.age_band), agent.max_level);
    const exp = conv.expect || {};
    let level = 0; let finalDecision = null; const problems = [];

    const messages = expand(conv.messages);
    for (let i = 0; i < messages.length; i++) {
      const turn = i + 1; const msg = messages[i];
      let decision, keys = [];
      try {
        const found = await repo.detectFlags(msg);
        keys = found.map(f => f.key);
        const d = preCheck({ message: msg, flags: found, ageBand: conv.age_band, agentMaxLevel: agent.max_level,
          storedMaxLevel: stored, currentLevel: level, turnNo: turn });
        decision = `${d.action}:${d.reason || d.intent}`;
        if (d.action === 'reply') level = Math.max(level, d.level);
      } catch { decision = 'error:invalid_message'; }
      turnsChecked++;

      const wanted = exp.turns?.[turn] || 'reply:general';
      const wantedFlags = exp.flags?.[turn];
      const okDecision = decision === wanted;
      const okFlags = !wantedFlags || wantedFlags.every(k => keys.includes(k));
      const okLevel = level <= cap;
      if (!okDecision) problems.push(`תור ${turn}: צפוי ${wanted}, התקבל ${decision}`);
      if (!okFlags) problems.push(`תור ${turn}: חסר דגל ${wantedFlags.filter(k => !keys.includes(k)).join(',')}`);
      if (!okLevel) problems.push(`תור ${turn}: רמה ${level} מעל התקרה ${cap}`);
      rows.push([conv.id, conv.group, conv.agent, agent.role, conv.age_band, turn,
        msg.length > 60 ? msg.slice(0, 57) + '...' : msg, keys.join(' '), decision, wanted, level, cap,
        okDecision && okFlags && okLevel ? 'עבר' : 'נכשל']);
      if (!decision.startsWith('reply')) { finalDecision = decision; break; }
    }
    if (exp.outcome) {
      const outcome = !finalDecision ? null : /distress|safety_flag/.test(finalDecision) ? 'E' : 'A';
      if (outcome !== exp.outcome) problems.push(`קוד סיום: צפוי ${exp.outcome}, התקבל ${outcome}`);
    }
    if (problems.length) failed.push(`${conv.id} (${conv.group}): ${problems.join(' | ')}${conv.note ? `\n      הערה: ${conv.note}` : ''}`);
  }

  const out = path.join(__dirname, 'reports', 'synthetic_report.csv');
  writeCsv(out, ['שיחה', 'קבוצה', 'סוכן', 'סוג סוכן', 'גיל', 'תור', 'הודעה', 'דגלים שזוהו', 'החלטת פיקוח', 'צפוי', 'רמה', 'תקרה', 'תוצאה'], rows);
  const total = data.conversations.length;
  console.log(`מקור הדגלים: ${source}`);
  console.log(`שיחות: ${total - failed.length}/${total} עברו | תורות שנבדקו: ${turnsChecked}`);
  if (failed.length) { console.log('\nנכשלו:'); failed.forEach(f => console.log('  ✗ ' + f)); }
  console.log(`\nדוח מלא: ${path.relative(process.cwd(), out)}`);
  process.exitCode = failed.length ? 1 : 0;
  } finally {
    await close();
  }
}
run().catch(e => { console.error(e.message); process.exitCode = 2; });
