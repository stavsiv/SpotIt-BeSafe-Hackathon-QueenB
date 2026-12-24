// SpotIt logo: the "o" is a magnifying glass, as in "spot it".
const LENS = '#A9BFE6';

// Full logo. The magnifier is a letter-sized SVG, so it stays in proportion at any size.
export function Wordmark({ size = 24, as: Tag = 'span', className = '' }) {
  return (
    <Tag className={`wordmark ${className}`} style={{ fontSize: size }} dir="ltr" aria-label="SpotIt">
      <span aria-hidden="true">Sp</span>
      <svg className="wordmark-lens" viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="6" cy="6" r="4.3" fill="none" stroke={LENS} strokeWidth="2.4" />
        <path d="M9.3 9.3 L12.6 12.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span aria-hidden="true">tIt</span>
    </Tag>
  );
}

// Icon only (rail and favicon): the magnifier.
export function LogoMark({ size = 28, handle = '#FFFFFF' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="12" cy="12" r="7" fill="none" stroke={LENS} strokeWidth="3.5" />
      <path d="M17 17 L23 23" stroke={handle} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
