// הלוגו של SpotIt: דגל ורוד שנעוץ באות I, כמו "לזהות דגלים".
const FLAG = '#EFA3A3';

// הלוגו המלא (טקסט). מוט הדגל ממשיך את האות I כלפי מעלה, וממוקם יחסית אליה, כך שהוא נשאר במקום בכל גודל.
export function Wordmark({ size = 24, as: Tag = 'span', className = '' }) {
  return (
    <Tag className={`wordmark ${className}`} style={{ fontSize: size }} dir="ltr" aria-label="SpotIt">
      <span aria-hidden="true">Spot</span>
      <span className="wordmark-i" aria-hidden="true">
        I
        <svg className="wordmark-flag" viewBox="0 0 10 10" aria-hidden="true"><rect x="0" y="0" width="2.4" height="10.5" fill="currentColor" /><path d="M2.4 0 H10 L7.6 2.6 L10 5.2 H2.4 Z" fill={FLAG} /></svg>
      </span>
      <span aria-hidden="true">t</span>
    </Tag>
  );
}

// הסמל לבד (לסרגל ולאייקון של הדפדפן): מוט ודגל.
export function LogoMark({ size = 28, pole = '#FFFFFF' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="8" y="4" width="3" height="20" rx="1.5" fill={pole} />
      <path d="M11 5 H22 L18.5 9 L22 13 H11 Z" fill={FLAG} />
    </svg>
  );
}
