const {draftResponses}=require('./catalog');
const {readFileSync}=require('node:fs');
function loadReviewConfig(path){
 if(!path)return {approvedResponses:[],reviewedTactics:[]};
 const manifest=JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''));
 if(!Array.isArray(manifest.responseIds)||!Array.isArray(manifest.scenarioTactics)||typeof manifest.reviewReference!=='string'||!manifest.reviewReference.trim())throw new Error('Invalid review manifest');
 const ids=new Set(manifest.responseIds);
 if([...ids].some(id=>!draftResponses.some(c=>c.id===id)))throw new Error('Unknown response ID');
 const tactics=new Set(['commercial_pressure','body_comparison','secrecy','gift','meeting_request','isolation','photo_request']);
 if(manifest.scenarioTactics.some(t=>!tactics.has(t)))throw new Error('Unknown scenario tactic');
 return {approvedResponses:draftResponses.filter(c=>ids.has(c.id)).map(c=>({...c,reviewed:true})),reviewedTactics:[...new Set(manifest.scenarioTactics)]};
}
module.exports={loadReviewConfig};
