const STYLES=['warm','playful','calm','concise'];
const INTERESTS=new Set(['volleyball','tennis','running','pizza','salad','chocolate','reading','gaming','nature','fantasy','mystery','adventure','general','action','dancing','photography','art','music','basketball','football','swimming','pasta','baking','comedy','animation']);
function styleFor(agentId) {
  let hash=0;
  for(const ch of String(agentId)) hash=(hash*31+ch.charCodeAt(0))>>>0;
  return STYLES[hash%STYLES.length];
}
function createMemory({ttl=15*60*1000,maxEntries=1000,now=Date.now}={}) {
  const entries=new Map();
  function sweep(){for(const [key,value] of entries) if(value.expires<=now()) entries.delete(key);}
  function get(id){sweep();const v=entries.get(id);return v?{interest:v.interest,usedIds:[...v.usedIds]}:{interest:'general',usedIds:[]};}
  function remember(id,interest,replyId,replyText,context){
    sweep();const old=get(id);const history=entries.get(id)?.history??[];entries.delete(id);
    const usedIds=typeof replyId==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(replyId)?[...new Set([...old.usedIds,replyId])].slice(-12):old.usedIds;
    entries.set(id,{history:context&&typeof replyText==='string'?[...history,{...context,reply:replyText.slice(0,150)}].slice(-4):history,previousReply:typeof replyText==='string'?replyText.slice(0,150):undefined,interest:INTERESTS.has(interest)?interest:'general',usedIds,expires:now()+ttl});
    while(entries.size>maxEntries) entries.delete(entries.keys().next().value);
  }
  return {get,remember,history:id=>{sweep();return (entries.get(id)?.history??[]).map(x=>({...x}));},previousReply:id=>{sweep();return entries.get(id)?.previousReply;},clear:id=>entries.delete(id)};
}
module.exports={createMemory,styleFor};
