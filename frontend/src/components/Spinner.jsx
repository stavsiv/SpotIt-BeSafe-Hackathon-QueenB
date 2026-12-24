import { Wordmark } from './Logo';

const LENS = '#A9BFE6';

// SpotIt loader: the logo magnifier "searches" in a circle inside a spinning ring.
// full: full-screen loader between screens, with the full logo. Without full: a small in-panel spinner.
export default function Spinner({ label = 'טוען...', size = 56, full = false }) {
  return (
    <div className={`spinner ${full ? 'spinner-full' : ''}`} role="status" aria-live="polite">
      <div className="spinner-mark" style={{ width: size, height: size }} aria-hidden="true">
        <svg className="spinner-ring" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r="25" fill="none" stroke="var(--c-accent)" strokeOpacity=".45" strokeWidth="3" />
          <path d="M28 3 A25 25 0 0 1 53 28" fill="none" stroke="#7F98CF" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
        <svg className="spinner-lens" viewBox="0 0 28 28">
          <circle cx="12" cy="12" r="7" fill="none" stroke={LENS} strokeWidth="3.5" />
          <path d="M17 17 L23 23" stroke="var(--c-ink)" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </div>
      {full && <Wordmark size={26} />}
      <span className="spinner-label">{label}</span>
    </div>
  );
}
