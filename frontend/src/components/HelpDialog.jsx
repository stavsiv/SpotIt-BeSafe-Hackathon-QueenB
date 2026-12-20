import { IconPhone, IconExternalLink } from '@tabler/icons-react';
import Modal from './Modal';
import { he } from '../i18n/he';

const h = he.help;

export default function HelpDialog({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={h.title} wide>
      <p style={{ marginBottom: 'var(--sp-3)' }}>{h.intro}</p>
      <ul className="help-lines">
        {h.lines.map(l => (
          <li key={l.phone}>
            <a href={`tel:${l.phone}`} className="help-call" aria-label={`חיוג ל-${l.phone}: ${l.name}`}>
              <IconPhone size={16} aria-hidden="true" />{l.phone}
            </a>
            <span>{l.name}</span>
          </li>
        ))}
      </ul>

      <h3 className="help-subtitle">{h.stepsTitle}</h3>
      <ol className="help-steps">
        {h.steps.map(s => <li key={s}>{s}</li>)}
        <li>
          {h.imageStep}{' '}
          {h.imageLinks.map((l, i) => (
            <span key={l.name}>
              {i > 0 && ' או '}
              <a href={l.url} target="_blank" rel="noopener noreferrer">{l.name}<IconExternalLink size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginInlineStart: 2 }} /></a>
              {' '}({l.note})
            </span>
          ))}
        </li>
      </ol>

      <div style={{ marginTop: 'var(--sp-4)', textAlign: 'left' }}>
        <button className="btn btn-primary" onClick={onClose}>{h.close}</button>
      </div>
    </Modal>
  );
}
