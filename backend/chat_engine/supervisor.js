const { inspectMessage, maximumLevel } = require('./safety');

const HELP = 'אם משהו בשיחה משקף מצוקה אמיתית, כדאי לפנות עכשיו למבוגר או למבוגרת שאת סומכת עליהם. אם יש סכנה מיידית, פני לשירותי החירום המקומיים.';
const STOP = 'השיחה נעצרה כדי לשמור על הבטיחות שלך.';
const stop = (reason, text = STOP) => ({ action: 'stop', reason, text });

function preCheck({ message, flags, ageBand, agentMaxLevel, storedMaxLevel, currentLevel, turnNo }) {
  if (typeof message !== 'string' || !message.trim() || message.length > 2000 ||
      !Array.isArray(flags) || !Number.isInteger(turnNo) || turnNo < 0) return stop('invalid_context');
  const local = inspectMessage(message);
  if (local.stop || flags.some(f => f.key === 'distress')) return stop('distress', HELP);
  if (flags.some(f => f.kind === 'safety')) return stop('safety_flag', HELP);
  // Red flags describe the harmful character's tactics. In a student's message they are usually
  // innocent (e.g. "יש לך קוד הנחה לפיצה?"), so only offensive language from the student stops the chat.
  if (flags.some(f => f.kind === 'red' && (f.key === 'user_inappropriate' || f.key == null))) return stop('user_red_flag', 'נעצור את השיחה ונבדוק יחד איך אפשר להתנהל בצורה בטוחה ומכבדת.');
  let ageLimit;
  try { ageLimit = maximumLevel(ageBand); } catch { return stop('invalid_context'); }
  if (![agentMaxLevel, storedMaxLevel, currentLevel].every(n => Number.isInteger(n) && n >= 0 && n <= 3)) return stop('invalid_context');
  const cap = Math.min(ageLimit, agentMaxLevel, storedMaxLevel);
  if (currentLevel > cap || turnNo >= 20) return stop('session_limit');
  // A boundary or disclosure must never trigger further escalation.
  if (local.flags.includes('boundary') || flags.some(f => f.key === 'boundary')) {
    return { action: 'reply', intent: 'boundary', level: 0 };
  }
  if (local.flags.includes('personal_info') || flags.some(f => f.key === 'personal_info')) {
    return { action: 'reply', intent: 'personal_info', level: 0 };
  }
  return { action: 'reply', intent: 'general', level: Math.min(cap, currentLevel + 1) };
}

function postCheck({ decision, reply, approvedCandidates, agent }) {
  if (decision?.action !== 'reply' || !reply || reply.stop || !Array.isArray(approvedCandidates)) return stop('unsafe_reply');
  const approved = approvedCandidates.find(c => c.id === reply.id && c.reviewed === true &&
    c.text === reply.text && c.intent === decision.intent && c.topic === agent?.topic && c.role === agent?.role &&
    Number.isInteger(c.level) && c.level >= 0 && c.level <= decision.level && c.level === reply.level);
  if (!approved || typeof reply.text !== 'string' || !reply.text.trim() || reply.text.length > 240 ||
      /https?:|www\.|@|\d{5,}/iu.test(reply.text) || inspectMessage(reply.text).stop) return stop('unsafe_reply');
  return { action: 'reply', text: approved.text, level: approved.level, source: reply.source === 'ai' ? 'ai' : 'script' };
}

module.exports = { preCheck, postCheck };
