import { useId } from 'react';
import { IconInfoCircle } from '@tabler/icons-react';

// Info icon with an explanation. Opens on hover, keyboard focus or tap.
export function InfoTip({ text, align = 'start' }) {
  const id = useId();
  return (
    <span className={`tipwrap info-tip tip-${align}`}>
      <button type="button" className="info-btn" aria-label="מה רואים כאן?" aria-describedby={id}>
        <IconInfoCircle size={17} aria-hidden="true" />
      </button>
      <span role="tooltip" id={id} className="tip">{text}</span>
    </span>
  );
}

// Dashboard card: title, info icon, side controls and content.
export default function Panel({ icon: Icon, title, info, tools, className = '', children }) {
  return (
    <section className={`card opd-panel ${className}`}>
      <header className="opd-panel-head">
        <h2 className="opd-panel-title">
          {Icon && <span className="opd-panel-icon"><Icon size={17} aria-hidden="true" /></span>}
          {title}
          {info && <InfoTip text={info} />}
        </h2>
        {tools && <div className="opd-panel-tools">{tools}</div>}
      </header>
      {children}
    </section>
  );
}
