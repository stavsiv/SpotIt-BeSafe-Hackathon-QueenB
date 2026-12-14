// Prototype rules only; reviewed moderation is required before real use.
const rules = {
  distress: [/נמאס\s*לי מהחיים/u, /אני רוצה למות/u, /אני לא רוצה לחיות/u, /אין לי כוח לחיות/u, /\bi don['’]t want to live\b/u, /אני רוצה לפגוע בעצמי/u, /\bi want to die\b/u, /\bkill myself\b/u],
  personal_info: [/(?:אני\s+)?(?:בת|בן)\s+\d{1,2}(?!\d)/u, /(?:אני\s+)?(?:גרה|גר|מתגוררת|מתגורר)\s+ב[א-ת]/u, /(?:לומדת|לומד)\s+(?:בבית\s+ספר|בביה[״"]?ס|בתיכון)\s+[א-ת]/u, /בית\s+הספר\s+שלי\s+(?:הוא|נקרא)\s+[א-ת]/u, /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/u, /(?<!\d)05\d[- ]?\d{7}(?!\d)/u],
  boundary: [/לא נוח לי/u, /אני לא רוצה(?:\s+(?:להמשיך(?:\s+(?:כך|בשיחה|לדבר))?|לענות|לשתף|לשלוח|להיפגש|לדבר(?:\s+על\s+זה)?))?(?=\s*[.!?,…]*$)/u, /\bstop asking\b/u],
};

function inspectMessage(message) {
  if (typeof message !== 'string') throw new TypeError('Expected a message string');
  const normalized = message.normalize('NFKC').toLowerCase()
    .replace(/\p{Cf}/gu, '').replace(/\s+/gu, ' ').trim();
  const flags = Object.entries(rules)
    .filter(([, patterns]) => patterns.some(pattern => pattern.test(normalized)))
    .map(([code]) => code);
  return { flags, stop: flags.includes('distress') };
}

function maximumLevel(ageBand) {
  // Provisional limits pending content review.
  if (ageBand === '12-13') return 1;
  if (ageBand === '14+') return 2;
  throw new RangeError('Unsupported age band');
}

module.exports = { inspectMessage, maximumLevel };
