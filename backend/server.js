const {loadReviewConfig}=require('./chat_engine/review-config');
const express = require('express');
const cookieParser = require('cookie-parser');
const { createChatRouter } = require('./chat_engine/api');
const { createPool } = require('./chat_engine/db');
const { fromEnvironment } = require('./chat_engine/openai');
const { createContentCatalog } = require('./chat_engine/catalog');
const { createUserRepository } = require('./auth/users');
const { createPasswords } = require('./auth/passwords');
const { createTokens } = require('./auth/tokens');
const { createAuthMiddleware, requireJsonForWrites } = require('./auth/middleware');
const { createAuthRouter } = require('./auth/router');
const { createOperatorRouter } = require('./operator/router');
const { createAnalyticsRouter } = require('./analytics/router');
const { createAnalyticsRepository } = require('./analytics/queries');
const { createAnalyticsService } = require('./analytics/service');
const { createAgentsRouter } = require('./agents/router');

// auth = { authenticate, authRouter, operatorRouter }, built by createAuth.
function createApp({pool, openai, contentCatalog, auth, reviewedTactics=[]} = {}) {
  const app = express();
  app.disable('x-powered-by');
  const authenticate = auth?.authenticate;
  const ready = Boolean(pool && openai && contentCatalog && typeof authenticate === 'function');
  app.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
  app.use(cookieParser());
  app.get('/health', (req,res)=>res.json({status:'ok',authConfigured:Boolean(auth),chatConfigured:ready}));
  app.use('/api', requireJsonForWrites);
  if (auth) {
    app.use('/api/auth', auth.authRouter);
    if (auth.analyticsRouter) app.use('/api/operator/analytics', auth.analyticsRouter);
    app.use('/api/operator', auth.operatorRouter);
    // Before the chat router, which catches all of /api when chat is not configured.
    if (auth.agentsRouter) app.use('/api/agents', auth.agentsRouter);
  } else {
    app.use(['/api/auth','/api/operator'],(req,res)=>res.status(503).json({error:'auth_not_configured'}));
  }
  if (ready) app.use('/api',createChatRouter({pool,openai,contentCatalog,authenticate,reviewedTactics}));
  else app.use('/api',(req,res)=>res.status(503).json({error:'chat_not_configured'}));
  app.use((req,res)=>res.status(404).json({error:'not_found'}));
  app.use((err,req,res,next)=>{if(res.headersSent)return next(err);res.status(500).json({error:'internal_error'});});
  return app;
}

function coachModel(env) {
  if (!env.OPENAI_API_KEY || !env.OPENAI_MODEL) return {};
  const OpenAI = require('openai');
  return { client: new OpenAI({ apiKey: env.OPENAI_API_KEY, logLevel: 'off' }), model: env.OPENAI_MODEL };
}

function createAuth({pool, env = process.env, passwords = createPasswords()}) {
  const users = createUserRepository(pool);
  const tokens = createTokens(env.JWT_SECRET);
  const { authenticate } = createAuthMiddleware({ users, tokens });
  return {
    authenticate,
    authRouter: createAuthRouter({ users, tokens, passwords, authenticate, env }),
    operatorRouter: createOperatorRouter({ pool, authenticate }),
    analyticsRouter: createAnalyticsRouter({ service: createAnalyticsService(createAnalyticsRepository(pool)), authenticate }),
    // The coach works without an OpenAI key too (rules mode).
    agentsRouter: createAgentsRouter({ pool, authenticate, ...coachModel(env) })
  };
}

function start({env=process.env,approvedResponses=[],reviewedTactics=[]}={}) {
  const port=Number(env.PORT || 3000);
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid PORT');
  const pool=env.DATABASE_URL?createPool(env):undefined;
  if(pool)pool.on('error',()=>{console.error('Database pool error');});
  const auth=pool&&env.JWT_SECRET?createAuth({pool,env}):undefined;
  if(!auth)console.warn('Auth disabled: DATABASE_URL and JWT_SECRET (32+ characters) are required');
  const chatConfigured=Boolean(auth && env.OPENAI_API_KEY && env.OPENAI_MODEL && approvedResponses.some(c=>c.reviewed===true));
  if(!chatConfigured) console.warn('Chat disabled: authentication, OpenAI configuration and reviewed responses are required');
  const app=createApp({pool,openai:chatConfigured?fromEnvironment(env):undefined,contentCatalog:chatConfigured?createContentCatalog({approvedResponses}):undefined,auth,reviewedTactics});
  const server=app.listen(port,'127.0.0.1',()=>console.log('SpotIt listening on http://127.0.0.1:'+port));
  server.on('close',()=>{if(pool)pool.end().catch(()=>{});});
  return server;
}
if(require.main===module){
  require('dotenv').config({path:require('path').join(__dirname,'.env'),quiet:true});
  start(loadReviewConfig(process.env.CONTENT_REVIEW_FILE));
}
module.exports={createApp,createAuth,start};
