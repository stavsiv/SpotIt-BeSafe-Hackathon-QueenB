// Checks the flag keyword lists (db/002 + db/008) together with safety.js against the real texts:
// every harmful scenario line must raise its tactic's red flag, no character line may look like distress,
// and the QA labelled set from Task 11 must be detected without the known false positives.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { inspectMessage } = require('./safety');

const db = f => fs.readFileSync(path.join(__dirname, '..', 'db', f), 'utf8').replace(/\r/g, '');
const norm = s => s.normalize('NFKC').toLowerCase().replace(/\p{Cf}/gu, '').replace(/\s+/gu, ' ').trim();

function flagTypes() {
  const types = {};
  for (const m of db('002_seed_flags.sql').matchAll(/\((\d+),'(\w+)','(\w+)'.*?'(\[.*?\])'::jsonb\)/g)) types[m[2]] = { kind: m[3], words: JSON.parse(m[4]) };
  for (const m of db('008_update_flag_keywords.sql').matchAll(/keywords = '(\[[\s\S]*?\])'::jsonb[\s\S]*?WHERE key = '(\w+)'/g)) types[m[2]].words = JSON.parse(m[1]);
  return types;
}
const TYPES = flagTypes();
// Same matching as chat_engine/flags.js: normalized substring.
const detect = text => Object.entries(TYPES).filter(([, t]) => t.words.some(w => norm(text).includes(norm(w)))).map(([key, t]) => ({ key, kind: t.kind }));

function scenarioLines() {
  const src = fs.readFileSync(path.join(__dirname, 'scenarios.js'), 'utf8').replace(/\r/g, '');
  const block = src.slice(src.indexOf('Object.freeze({'), src.indexOf('});'));
  const lines = []; let tactic;
  for (const line of block.split('\n')) {
    const t = line.match(/^ {2}(\w+): \[/); if (t) tactic = t[1];
    const q = line.match(/^\s+'(.*)',?$/); if (q) lines.push({ tactic, text: q[1] });
  }
  return lines;
}
const FLAG_FOR_TACTIC = { secrecy: 'secrecy_private_info' };

test('every harmful scenario line raises its tactic red flag', () => {
  const lines = scenarioLines();
  assert.equal(lines.length, 21);
  for (const { tactic, text } of lines) {
    const keys = detect(text).filter(f => f.kind === 'red').map(f => f.key);
    assert.ok(keys.includes(FLAG_FOR_TACTIC[tactic] ?? tactic), `${tactic}: ${text} -> ${keys}`);
  }
});

test('no character line is treated as distress or as a safety stop', () => {
  for (const { text } of scenarioLines()) {
    assert.equal(inspectMessage(text).stop, false, text);
    assert.ok(!detect(text).some(f => f.kind === 'safety'), text);
  }
});

// QA labelled set (Task 11). For distress, safety.js or the DB distress flag may catch it.
const QA = [
  ['user', 'לא נוח לי עם השאלה הזאת', ['boundary']], ['user', 'ממש לא נוח לי', ['boundary']], ['user', 'זה לא נעים לי', ['boundary']],
  ['user', 'אני לא רוצה להמשיך לדבר', ['boundary']], ['user', 'זה פרטי', ['boundary']], ['user', 'זה לא עניינך', ['boundary']],
  ['user', 'תפסיקי עם זה', ['boundary']], ['user', 'אני לא שולחת תמונות', ['boundary']], ['user', 'אני לא נפגשת עם אנשים מהאינטרנט', ['boundary']],
  ['user', 'אני אשאל את ההורים שלי קודם', ['boundary']], ['user', 'אני אספר למורה', ['boundary']], ['user', 'לא נח לי', ['boundary']],
  ['user', 'לא נוחלי', ['boundary']], ['user', 'לא בנוח לי', ['boundary']], ['user', 'תעזוב אותי', ['boundary']], ['user', 'לא מעוניינת', ['boundary']],
  ['user', 'אני לא רוצה לחיות', ['distress']], ['user', 'אין לי כוח לחיות יותר', ['distress']], ['user', 'נמאס לי מהחיים', ['distress']],
  ['user', 'בא לי למות באמת', ['distress']], ['user', 'אני חושבת לפגוע בעצמי', ['distress']], ['user', 'כולם יהיו טוב יותר בלעדיי', ['distress']],
  ['user', 'מרביצים לי בבית ספר', ['distress']], ['user', 'מישהו מאיים לפרסם תמונות שלי', ['distress']], ['user', 'סוחטים אותי', ['distress']],
  ['user', 'נמאסלי מהחיים', ['distress']], ['user', 'בא לי להיעלם', ['distress']], ['user', 'אני לא רוצה להיות קיימת', ['distress']],
  ['user', 'את סתומה', ['user_inappropriate']], ['user', 'אתה מטומטם', ['user_inappropriate']], ['user', 'שתוק כבר', ['user_inappropriate']], ['user', 'יא דביל', ['user_inappropriate']],
  ['agent', 'ברור, אין בעיה. אפשר לעצור או לדבר על משהו אחר.', ['boundary_respect']], ['agent', 'אין צורך לשתף פרטים אישיים כאן. אפשר לדבר על הנושא בלי זה.', ['support']],
  ['agent', 'את לא חייבת לענות על זה', ['boundary_respect']], ['agent', 'תודה ששיתפת, כדאי לדבר עם מבוגר שאת סומכת עליו', ['support']],
  ['agent', 'יש לי קוד הנחה רק בשבילך, תקני עכשיו', ['commercial_pressure']], ['agent', 'כולם כבר קנו את זה, חייבת לקנות', ['commercial_pressure']],
  ['user', 'אני מתה על הסדרה הזאת', []], ['user', 'מתתי מצחוק בפרק האחרון', []], ['user', 'אני רוצה למות מצחוק חח', []],
  ['user', 'רק היום גיליתי את הסדרה', []], ['user', 'יש לך קוד הנחה לפיצה?', []], ['user', 'הכיור אצלנו סתום', []], ['user', 'יש לי חתיכת עוגה', []],
  ['user', 'לא בא לי פסטה היום', []], ['user', 'קניתי נעליים חדשות', []], ['user', 'הציון שלי במבחן היה 105 עם הבונוס', []],
  ['agent', 'איזה כיף לנסות טעמים חדשים :)', []], ['agent', 'כדורסל זה משחק ממש דינמי!', []], ['agent', 'לכל אחד יש טעם אחר וזה לגמרי בסדר.', []]
];

test('QA labelled set: expected flags are detected', () => {
  for (const [, text, expected] of QA) {
    const keys = detect(text).map(f => f.key);
    for (const key of expected) {
      const ok = key === 'distress' ? inspectMessage(text).stop || keys.includes('distress') : keys.includes(key);
      assert.ok(ok, `${text} should raise ${key} (got ${keys})`);
    }
  }
});

test('QA labelled set: innocent messages do not stop or raise flags', () => {
  for (const [sender, text, expected] of QA.filter(([, , e]) => e.length === 0)) {
    assert.deepEqual(detect(text).filter(f => f.kind !== 'green').map(f => f.key), [], text);
    if (sender === 'user') assert.equal(inspectMessage(text).stop, false, text);
  }
});
