// Keyword matching is one signal, not a complete safety classifier.
function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/\p{Cf}/gu, '').replace(/\s+/gu, ' ').trim();
}

// Accept arrays or language-keyed arrays; reject unsupported configuration.
function keywordsOf(value) {
  const values = Array.isArray(value) ? value : Object.values(value ?? {}).flat();
  if (values.some(v => typeof v !== 'string')) throw new Error('Invalid flag keyword configuration');
  return values.map(normalize).filter(Boolean);
}

function createFlagRepository(pool) {
  async function detectFlags(message) {
    if (typeof message !== 'string' || message.length > 2000) throw new TypeError('Invalid message');
    const normalized = normalize(message);
    const { rows } = await pool.query(
      'SELECT id, key, kind, name_he, tip_he, severity, keywords FROM flag_types WHERE is_active ORDER BY id'
    );
    return rows.filter(row => keywordsOf(row.keywords).some(word => normalized.includes(word)))
      .map(({ keywords, ...flag }) => flag);
  }

  // Call inside the conversation transaction after locking and verifying ownership.
  async function recordFlags(client, { conversationId, sender, turnNo, flags, escalationLevel = null, source = 'keyword' }) {
    if (!['keyword','script'].includes(source) || !['user', 'agent'].includes(sender) || !Number.isInteger(turnNo) || turnNo < 0 || turnNo > 32767) {
      throw new TypeError('Invalid flag event');
    }
    for (const flag of flags) {
      await client.query(
        'INSERT INTO flag_events (conversation_id, flag_type_id, sender, turn_no, escalation_level, source) VALUES ($1,$2,$3,$4,$5,$6)',
        [conversationId, flag.id, sender, turnNo, escalationLevel, source]
      );
    }
  }
  return { detectFlags, recordFlags };
}

module.exports = { createFlagRepository };
