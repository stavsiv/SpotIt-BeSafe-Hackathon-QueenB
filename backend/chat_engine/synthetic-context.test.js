const test=require('node:test');
const assert=require('node:assert/strict');
const {syntheticContext}=require('./synthetic-context');
const {createMemory}=require('./memory');
const env={SYNTHETIC_CHAT_ENABLED:'true',SYNTHETIC_CHAT_USER_ID:'test-user'};
test('synthetic context disabled by default and restricted to designated account',()=>{
 assert.equal(syntheticContext('כדורעף','test-user',{}),null);
 assert.equal(syntheticContext('כדורעף','other',env),null);
 assert.equal(syntheticContext('המממ כדורעף','test-user',env),'המממ כדורעף');
});
test('obvious personal information blocked in synthetic context',()=>{
 for(const message of ['קוראים לי דנה','a@example.com','0501234567','https://example.com','כתובת שלי'])assert.equal(syntheticContext(message,'test-user',env),null);
});
test('temporary history bounded and inaccessible after expiration or clear',()=>{
 let time=0;
 const memory=createMemory({ttl:100,now:()=>time});
 for(let i=0;i<6;i++)memory.remember('c','general','id'+i,'תגובה',{userText:'כדורעף'});
 assert.equal(memory.history('c').length,4);
 assert.equal(memory.history('other').length,0);
 time=101;
 assert.deepEqual(memory.history('c'),[]);
 memory.remember('c','general','id','תגובה',{userText:'כדורעף'});
 memory.clear('c');
 assert.deepEqual(memory.history('c'),[]);
});
