const test=require('node:test');
const assert=require('node:assert/strict');
const {createOpenAIService}=require('./openai');
for(const label of ['boundary','acceptance','uncertain','distress','invalid']){
 test('shared reaction classifier: '+label,async()=>{
  const service=createOpenAIService({model:'test',client:{responses:{create:async(args,opts)=>{
   assert.equal(args.store,false);assert.equal(opts.maxRetries,0);
   return {status:'completed',output_text:label};
  }}}});
  assert.equal(await service.classifyReaction({userText:'לא הם כן מבינים אותי',warningType:'isolation'}),label==='invalid'?null:label);
 });
}
test('reaction provider failure is uncertain',async()=>{
 const service=createOpenAIService({model:'test',client:{responses:{create:async()=>{throw Error('offline')}}}});
 assert.equal(await service.classifyReaction({userText:'לא תודה',warningType:'gift'}),null);
});
test('all seven reviewed tactics use the same classifier',async()=>{
 const service=createOpenAIService({model:'test',client:{responses:{create:async()=>({status:'completed',output_text:'boundary'})}}});
 for(const warningType of ['commercial_pressure','body_comparison','secrecy','gift','meeting_request','isolation','photo_request'])assert.equal(await service.classifyReaction({userText:'לא מתאים לי',warningType}),'boundary');
});
