function imposterTest(userId,env=process.env){
 return env.IMPOSTER_TEST_MODE==='true'&&env.NODE_ENV!=='production'&&env.SYNTHETIC_CHAT_ENABLED==='true'&&!!env.SYNTHETIC_CHAT_USER_ID&&String(userId)===env.SYNTHETIC_CHAT_USER_ID;
}
module.exports={imposterTest};
