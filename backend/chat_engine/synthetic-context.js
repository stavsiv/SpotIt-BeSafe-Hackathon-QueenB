// Developer-only synthetic dialogue. This is not a complete PII anonymizer.
function syntheticContext(message,userId,env=process.env){
 if(env.SYNTHETIC_CHAT_ENABLED!=='true'||!env.SYNTHETIC_CHAT_USER_ID||String(userId)!==env.SYNTHETIC_CHAT_USER_ID)return null;
 if(typeof message!=='string'||message.length>500)return null;
 if(/https?:|www\.|@|\d|[\u202a-\u202e\u2066-\u2069]|(?:קוראים לי|אני גר|בית ספר|כתובת|טלפון|אינסטגרם|שם משפחה)/iu.test(message))return null;
 return message.trim()||null;
}
module.exports={syntheticContext};
