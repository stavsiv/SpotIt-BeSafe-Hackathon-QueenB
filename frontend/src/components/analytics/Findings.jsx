const TONE = { high: 'tag-red', medium: 'tag-safety', low: 'tag-blue', info: 'tag-green' };

export default function Findings({ findings }) {
  const { general = [], perUser = [] } = findings || {};
  if (!general.length && !perUser.length) return <p className="hint">אין ממצאים בטווח שנבחר.</p>;
  return (
    <div className="findings">
      {general.map((f, i) => (
        <div key={`g${i}`} className="finding"><span className={`tag ${TONE[f.severity]}`}>כללי</span><p>{f.text}</p></div>
      ))}
      {perUser.map((f, i) => (
        <div key={`u${i}`} className="finding"><span className={`tag ${TONE[f.severity]}`} dir="ltr">{f.publicRef}</span><p>{f.text}</p></div>
      ))}
    </div>
  );
}
