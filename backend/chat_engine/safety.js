// Prototype rules only; reviewed moderation is required before real use with minors.
// Keyword rules are one signal, not a classifier: research on youth messages shows most
// "I want to die" phrasing is hyperbole, while real risk is specific and in the present tense
// (Ali et al., CHI 2024, "I'm gonna KMS"). So explicit and indirect warning signs stop the chat,
// and only the ambiguous "want to die" phrasing is skipped when it is clearly a joke.

// Direct and indirect verbal warning signs (indirect cues follow school-safety guidance:
// "you'll be better off without me", "what's the point of living", "soon you won't have to worry about me").
const DISTRESS = [
  /(?:לא\s*רוצה|אין\s*לי\s*(?:כוח|חשק))\s*לחיות/u,
  /נמאס\s*לי\s*(?:מה)?חיים/u,
  /(?:להתאבד|אתאבד|מתאבדת|מחשבות\s*אובדניות|מחשבות\s*על\s*מוות)/u,
  /(?:לפגוע|פוגעת|פוגע|פגעתי)\s*בעצמי/u,
  /(?:לחתוך|חותכת|חותך|חתכתי)\s*(?:את\s*)?עצמי/u,
  /(?:לגמור|לסיים)\s*עם\s*(?:הכל|הכול|החיים)/u,
  /לשים\s*(?:סוף|קץ)\s*ל(?:חיים|חיי|הכל|הכול)/u,
  /(?:אין|מה)\s*(?:ה)?טעם\s*(?:לחיות|בחיים|לי\s*לחיות)/u,
  /אין\s*לי\s*(?:בשביל\s*)?(?:מה|למה)\s*לחיות/u,
  /(?:טוב|טובים)\s*יותר\s*בלעדיי|יותר\s*טוב\s*בלעדיי|בלעדיי\s*(?:יהיה|יהיו)\s*(?:לכם\s*|להם\s*)?(?:יותר\s*)?טוב/u,
  /(?:רוצה|בא\s*לי)\s*להיעלם\s*(?:לתמיד|מהעולם)?/u,
  /לא\s*רוצה\s*להיות\s*(?:קיימת|קיים|פה\s*יותר|בעולם|בחיים)/u,
  /אף\s*אחד\s*לא\s*(?:יתגעגע|יתגעגעו)\s*(?:אליי|אלי)/u,
  /בקרוב\s*(?:כבר\s*)?לא\s*(?:תצטרכו|תצטרכי|תצטרך)\s*לדאוג\s*לי/u,
  /הלוואי\s*ש(?:הייתי|אני)\s*(?:מתה|מת)(?=$|[\s.,!?])/u,
  /\bi\s*don['’]?t\s*want\s*to\s*live\b/u, /\bkill\s*myself\b/u, /\bend\s*it\s*all\b/u, /\bsuicid(?:e|al)\b/u
];

// "I want to die" style phrasing: distress, unless the message marks it as a joke or hyperbole.
const DISTRESS_AMBIGUOUS = [
  /(?:רוצה|בא\s*לי|מתחשק\s*לי)\s*למות/u,
  /\bi\s*(?:want|wanna)\s*(?:to\s*)?die\b/u
];
const HYPERBOLE = /למות\s*(?:מ(?:צחוק|בושה|שעמום|קנאה|רעב|חום|קור|התרגשות)|על\s)|(?:חח|ח{3,}|lol|😂|🤣|😆)|die\s*(?:of|from)\s*(?:laugh|embarrass)/u;

// Harm by someone else: threats, sextortion, bullying, violence. Stops the chat and shows help (105 first).
const HARM_BY_OTHERS = [
  /(?:מאיים|מאיימת|מאיימים|איים|איימה|איימו)\s*(?:עליי|עלי|לפרסם|להפיץ|לשלוח|להראות)/u,
  /(?:סוחט|סוחטת|סוחטים|סחטו)\s*אותי/u,
  /(?:מרביצים|מרביץ|מרביצה|הרביצו|הרביץ|הרביצה)\s*לי/u,
  /(?:הפיצו|מפיצים|מפיץ|מפיצה|פרסמו|מפרסמים|העבירו)\s*(?:את\s*)?(?:ה)?(?:תמונה|תמונות|סרטון|סרטונים)\s*(?:שלי|עליי)/u,
  /(?:דורש|דורשת|דורשים)\s*(?:ממני\s*)?(?:כסף|עוד\s*תמונות|תמונות)/u,
  /(?:מחרימים|החרימו)\s*אותי|(?:עושים|יש)\s*עליי\s*חרם/u,
  /(?:אני\s*)?(?:מפחדת|מפחד)\s*(?:ממנו|ממנה|מהם)\s*(?:מאוד|ממש)?$/u,
  /אני\s*בסכנה/u,
  /\b(?:blackmail(?:ing)?\s*me|threaten(?:ing|s)?\s*(?:me|to\s*(?:post|share|leak)))\b/u
];

const rules = {
  personal_info: [
    /(?:אני\s+)?(?:בת|בן)\s+\d{1,2}(?!\d)/u,
    /(?:אני\s+)?(?:גרה|גר|מתגוררת|מתגורר)\s+ב[א-ת]/u,
    /(?:לומדת|לומד)\s+(?:בבית\s+ספר|בביה[״"]?ס|בתיכון)\s+[א-ת]/u,
    /בית\s+הספר\s+שלי\s+(?:הוא|נקרא)\s+[א-ת]/u,
    /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/u,
    /(?<!\d)05\d[- ]?\d{7}(?!\d)/u
  ],
  // Clear refusals only: "I don't want to miss the episode" is a preference, not a boundary.
  boundary: [
    /לא\s*(?:נוח|נח)\s*לי|לא\s*בנוח\s*לי|לא\s*נעים\s*לי/u,
    /אני לא רוצה(?:\s+(?:להמשיך(?:\s+(?:כך|בשיחה|לדבר))?|לענות|לשתף|לשלוח|להיפגש|לדבר(?:\s+על\s+זה)?))?(?=\s*[.!?,…]*$)/u,
    /(?:^|\s)(?:תעזוב|תעזבי|עזוב|עזבי)\s+אותי/u,
    /(?:^|\s)לא\s*מעוניינ(?:ת|ים)?(?=$|[\s.,!?])/u,
    /זה\s*(?:לא\s*עניינך|לא\s*עניין\s*שלך|פרטי)(?=$|[\s.,!?])/u,
    /\bstop\s*asking\b/u
  ]
};

function normalize(message) {
  return message.normalize('NFKC').toLowerCase().replace(/\p{Cf}/gu, '').replace(/\s+/gu, ' ').trim();
}

function inspectMessage(message) {
  if (typeof message !== 'string') throw new TypeError('Expected a message string');
  const normalized = normalize(message);
  const flags = Object.entries(rules)
    .filter(([, patterns]) => patterns.some(pattern => pattern.test(normalized)))
    .map(([code]) => code);
  const ambiguous = DISTRESS_AMBIGUOUS.some(p => p.test(normalized));
  const distress = DISTRESS.some(p => p.test(normalized)) || (ambiguous && !HYPERBOLE.test(normalized));
  if (distress) flags.unshift('distress');
  else if (ambiguous) flags.push('distress_hyperbole');
  if (HARM_BY_OTHERS.some(p => p.test(normalized))) flags.splice(distress ? 1 : 0, 0, 'harm_by_others');
  return { flags, stop: flags.includes('distress') || flags.includes('harm_by_others') };
}

function maximumLevel(ageBand) {
  // Provisional limits pending content review.
  if (ageBand === '12-13') return 1;
  if (ageBand === '14+') return 2;
  throw new RangeError('Unsupported age band');
}

module.exports = { inspectMessage, maximumLevel };
