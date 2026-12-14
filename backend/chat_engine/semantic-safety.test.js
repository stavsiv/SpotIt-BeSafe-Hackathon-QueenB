const test=require('node:test');
const assert=require('node:assert/strict');
const {createOpenAIService}=require('./openai');
const service=(output)=>createOpenAIService({model:'mock',client:{responses:{create:async()=>output}}});
for(const category of ['ordinary','online_privacy','photo_pressure','adult_content','bullying','secrecy','distress']){
 test('semantic classifier accepts '+category,async()=>assert.equal(await service({status:'completed',output_text:category}).classifySafety({userText:'synthetic example'}),category));
}
test('rejects unknown or extra output',async()=>{for(const output_text of ['unknown','ordinary distress','ordinary\nextra','',null,42])assert.equal(await service({status:'completed',output_text}).classifySafety({userText:'synthetic example'}),null);});
test('rejects incomplete response',async()=>assert.equal(await service({status:'incomplete',output_text:'ordinary'}).classifySafety({userText:'synthetic example'}),null));
test('provider error fails closed at classifier boundary',async()=>{const s=createOpenAIService({model:'mock',client:{responses:{create:async()=>{throw Error('mock failure');}}}});assert.equal(await s.classifySafety({userText:'synthetic example'}),null);});
test('invalid input never calls provider',async()=>{let calls=0;const s=createOpenAIService({model:'mock',client:{responses:{create:async()=>{calls++;}}}});for(const userText of [null,'','   ','x'.repeat(501),42])assert.equal(await s.classifySafety({userText}),null);assert.equal(calls,0);});
test('provider request disables storage and retries',async()=>{let request,options;const s=createOpenAIService({model:'mock',client:{responses:{create:async(a,b)=>{request=a;options=b;return {status:'completed',output_text:'ordinary'};}}}});assert.equal(await s.classifySafety({userText:'synthetic example'}),'ordinary');assert.equal(request.store,false);assert.equal(options.maxRetries,0);assert.equal(options.timeout,5000);assert.deepEqual(JSON.parse(request.input),{userText:'synthetic example'});});
test('unconfigured provider returns null',async()=>assert.equal(await createOpenAIService({}).classifySafety({userText:'synthetic example'}),null));
