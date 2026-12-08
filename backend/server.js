const express = require('express');
const { createChatRouter } = require('./chat_engine/api');
const { createPool } = require('./chat_engine/db');
const { fromEnvironment } = require('./chat_engine/openai');
const { createContentCatalog } = require('./chat_engine/catalog');

function createApp({pool, openai, contentCatalog, authenticate} = {}) {
  const app = express();
  app.disable('x-powered-by');
  const ready = Boolean(pool && openai && contentCatalog && typeof authenticate === 'function');
  app.use((req,res,next)=>{res.set('Cache-Control','no-store');next();});
  app.get('/health', (req,res)=>res.json({status:'ok',chatConfigured:ready}));
  if (ready) app.use('/api',createChatRouter({pool,openai,contentCatalog,authenticate}));
  else app.use('/api',(req,res)=>res.status(503).json({error:'chat_not_configured'}));
  app.use((req,res)=>res.status(404).json({error:'not_found'}));
  app.use((err,req,res,next)=>{if(res.headersSent)return next(err);res.status(500).json({error:'internal_error'});});
  return app;
}

function start({env=process.env,authenticate,approvedResponses=[]}={}) {
  const port=Number(env.PORT || 3000);
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid PORT');
  const configured=Boolean(env.DATABASE_URL && env.OPENAI_API_KEY && env.OPENAI_MODEL && typeof authenticate==='function' && approvedResponses.some(c=>c.reviewed===true));
  const pool=configured?createPool(env):undefined;
  if(pool)pool.on('error',()=>{console.error('Database pool error');});
  const app=createApp({pool,openai:configured?fromEnvironment(env):undefined,contentCatalog:configured?createContentCatalog({approvedResponses}):undefined,authenticate});
  const server=app.listen(port,'127.0.0.1',()=>console.log('SpotIt listening on http://127.0.0.1:'+port));
  server.on('close',()=>{if(pool)pool.end().catch(()=>{});});
  return server;
}
if(require.main===module){
  require('dotenv').config({path:require('path').join(__dirname,'.env'),quiet:true});
  start();
}
module.exports={createApp,start};
