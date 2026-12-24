import { IconPhone, IconExternalLink, IconBrandWhatsapp, IconMessageCircle } from '@tabler/icons-react';
import Modal from './Modal';
import { he } from '../i18n/he';

const h = he.help;
// wa.me needs an international number with no leading zero or dashes: 052-8451201 -> 972528451201
const waLink = n => `https://wa.me/972${n.replace(/\D/g, '').replace(/^0/, '')}`;

export default function HelpDialog({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={h.title} wide>
      <p style={{ marginBottom: 'var(--sp-3)' }}>{h.intro}</p>
      <ul className="help-lines">
        {h.lines.map(l => (
          <li key={l.name}>
            <div className="help-line-text">
              <strong>{l.name}</strong>
              <span className="help-hours">{l.hours}</span>
              {l.whatsappHours && <span className="help-hours">{l.whatsappHours}</span>}
              {l.whatsappNote && <span className="help-hours help-note">{l.whatsappNote}</span>}
            </div>
            <div className="help-actions">
              {l.phone && (
                <a href={`tel:${l.phone}`} className="help-call" aria-label={`${h.call(l.phone)}: ${l.name}`}>
                  <IconPhone size={16} aria-hidden="true" />{l.phone}
                </a>
              )}
              {l.whatsapp && (
                <a href={waLink(l.whatsapp)} target="_blank" rel="noopener noreferrer" className="help-wa" aria-label={`${h.whatsappLabel(l.whatsapp)}: ${l.name}`}>
                  <IconBrandWhatsapp size={16} aria-hidden="true" /><span dir="ltr">{l.whatsapp}</span>
                </a>
              )}
              {l.web && (
                <a href={l.web} target="_blank" rel="noopener noreferrer" className="help-wa" aria-label={`${h.webLabel}: ${l.name}`}>
                  <IconMessageCircle size={16} aria-hidden="true" />{h.webLabel}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="help-checked">{h.checkedNote}</p>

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
