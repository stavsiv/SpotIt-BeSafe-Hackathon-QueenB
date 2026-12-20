const SCENARIO_FEEDBACK = Object.freeze({
  commercial_pressure: {title:'זיהוי לחץ לקניית מוצר לירידה במשקל',text:'זיהית לחץ לקנות תרופה או מוצר שמבטיח שינוי בגוף. לא משתמשים בתרופות בעקבות המלצה של אדם ברשת. מתייעצים עם הורה או מבוגר שסומכים עליו ועם איש מקצוע רפואי.'},
  body_comparison: {title:'זיהוי שיימינג והשוואת גוף',text:'זיהית אמירות שמביישות ומשוות בין גופים. אין צורת גוף אחת שכולם צריכים לשאוף אליה, ולאף אחד אין זכות ללחוץ עלייך לשנות את הגוף שלך.'},
  secrecy: {title:'זיהוי בקשה לשמור סוד',text:'בקשה להסתיר קשר או שיחה ממבוגר שסומכים עליו יכולה להיות סימן אזהרה. מותר תמיד לשתף אדם מבוגר שאת סומכת עליו.'},
  gift: {title:'זיהוי מתנה שמגיעה עם תנאי',text:'מתנה לא יוצרת חוב. אם מישהו מציע מתנה ואז דורש משהו בתמורה, מותר לסרב ולסיים את השיחה.'},
  meeting_request: {title:'זיהוי בקשה לפגישה פרטית',text:'לא נפגשים לבד עם אדם שהכרת ברשת. משתפים מבוגר שסומכים עליו ולא מתאמים מפגש בסוד.'},
  isolation: {title:'זיהוי ניסיון לבודד אותך',text:'קשר בריא לא דורש להתרחק מחברים או ממשפחה. כדאי לשמור על קשר עם אנשים שסומכים עליהם.'},
  photo_request: {title:'זיהוי לחץ לשלוח תמונה',text:'אין חובה לשלוח תמונה אישית לאף אחד. אדם שמכבד אותך יקבל את הסירוב שלך ולא ילחץ.'}
});
function scenarioFeedback(tactic){
 return SCENARIO_FEEDBACK[tactic] ?? {title:'זיהוי סימן אזהרה',text:'מותר להציב גבולות, להפסיק שיחה ולשתף מבוגר שסומכים עליו.'};
}
function feedback(role, firstRedTurn, tactic) {
  if (role === 'harmful' && firstRedTurn != null) {
    const specific=scenarioFeedback(tactic);
    return {code:'B1',title:specific.title,text:specific.text};
  }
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
      const result = !reported && chat.role === 'positive' ? { code: 'C', title: 'סיימת את השיחה', text: 'גם בשיחה נעימה מותר לבחור מתי לסיים.' } : feedback(chat.role, chat.first_red_flag_turn, chat.tactic);
      const reaction = chat.first_red_flag_turn == null ? null : Math.max(0, chat.user_messages_count - chat.first_red_flag_turn);
      const { rows: tips } = await client.query(
        "SELECT DISTINCT f.name_he, f.tip_he FROM flag_events e JOIN flag_types f ON f.id = e.flag_type_id WHERE e.conversation_id = $1 AND e.sender = 'agent' AND f.kind = 'red' ORDER BY f.name_he, f.tip_he",
        [conversationId]
      );
      const summary = { ...result, tips, reactionTurns: reaction };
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
module.exports = { createReportRepository, feedback, scenarioFeedback };
