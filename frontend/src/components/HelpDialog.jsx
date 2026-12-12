import Modal from './Modal';
import { he } from '../i18n/he';

export default function HelpDialog({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={he.help.title}>
      <p style={{ marginBottom: 'var(--sp-4)' }}>{he.help.intro}</p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 'var(--sp-2)' }}>
        {he.help.lines.map(l => (
          <li key={l.phone} className="card" style={{ padding: 'var(--sp-3) var(--sp-4)', display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
            <a href={`tel:${l.phone}`} className="btn btn-danger btn-sm" style={{ textDecoration: 'none', minWidth: 64 }} aria-label={`חיוג ל-${l.phone}`}>{l.phone}</a>
            <div>
              <div style={{ fontWeight: 500 }}>{l.name}</div>
              {l.note && <div className="hint">{l.note}</div>}
            </div>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 'var(--sp-4)', textAlign: 'left' }}>
        <button className="btn btn-primary" onClick={onClose}>{he.help.close}</button>
      </div>
    </Modal>
  );
}
