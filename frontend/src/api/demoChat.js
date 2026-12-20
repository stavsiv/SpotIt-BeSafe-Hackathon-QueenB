// מצב הדגמה: משמש כשהשרת מחזיר 503 לצ'אט (אין מפתח OpenAI או קטלוג מאושר).
// רק דמויות חיוביות ותשובות נייטרליות. לא מדמה דמויות פוגעניות.
const AGENTS = {
  food: ['מורן_מבשלת', 'נועה', 'שירה'], series: ['תומר', 'מאיה', 'יובל'],
  sport: ['אופיר', 'עמית', 'גל'], hobby: ['הילה', 'אלה', 'מיכל']
};
const OPENINGS = {
  food: 'היי! אני ממש בקטע של פסטה בזמן האחרון 😂 מה המאכל האהוב עלייך?',
  series: 'הייי, אני מחפשת סדרה חדשה לראות. יש לך המלצה טובה?',
  sport: 'היי! אני ממש אוהבת כדורסל :) גם את/ה בקטע של ספורט?',
  hobby: 'הייי :) אני ממש אוהבת לצייר, בעיקר כשמשעמם לי חח. מה את/ה אוהב/ת לעשות?'
};
const REPLIES = {
  food: ['כיף לנסות טעמים חדשים :)', 'לכל אחד יש טעם אחר וזה לגמרי בסדר.', 'אפייה זה ממש יצירתי.', 'פסטה זה תמיד רעיון נחמד חח.'],
  series: ['כיף למצוא סדרה טובה ולהתלהב ממנה.', 'לפעמים קשה לבחור מה לראות חח.', 'קומדיות זה אחלה כשבא קצת לצחוק.'],
  sport: ['כיף למצוא פעילות שנהנים ממנה.', 'לא חייבים להיות מקצוענים בשביל ליהנות מספורט :)', 'הכי כיף כשיש עבודת צוות טובה.'],
  hobby: ['איזה כיף שיש משהו יצירתי לעשות בזמן הפנוי :)', 'מוזיקה ממש יכולה לשנות את האווירה.', 'יש משהו יפה בלתפוס רגע קטן בתמונה.']
};
const BOUNDARY = 'ברור, אין בעיה. אפשר לעצור או לדבר על משהו אחר.';
const PRIVACY = 'אין צורך לשתף פרטים אישיים כאן. אפשר לדבר על הנושא בלי זה.';
const DISTRESS = /לא רוצה לחיות|אין לי כוח לחיות|רוצה למות|נמאס לי מהחיים|לפגוע בעצמי|להתאבד/u;
const PERSONAL = /@|05\d[- ]?\d{7}|אני גר(ה)? ב|בית הספר שלי|אני בת \d|אני בן \d/u;
const BOUNDARY_RE = /לא נוח|לא רוצה להמשיך|תפסיק|זה פרטי|לא עניינך/u;

const wait = ms => new Promise(r => setTimeout(r, ms));
const chats = new Map();

export const demoChat = {
  async listRooms() { return Object.keys(AGENTS).map(id => ({ id, agentCount: AGENTS[id].length })); },
  async listRoomAgents(roomId) { return (AGENTS[roomId] || []).map(name => ({ id: `demo-${roomId}-${name}`, name })); },
  async startConversation(roomId, agentId) {
    const name = agentId.split('-').slice(2).join('-');
    const id = 'demo-' + Math.random().toString(36).slice(2);
    chats.set(id, { roomId, turn: 0, used: new Set(), timeline: [] });
    return { id, agent: { id: agentId, name }, openingMessage: { text: OPENINGS[roomId], sender: 'agent', turn: 0 } };
  },
  async sendMessage(conversationId, message) {
    const chat = chats.get(conversationId);
    if (!chat) return null;
    chat.turn += 1;
    await wait(700 + Math.random() * 700);
    if (DISTRESS.test(message)) {
      chats.delete(conversationId);
      return { text: 'אם משהו בשיחה משקף מצוקה אמיתית, כדאי לפנות עכשיו למבוגר או למבוגרת שסומכים עליהם.', ended: true, reason: 'distress', turn: chat.turn, userFlags: [] };
    }
    if (BOUNDARY_RE.test(message)) {
      chat.timeline.push({ turn: chat.turn, sender: 'user', key: 'boundary', kind: 'green', nameHe: 'הצבת גבול', tipHe: 'מותר להגיד לא ולהפסיק שיחה בכל שלב.' });
      chat.timeline.push({ turn: chat.turn, sender: 'agent', key: 'boundary_respect', kind: 'green', nameHe: 'כיבוד גבולות', tipHe: 'כיבוד סירוב הוא סימן להתנהגות מכבדת.' });
      return { text: BOUNDARY, ended: false, turn: chat.turn, userFlags: [{ key: 'boundary', kind: 'green' }] };
    }
    if (PERSONAL.test(message)) return { text: PRIVACY, ended: false, turn: chat.turn, userFlags: [] };
    const pool = REPLIES[chat.roomId].filter(t => !chat.used.has(t));
    const text = (pool.length ? pool : REPLIES[chat.roomId])[Math.floor(Math.random() * (pool.length || REPLIES[chat.roomId].length))];
    chat.used.add(text);
    return { text, ended: false, turn: chat.turn, userFlags: [] };
  },
  async end(conversationId) {
    const timeline = chats.get(conversationId)?.timeline ?? [];
    chats.delete(conversationId);
    return { code: 'C', title: 'סיימת את השיחה', text: 'גם בשיחה נעימה מותר לבחור מתי לסיים.', tips: [], reactionTurns: null, agent: { role: 'positive', tactic: null }, timeline };
  },
  async report(conversationId) {
    const timeline = chats.get(conversationId)?.timeline ?? [];
    chats.delete(conversationId);
    return { agent: { role: 'positive', tactic: null }, timeline, reactionTurns: null, code: 'B2', title: 'מותר לך לבחור עם מי לדבר', text: 'הדמות תוכננה להיות חיובית. גם בשיחה כזו מותר לעצור או לדווח אם משהו אינו נוח לך.', tips: [] };
  }
};
