import { IconFilterOff } from '@tabler/icons-react';
import { TOPICS, ORDER } from '../../lib/topics';

// Filters: date range, age and topic.
export default function FiltersBar({ value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  const active = Object.values(value).filter(Boolean).length;
  const clear = () => onChange(Object.fromEntries(Object.keys(value).map(k => [k, ''])));
  return (
    <div className="filters" role="group" aria-label="סינון">
      <label>מתאריך<input type="date" className="input" value={value.from} onChange={e => set('from', e.target.value)} /></label>
      <label>עד תאריך<input type="date" className="input" value={value.to} onChange={e => set('to', e.target.value)} /></label>
      <label>גיל
        <select className="input" value={value.ageBand} onChange={e => set('ageBand', e.target.value)}>
          <option value="">כל הגילאים</option><option value="12-13">12 עד 13</option><option value="14+">14 ומעלה</option>
        </select>
      </label>
      <label>נושא
        <select className="input" value={value.topic} onChange={e => set('topic', e.target.value)}>
          <option value="">כל הנושאים</option>
          {ORDER.map(id => <option key={id} value={id}>{TOPICS[id].name}</option>)}
        </select>
      </label>
      <button type="button" className="btn btn-ghost btn-sm filters-clear" onClick={clear} disabled={!active}
        aria-label={active ? `ניקוי הסינון (${active} פעילים)` : 'אין סינון פעיל'}>
        <IconFilterOff size={16} aria-hidden="true" />ניקוי סינון{active ? ` (${active})` : ''}
      </button>
    </div>
  );
}
