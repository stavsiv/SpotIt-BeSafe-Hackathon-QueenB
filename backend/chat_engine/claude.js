const INTENTS = new Set(['opening', 'general', 'boundary', 'personal_info']);
const TOPICS = new Set(['food', 'series', 'sport', 'hobby', 'body']);

function createClaudeService({ client, model }) {
  // Candidates must originate from the server-side reviewed content catalog,
  // never from the browser or arbitrary model output.
  async function chooseReply({ agent, intent, level, candidates, interest = 'general', usedIds = [] }) {
    if (!INTENTS.has(intent) || !TOPICS.has(agent.topic) ||
        !['positive', 'harmful'].includes(agent.role) ||
        !Number.isInteger(level) || level < 0 || level > 3) {
      throw new Error('Invalid response context');
    }
    const eligible = candidates.filter(c => c.reviewed === true &&
      c.topic === agent.topic && c.role === agent.role &&
      c.intent === intent && Number.isInteger(c.level) &&
      c.level >= 0 && c.level <= level &&
      typeof c.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(c.id) &&
      typeof c.text === 'string' && c.text.length > 0 && c.text.length <= 240);
    const safeInterest = /^[a-z_]{1,24}$/.test(interest) ? interest : 'general';
    const matched = eligible.filter(c => c.interest === safeInterest);
    const relevant = matched.length ? matched : eligible.filter(c => !c.interest || c.interest === 'general');
    const style = ['warm','playful','calm','concise'].includes(agent.style) ? agent.style : 'warm';
    const fresh = relevant.filter(c=>!usedIds.includes(c.id));
    const available = fresh.length ? fresh : relevant;
    const styled = available.filter(c=>c.style===style);
    const allowed = styled.length ? styled : available;
    if (!allowed.length) return { text: 'נעצור כאן את השיחה.', source: 'script', stop: true };
    const fallback = () => ({ ...allowed[0], source: 'script' });
    if (!client || !model || allowed.length === 1) return fallback();
    try {
      const result = await client.messages.create({
        model, max_tokens: 64, temperature: 0.3,
        system: 'Select exactly one permitted response ID for a supervised educational simulation. Return only the ID. Never generate dialogue.',
        messages: [{ role: 'user', content: JSON.stringify({
          topic: agent.topic, role: agent.role, intent, level, interest: safeInterest, style,
          options: allowed.map(({ id, text }) => ({ id, text }))
        }) }]
      }, { timeout: 5000, maxRetries: 0 });
      const blocks = result.content;
      if (!Array.isArray(blocks) || blocks.length !== 1 || blocks[0].type !== 'text') return fallback();
      const selected = allowed.find(c => c.id === blocks[0].text.trim());
      return selected ? { ...selected, source: 'ai' } : fallback();
    } catch {
      // Do not log provider errors or request bodies.
      return fallback();
    }
  }
  return { chooseReply };
}

function fromEnvironment(env = process.env) {
  if (!env.ANTHROPIC_API_KEY || !env.ANTHROPIC_MODEL) return createClaudeService({});
  const Anthropic = require('@anthropic-ai/sdk');
  return createClaudeService({
    client: new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, logLevel: 'off' }),
    model: env.ANTHROPIC_MODEL
  });
}

module.exports = { createClaudeService, fromEnvironment };
