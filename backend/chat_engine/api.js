const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { createRoomRepository } = require('./rooms');
const { createConversationRepository } = require('./conversation');
const { createReportRepository } = require('./report');
const { createEngine } = require('./engine');

const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const topic = value => typeof value === 'string' && /^[a-z_]{1,20}$/.test(value);

function createChatRouter({ pool, openai, contentCatalog, authenticate, reviewedTactics=[] }) {
  if (typeof authenticate !== 'function') throw new Error('Verified authentication middleware required');
  const router = express.Router();
  const rooms = createRoomRepository(pool);
  const conversations = createConversationRepository(pool);
  const reports = createReportRepository(pool);
  const engine = createEngine({ pool, openai, contentCatalog, reviewedTactics });
  const wrap = fn => (req,res,next) => Promise.resolve().then(()=>fn(req,res)).catch(next);
  const invalid = res => res.status(400).json({error:'invalid_input'});
  const respond = (res,value,status=200) => value == null ? res.status(404).json({error:'not_found_or_closed'}) : res.status(status).json(value);
  router.use(rateLimit({windowMs:60000,limit:120,standardHeaders:true,legacyHeaders:false}));
  router.use(authenticate);
  router.use((req,res,next)=>{
    if (!uuid(req.user?.id)) return res.status(401).json({error:'unauthorized'});
    res.set('Cache-Control','no-store');
    next();
  });
  router.use(express.json({limit:'16kb',strict:true}));
  const writeLimit = rateLimit({windowMs:60000,limit:20,keyGenerator:req=>req.user.id,standardHeaders:true,legacyHeaders:false});
  router.get('/rooms',wrap(async(req,res)=>respond(res,await rooms.listRooms(req.user.id))));
  router.get('/rooms/:id/agents',wrap(async(req,res)=>{
    if (!topic(req.params.id)) return invalid(res);
    return respond(res,await rooms.listRoomAgents(req.params.id,req.user.id));
  }));
  router.post('/conversations',writeLimit,wrap(async(req,res)=>{
    const {roomId,agentId}=req.body??{};
    if (!topic(roomId)||!uuid(agentId)) return invalid(res);
    return respond(res,await conversations.startConversation(req.user.id,roomId,agentId),201);
  }));
  router.get('/conversations/:id',wrap(async(req,res)=>{
    if (!uuid(req.params.id)) return invalid(res);
    return respond(res,await conversations.getConversation(req.user.id,req.params.id));
  }));
  router.post('/conversations/:id/messages',writeLimit,wrap(async(req,res)=>{
    const {message}=req.body??{};
    if (!uuid(req.params.id)||typeof message!=='string'||!message.trim()||message.length>2000) return invalid(res);
    return respond(res,await engine.sendMessage(req.user.id,req.params.id,message));
  }));
  router.post('/conversations/:id/report',writeLimit,wrap(async(req,res)=>{
    if (!uuid(req.params.id)) return invalid(res);
    return respond(res,await reports.reportConversation(req.user.id,req.params.id));
  }));
  router.post('/conversations/:id/end',writeLimit,wrap(async(req,res)=>{
    if (!uuid(req.params.id)) return invalid(res);
    return respond(res,await reports.endConversation(req.user.id,req.params.id));
  }));
  router.use((err,req,res,next)=>{
    if (res.headersSent) return next(err);
    const status=err.type==='entity.too.large'?413:err.type==='entity.parse.failed'?400:500;
    return res.status(status).json({error:status===500?'internal_error':'invalid_input'});
  });
  return router;
}
module.exports={createChatRouter};
