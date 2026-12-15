// Developer-only synthetic dialogue. This is not a complete PII anonymizer.
function isSyntheticAccount(userId,env=process.env){
 if(env.NODE_ENV==='production'||env.SYNTHETIC_CHAT_ENABLED!=='true'||!userId)return false;
 const ids=[env.SYNTHETIC_CHAT_USER_ID??'',...(env.SYNTHETIC_CHAT_USER_IDS??'').split(',')].map(x=>x.trim()).filter(Boolean);
 return ids.includes(String(userId));
}
function syntheticContext(message,userId,env=process.env){
 if(!isSyntheticAccount(userId,env))return null;
 if(typeof message!=='string'||message.length>500)return null;
 if(/https?:|www\.|@|\d|[\u202a-\u202e\u2066-\u2069]|(?:קוראים לי|אני גר|בית ספר|כתובת|טלפון|אינסטגרם|שם משפחה)/iu.test(message))return null;
 return message.trim()||null;
}
module.exports={syntheticContext,isSyntheticAccount};
