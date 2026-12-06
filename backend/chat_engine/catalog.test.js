const test=require('node:test');
const assert=require('node:assert/strict');
const {draftResponses,createContentCatalog}=require('./catalog');
const context={agent:{topic:'hobby',role:'positive'},intent:'general',level:0,interest:'photography'};
test('drafts never become approved automatically',async()=>{
  assert.ok(draftResponses.length>0);
  assert.deepEqual(await createContentCatalog({approvedResponses:draftResponses}).getCandidates(context),[]);
});
test('only approved matching responses are eligible',async()=>{
  const candidate={...draftResponses.find(c=>c.topic==='hobby'&&c.interest==='photography'),reviewed:true};
  const catalog=createContentCatalog({approvedResponses:[candidate,{...candidate,role:'harmful'},{...candidate,level:2},{...candidate,interest:'music'}]});
  assert.deepEqual(await catalog.getCandidates(context),[candidate]);
});
