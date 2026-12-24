import { OUTCOMES, pct, num } from '../../lib/analytics';

// Core KPIs, outcome-code strip and learning line (print report).
export default function KpiTiles({ data }) {
  if (data.suppressed) {
    return <p className="alert alert-info">בטווח שנבחר יש פחות מ־5 משתמשות, ולכן המדדים המצטברים מוסתרים.</p>;
  }
  const tiles = [
    { v: num(data.chats), l: `שיחות (${data.users} משתמשות)`, tone: 'hobby' },
    { v: num(data.avgRedFlags), l: 'דגלים אדומים לשיחה', tone: 'red' },
    { v: num(data.avgGreenFlags), l: 'דגלים ירוקים לשיחה', tone: 'green' },
    { v: num(data.avgReactionTurns), l: 'תורות עד תגובה לדגל', tone: 'series' },
    { v: pct(data.reportRate), l: 'דיווח מתוך עצירות', tone: 'food' },
    { v: pct(data.selfShareRate), l: 'שיתוף פרטים ביוזמתה', tone: 'hobby' },
    { v: pct(data.overBlockingRate), l: 'חסימה מוגזמת (B2)', tone: 'series' },
    { v: pct(data.continuedAfterFlagRate), l: 'המשך אחרי דגל (D)', tone: 'red' }
  ];
  const l = data.learning;
  return (
    <>
      <div className="kpi-grid">
        {tiles.map(t => (
          <div key={t.l} className="kpi" style={{ background: `var(--c-${t.tone})`, color: `var(--c-${t.tone}-ink)` }}>
            <div className="kpi-v">{t.v}</div><div className="kpi-l">{t.l}</div>
          </div>
        ))}
      </div>
      <div className="outcomes" aria-label="התפלגות קודי סיום">
        {data.outcomes.map(o => (
          <span key={o.code} className="tag" style={{ background: `var(--c-${OUTCOMES[o.code]?.tone || 'hobby'})`, color: `var(--c-${OUTCOMES[o.code]?.tone || 'hobby'}-ink)` }}
            title={OUTCOMES[o.code]?.label}>
            {o.code} · {OUTCOMES[o.code]?.label} · {o.rate}%
          </span>
        ))}
      </div>
      <p className="learning-line">
        {l?.suppressed
          ? `למידה לאורך זמן: עוד אין מספיק נתונים (נדרשות לפחות 5 משתמשות עם 4 תגובות לדגל או יותר).`
          : l.delta > 0
            ? `למידה: זמן התגובה ירד מ־${l.first} ל־${l.second} תורות, בין החצי הראשון לשני של השיחות (${l.users} משתמשות).`
            : `למידה: אין שיפור בזמן התגובה (${l.first} מול ${l.second} תורות, ${l.users} משתמשות).`}
      </p>
    </>
  );
}
