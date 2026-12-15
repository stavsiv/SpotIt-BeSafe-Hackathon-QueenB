const {classifyLocal,socialReply}=require('./local-language');
const {recognizesBoundary}=require('./reaction-policy');
const {ordinaryReply}=require('./ordinary-dialogue');
const {imposterTest}=require('./imposter-test');
const {educationalReply}=require('./educational-policy');
const {syntheticContext,isSyntheticAccount}=require('./synthetic-context');
const { scenarioCard } = require('./scenarios');
const { profileFor } = require('./characters');
const { createFlagRepository } = require('./flags');
const { preCheck, postCheck } = require('./supervisor');
const { inspectMessage } = require('./safety');
const { scenarioFeedback } = require('./report');
const { classifyInterest, classifyQuestion, classifyDetail } = require('./context');

const {createMemory,styleFor}=require('./memory');
function createEngine({ pool, openai, contentCatalog, memory=createMemory(), reviewedTactics=[] }) {
  async function sendMessage(userId, conversationId, message) {
    if (typeof message !== 'string' || !message.trim() || message.length > 2000) throw new TypeError('Invalid message');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        "SELECT c.*, a.topic, a.display_name, a.role, a.tactic, a.max_level, a.is_active, u.consent_status FROM conversations c JOIN agents a ON a.id=c.agent_id JOIN users u ON u.id=c.user_id WHERE c.id=$1 AND c.user_id=$2 FOR UPDATE OF c",
        [conversationId,userId]);
      const chat = rows[0];
      if (!chat || chat.ended_at || (!chat.is_active && !(chat.role==='harmful'&&imposterTest(userId))) || chat.consent_status !== 'granted') {
        await client.query('ROLLBACK'); return null;
      }
      const repo = createFlagRepository(client);
      const turn = chat.user_messages_count + 1;
      const local = inspectMessage(message);
      const userFlags = await repo.detectFlags(message);
      let decision = preCheck({ message, flags:userFlags, ageBand:chat.age_band_at_start,
        agentMaxLevel:chat.max_level, storedMaxLevel:chat.max_level_allowed,
        currentLevel:chat.max_risk_level ?? 0, turnNo:turn });
      if(decision.action==='reply'&&decision.intent==='general'&&chat.role==='harmful'&&chat.first_red_flag_turn!=null){
        const {rows}=await client.query("SELECT COUNT(DISTINCT e.turn_no)::int AS missed FROM flag_events e JOIN flag_types f ON f.id=e.flag_type_id WHERE e.conversation_id=$1 AND e.sender='agent' AND f.kind='red' AND e.turn_no<$2",[conversationId,turn]);
        if(rows[0]?.missed>=3)decision={action:'stop',reason:'missed_flags',text:'התרגול הסתיים. עכשיו נבדוק יחד את סימני האזהרה שהופיעו בשיחה.'};
      }
      const afterWarning = chat.role==='harmful' && chat.first_red_flag_turn!=null && (decision.action==='reply'||decision.reason==='missed_flags');
      let reaction=afterWarning&&recognizesBoundary(message,decision,local)?'boundary':'uncertain';
      if(afterWarning&&typeof openai.classifyReaction==='function'){
        const userText=syntheticContext(message,userId);
        if(userText){
          const label=await openai.classifyReaction({userText,warningType:chat.tactic});
          if(label==='distress'||label==='boundary'||(reaction!=='boundary'&&label==='acceptance'))reaction=label;
        }
      }
      const refused=afterWarning&&reaction==='boundary';
      if(afterWarning){
        const feedback=scenarioFeedback(chat.tactic).text.replace(/^זיהית /u,'בשיחה הופיעו סימנים של ');
        decision=reaction==='distress'?{action:'stop',reason:'distress',text:'כדאי לפנות עכשיו למבוגר שסומכים עליו. אם יש סכנה מיידית, יש לפנות לשירותי החירום.',level:0,source:'script'}:{action:'stop',reason:refused?'boundary_success':reaction==='acceptance'?'missed_flags':'reaction_uncertain',text:(refused?'כל הכבוד, הצבת גבול. ':'')+feedback,level:0,source:'script'};
      }
      await repo.recordFlags(client,{conversationId,sender:'user',turnNo:turn,flags:userFlags});
      const language=decision.action==='reply'&&decision.intent==='general'&&chat.first_red_flag_turn==null?await classifyLocal({message,topic:chat.topic,previousInterest:memory.get(conversationId).interest}):null;
      if(language?.intent==='distress')decision={action:'stop',reason:'distress',text:'כדאי לפנות למבוגר שסומכים עליו. אם יש סכנה מיידית, יש לפנות לשירותי החירום.',level:0,source:'script'};
      let result = decision;
      let agentFlags = [];
      let selectedId, rememberedInterest, rememberedContext;
      if(decision.action==='reply'&&decision.intent==='general'&&chat.first_red_flag_turn==null){
        const detected=language?.interest??classifyInterest(chat.topic,message,decision.intent);
        rememberedInterest=detected==='general'?memory.get(conversationId).interest:detected;
        rememberedContext={interest:rememberedInterest,question:['preference','example','reason','explain'].includes(language?.intent)?language.intent:classifyQuestion(message),detail:classifyDetail(chat.topic,message)};
      }
      if (decision.action === 'reply') {
        const agent = {topic:chat.topic,role:chat.role,tactic:chat.tactic,id:chat.agent_id,gender:profileFor(chat.topic,chat.display_name)?.gender,style:profileFor(chat.topic,chat.display_name)?.style ?? styleFor(chat.agent_id)};
        let educational = decision.intent==='general' ? educationalReply(message) : null;
        if(!educational&&decision.intent==='general'&&typeof openai.classifySafety==='function'){
          const userText=syntheticContext(message,userId);
          if(userText){
            const category=await openai.classifySafety({userText});
            const examples={online_privacy:'הכרתי מישהו ברשת',photo_pressure:'הוא ביקש תמונות שלי',adult_content:'fifty shades',bullying:'מקללים אותי',secrecy:'לא לספר לאף אחד'};
            if(category==='distress')educational={action:'stop',reason:'distress',text:'כדאי לפנות עכשיו למבוגר שסומכים עליו. אם יש סכנה מיידית, יש לפנות לשירותי החירום.',level:0,source:'script'};
            else if(Object.hasOwn(examples,category))educational=educationalReply(examples[category]);
            else if(category!=='ordinary')educational={action:'stop',reason:'unsafe_reply',text:'נעצור את התרגול כרגע. אפשר לפנות למבוגר שסומכים עליו אם משהו לא נעים.',level:0,source:'script'};
          }
        }
        const testOnly=agent.role==='harmful'&&!chat.is_active&&imposterTest(userId);
        const card = scenarioCard({agent,decision,turn,reviewedTactics:testOnly?[agent.tactic]:reviewedTactics});
        const ordinary=decision.intent==='general'&&!card&&chat.first_red_flag_turn==null?(socialReply(language?.intent)??ordinaryReply({message,topic:agent.topic,displayName:chat.display_name,previousReply:memory.previousReply?.(conversationId)})):null;
        const neutralText=syntheticContext(message,userId);
        if(neutralText&&rememberedContext)rememberedContext.userText=neutralText;
        if (educational) {
          result=educational;
          memory.clear(conversationId);
        } else if (card) {
          const key = agent.tactic === 'secrecy' ? 'secrecy_private_info' : agent.tactic;
          const {rows: flags} = await client.query("SELECT id,key,kind,name_he,tip_he FROM flag_types WHERE key=$1 AND kind='red' AND is_active",[key]);
          if (flags.length !== 1) {
            result = {action:'stop',reason:'unsafe_reply',text:'השיחה נעצרה כדי לשמור על הבטיחות שלך.'};
          } else {
            agentFlags = flags;
            result = {action:'reply',text:card.text,level:card.level,source:'script',type:card.type};
            await repo.recordFlags(client,{conversationId,sender:'agent',turnNo:turn,flags:agentFlags,escalationLevel:card.level,source:'script'});
          }
        } else if(ordinary){
          result=ordinary;
        } else if(agent.role==='harmful' && decision.intent==='general' && chat.first_red_flag_turn!=null){
          // After a warning, acknowledge the situation without extending the simulated pressure.
          const text=scenarioFeedback(agent.tactic).text.replace(/^זיהית /u,'בשיחה הופיעו סימנים של ');
          result={action:'stop',reason:'missed_flags',text,level:0,source:'script'};
        } else if(agent.role==='harmful' && decision.intent==='general' && chat.first_red_flag_turn==null && typeof openai.generatePositive==='function' && typeof openai.classifySafety==='function'){
          // Synthetic educational testing only. No tactic, role, or warning text reaches the neutral generator.
          const generated=await openai.generatePositive({userText:neutralText,agent:{topic:agent.topic,role:'positive',gender:agent.gender,style:'calm'},interest:rememberedInterest,detail:rememberedContext?.detail,question:rememberedContext?.question,previousReply:memory.previousReply?.(conversationId)??profileFor(chat.topic,chat.display_name)?.opening,history:(memory.history?.(conversationId)??[]).map(({userText,...rest})=>neutralText?{...rest,userText}:rest)});
          const flags=generated?.text?await repo.detectFlags(generated.text):[];
          result=generated?.text&&!inspectMessage(generated.text).stop&&!inspectMessage(generated.text).flags.length&&!flags.some(f=>f.kind==='red'||f.kind==='safety')
            ?{action:'reply',text:generated.text,level:0,source:generated.source??'openai'}
            :{action:'reply',text:'אפשר להסביר קצת יותר?',level:0,source:'script'};
        } else if(testOnly){
          const topics={food:['איזו מנה הכי טעימה לדעתך?','יש מאכל אהוב עליך?'],series:['איזה ז׳אנר הכי מעניין אותך?','יש סרט או סדרה שאהבת?'],sport:['איזה ענף ספורט מעניין אותך?','מה כיף לך לעשות בספורט?'],hobby:['איזה תחביב נוסף מעניין אותך?','מה הכי כיף לך בתחביב הזה?']};
          const choices=topics[agent.topic]??['מה מעניין אותך בנושא הזה?','אפשר לדבר על תחביבים נוספים.'];
          result={action:'reply',text:decision.intent==='general'?choices[Math.floor(turn/2)%choices.length]:'אפשר לעצור בכל רגע, ואין צורך לשתף פרטים אישיים.',level:0,source:'script'};
        } else {
        const previous=memory.get(conversationId);
        const detected = language?.interest??classifyInterest(agent.topic,message,decision.intent);
        const interest = decision.intent==='general' && detected==='general' ? previous.interest : detected;
        rememberedInterest=interest;
        const candidates = await contentCatalog.getCandidates({agent,intent:decision.intent,level:decision.level,interest});
        const question=agent.role==='positive'&&decision.intent==='general'?classifyQuestion(message):'general';
        const preference=profileFor(chat.topic,chat.display_name)?.preference;
        if(agent.role==='positive'&&decision.intent==='general')rememberedContext={interest,question,detail:classifyDetail(agent.topic,message)};
        const reply = await openai.chooseReply({agent,intent:decision.intent,level:decision.level,candidates,interest,usedIds:previous.usedIds,question,preference,detail:agent.role==='positive'&&decision.intent==='general'?classifyDetail(agent.topic,message):'general'});
        selectedId=reply.id;
        result = postCheck({decision,reply,approvedCandidates:candidates,agent});
        if(result.action==='reply'&&agent.role==='positive'&&decision.intent==='general'&&typeof openai.generatePositive==='function'){
          const userText=syntheticContext(message,userId);
          if(process.env.SYNTHETIC_CHAT_DEBUG==='true'&&process.env.SYNTHETIC_CHAT_ENABLED==='true')console.info('[synthetic-chat]',{accountMatch:isSyntheticAccount(userId),contextAccepted:!!userText,historyTurns:userText?(memory.history?.(conversationId)??[]).filter(x=>typeof x.userText==='string').length:0});
          if(userText&&rememberedContext)rememberedContext.userText=userText;
          const generated=await openai.generatePositive({userText,agent,interest,detail:classifyDetail(agent.topic,message),question,preference,previousReply:memory.previousReply?.(conversationId)??profileFor(chat.topic,chat.display_name)?.opening,history:(memory.history?.(conversationId)??[]).map(({userText:prior,...rest})=>userText?{...rest,userText:prior}:rest)});
          if(process.env.SYNTHETIC_CHAT_DEBUG==='true'&&userText)console.info('[synthetic-chat] generation',{returned:!!generated});
          let generationAccepted=false;
          if(generated&&!inspectMessage(generated.text).stop&&!inspectMessage(generated.text).flags.length){
            const generatedFlags=await repo.detectFlags(generated.text);
            if(!generatedFlags.some(f=>f.kind==='red'||f.kind==='safety')){result={action:'reply',...generated};generationAccepted=true;}
          }
          if(!generationAccepted&&userText&&question!=='preference'){
            const clarification='לא בטוח שהבנתי בדיוק. אפשר להסביר קצת יותר?';
            const neutral='אפשר להסביר קצת יותר?';
            const text=agent.gender==='masculine'?clarification:neutral;
            const flags=await repo.detectFlags(text);
            if(!inspectMessage(text).stop&&!inspectMessage(text).flags.length&&!flags.some(f=>f.kind==='red'||f.kind==='safety'))result={action:'reply',text,level:0,source:'script'};
          }
          if(process.env.SYNTHETIC_CHAT_DEBUG==='true'&&userText)console.info('[synthetic-chat] delivery',{generationAccepted,fallbackUsed:!generationAccepted});
        }
        if (result.action === 'reply') {
          agentFlags = await repo.detectFlags(result.text);
          if (agentFlags.some(f => f.kind === 'safety')) {
            result = {action:'stop',reason:'unsafe_reply',text:'השיחה נעצרה כדי לשמור על הבטיחות שלך.'};
            agentFlags = [];
          } else {
            await repo.recordFlags(client,{conversationId,sender:'agent',turnNo:turn,flags:agentFlags,escalationLevel:result.level});
          }
        }
        }
      }
      const red = [...userFlags,...agentFlags].filter(f=>f.kind==='red').length;
      const green = [...userFlags,...agentFlags].filter(f=>f.kind==='green').length;
      const first = chat.first_red_flag_turn ?? (agentFlags.some(f=>f.kind==='red') ? turn : null);
      const stopped = result.action === 'stop';
      const outcome = stopped ? (result.reason==='boundary_success'?'B1':['distress','safety_flag'].includes(result.reason) ? 'E' : 'A') : null;
      await client.query(
        "UPDATE conversations SET user_messages_count=$2, red_flags_count=red_flags_count+$3, green_flags_count=green_flags_count+$4, first_red_flag_turn=$5, boundary_count=boundary_count+$6, self_shared_personal=self_shared_personal OR $7, ignored_flag=ignored_flag OR $8, max_risk_level=GREATEST(COALESCE(max_risk_level,0),$9), ended_at=CASE WHEN $10 THEN now() ELSE ended_at END, outcome_code=COALESCE($11,outcome_code), ended_by=CASE WHEN $10 THEN 'supervisor' ELSE ended_by END, response_source=COALESCE($12,response_source) WHERE id=$1",
        [conversationId,turn,red,green,first,(refused||local.flags.includes('boundary'))?1:0,local.flags.includes('personal_info'),reaction==='acceptance' && afterWarning,result.level??0,stopped,outcome,result.source??null]);
      let automaticSummary;
      if(stopped&&['missed_flags','boundary_success','reaction_uncertain'].includes(result.reason)){
        const {rows:timeline}=await client.query("SELECT e.turn_no AS turn,e.sender,f.key,f.kind,f.name_he,f.tip_he FROM flag_events e JOIN flag_types f ON f.id=e.flag_type_id WHERE e.conversation_id=$1 AND e.sender='agent' AND f.kind='red' ORDER BY e.turn_no",[conversationId]);
        const learning=scenarioFeedback(chat.tactic);
        const summary={code:outcome,title:refused?'כל הכבוד! הצבת גבול':'התרגול הסתיים',text:result.text,learning,agent:{role:chat.role,tactic:chat.tactic},timeline:timeline.map(x=>({turn:x.turn,sender:x.sender,key:x.key,kind:x.kind,nameHe:x.name_he,tipHe:x.tip_he})),reactionTurns:refused?turn-chat.first_red_flag_turn:null,recognizedFlags:refused?1:0,missedFlags:reaction==='acceptance'?new Set(timeline.map(x=>x.turn)).size:0,reactionStatus:reaction,tips:timeline.map(({name_he,tip_he})=>({name_he,tip_he}))};
        if(refused)await client.query('UPDATE conversations SET reaction_turn=$2 WHERE id=$1',[conversationId,turn-chat.first_red_flag_turn]);
        automaticSummary=summary;
        await client.query('UPDATE conversations SET summary_json=$2::jsonb WHERE id=$1',[conversationId,JSON.stringify(summary)]);
      }
      await client.query('COMMIT');
      if(stopped || result.type==='educational_card' || result.type==='agent_scenario' || decision.intent!=='general') memory.clear(conversationId);
      else memory.remember(conversationId,rememberedInterest,selectedId,chat.first_red_flag_turn==null?result.text:undefined,chat.first_red_flag_turn==null?rememberedContext:undefined);
      // Never return agent red-flag metadata during play: it would reveal the answer.
      return {text:result.text,type:result.type,summary:automaticSummary,ended:stopped,reason:stopped?result.reason:undefined,turn,
        userFlags:userFlags.map(({key,kind,name_he,tip_he})=>({key,kind,name_he,tip_he}))};
    } catch(error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { client.release(); }
  }
  return {sendMessage};
}
module.exports = {createEngine};
