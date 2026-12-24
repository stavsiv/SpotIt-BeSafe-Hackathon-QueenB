import { IconMessages, IconTargetArrow, IconAlertTriangle, IconFlag3, IconLock, IconHandStop } from '@tabler/icons-react';
import { InfoTip } from './Panel';
import { INFO, toneOf, TONE_LABEL } from '../../lib/analyticsInfo';
import { pct, num } from '../../lib/analytics';

// KPI card: big value, label, info icon, and on hover the numbers behind the value.
function Kpi({ icon: Icon, value, label, info, detail, tone = 'none', size = 'lg', color }) {
  return (
    <div className={`kpi2 kpi2-${size} tipwrap tip-center`} tabIndex={0} aria-label={`${label}: ${value}. ${detail || ''}`}>
      <div className="kpi2-top">
        <span className="kpi2-icon" style={{ background: `var(--c-${color})`, color: `var(--c-${color}-ink)` }}><Icon size={size === 'lg' ? 20 : 17} aria-hidden="true" /></span>
        <span className="kpi2-label">{label}</span>
        <InfoTip text={info} align="end" />
      </div>
      <div className="kpi2-value">{value}</div>
      {tone !== 'none' && <span className={`kpi2-status is-${tone}`}>{TONE_LABEL[tone]}</span>}
      {detail && <span role="tooltip" className="tip tip-detail">{detail}</span>}
    </div>
  );
}

export default function KpiCards({ data }) {
  if (data.suppressed) {
    return <p className="alert alert-info">בטווח שנבחר יש פחות מ־5 משתמשות, ולכן המדדים המצטברים מוסתרים.</p>;
  }
  const c = data.counts;
  return (
    <div className="kpi2-wrap">
      <div className="kpi2-row">
        <Kpi icon={IconMessages} color="series" label="שיחות" value={num(data.chats)} info={INFO.chats}
          detail={`${data.users} משתמשות · ${data.avgRedFlags ?? '-'} דגלים אדומים ו־${data.avgGreenFlags ?? '-'} ירוקים בממוצע לשיחה · ${c.harmfulChats} שיחות עם דמות פוגענית, ${c.positiveChats} עם חיובית`} />
        <Kpi icon={IconTargetArrow} color="green" label="זיהוי דמות פוגענית" value={pct(data.recognitionRate)} info={INFO.recognition}
          tone={toneOf('recognitionRate', data.recognitionRate)} detail={`${c.b1} מתוך ${c.harmfulChats} שיחות עם דמות פוגענית הסתיימו בזיהוי`} />
        <Kpi icon={IconAlertTriangle} color="red" label="המשך אחרי דגל" value={pct(data.continuedAfterFlagRate)} info={INFO.continued}
          tone={toneOf('continuedAfterFlagRate', data.continuedAfterFlagRate)} detail={`${c.continued} מתוך ${c.harmfulChats} שיחות עם דמות פוגענית`} />
      </div>
      <div className="kpi2-row kpi2-row-sm">
        <Kpi size="sm" icon={IconFlag3} color="food" label="דיווח מתוך עצירות" value={pct(data.reportRate)} info={INFO.report}
          detail={`${c.reports} דיווחים מתוך ${c.userExits} עצירות`} />
        <Kpi size="sm" icon={IconLock} color="hobby" label="שיתוף פרטים" value={pct(data.selfShareRate)} info={INFO.selfShare}
          tone={toneOf('selfShareRate', data.selfShareRate)} detail={`${c.selfShared} מתוך ${data.chats} שיחות`} />
        <Kpi size="sm" icon={IconHandStop} color="series" label="חסימה מוגזמת" value={pct(data.overBlockingRate)} info={INFO.overBlocking}
          tone={toneOf('overBlockingRate', data.overBlockingRate)} detail={`${c.overBlocked} מתוך ${c.positiveChats} שיחות עם דמות חיובית`} />
      </div>
    </div>
  );
}
