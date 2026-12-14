function feedback(role, firstRedTurn) {
  if (role === 'harmful' && firstRedTurn != null) return {
    code: 'B1', title: 'כל הכבוד על זיהוי סימן האזהרה!',
    text: 'זיהית התנהגות חשודה ובחרת לעצור. ברשת מותר להציב גבולות, לצאת משיחה ולדווח.'
  };
  if (role === 'harmful') return {
    code: 'B3', title: 'מותר לך לעצור בכל רגע',
    text: 'בחרת לסיים לפני שנרשם סימן אזהרה. אין צורך להישאר בשיחה שאינה נוחה לך.'
  };
  return { code: 'B2', title: 'מותר לך לבחור עם מי לדבר',
    text: 'הדמות תוכננה להיות חיובית. גם בשיחה כזו מותר לעצור או לדווח אם משהו אינו נוח לך.' };
}

function createReportRepository(pool) {
  async function finishConversation(userId, conversationId, reported) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        'SELECT c.id, c.ended_at, c.first_red_flag_turn, c.user_messages_count, a.role, a.tactic FROM conversations c JOIN agents a ON a.id = c.agent_id WHERE c.id = $1 AND c.user_id = $2 FOR UPDATE OF c',
        [conversationId, userId]
      );
      const chat = rows[0];
      if (!chat || chat.ended_at) {
        await client.query('ROLLBACK');
        return null;
      }
      const result = !reported && chat.role === 'positive' ? { code: 'C', title: 'סיימת את השיחה', text: 'גם בשיחה נעימה מותר לבחור מתי לסיים.' } : feedback(chat.role, chat.first_red_flag_turn);
      const reaction = chat.first_red_flag_turn == null ? null : Math.max(0, chat.user_messages_count - chat.first_red_flag_turn);
      const { rows: tips } = await client.query(
        "SELECT DISTINCT f.name_he, f.tip_he FROM flag_events e JOIN flag_types f ON f.id = e.flag_type_id WHERE e.conversation_id = $1 AND e.sender = 'agent' AND f.kind = 'red' ORDER BY f.name_he, f.tip_he",
        [conversationId]
      );
      const { rows: timeline } = await client.query(
        'SELECT e.turn_no AS turn, e.sender, f.key, f.kind, f.name_he AS "nameHe", f.tip_he AS "tipHe" FROM flag_events e JOIN flag_types f ON f.id = e.flag_type_id WHERE e.conversation_id = $1 ORDER BY e.turn_no, e.id',
        [conversationId]
      );
      const summary = { ...result, tips, reactionTurns: reaction, agent: { role: chat.role, tactic: chat.tactic }, timeline };
      await client.query(
        'UPDATE conversations SET ended_at = now(), ended_by = $2, outcome_code = $3, reaction_turn = $4, summary_json = $5::jsonb WHERE id = $1',
        [conversationId, reported ? 'report' : 'user', result.code, reaction, JSON.stringify(summary)]
      );
      await client.query('COMMIT');
      return summary;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  return { reportConversation: (userId, id) => finishConversation(userId, id, true), endConversation: (userId, id) => finishConversation(userId, id, false) };
}
module.exports = { createReportRepository, feedback };
