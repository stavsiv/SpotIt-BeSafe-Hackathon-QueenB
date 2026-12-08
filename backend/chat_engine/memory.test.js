const test=require('node:test');
const assert=require('node:assert/strict');
const {createMemory,styleFor}=require('./memory');
test('memory expires and rejects arbitrary interest text',()=>{
 let time=0;const m=createMemory({ttl:10,now:()=>time});
 m.remember('c','photography','a');assert.equal(m.get('c').interest,'photography');
 time=11;assert.deepEqual(m.get('c'),{interest:'general',usedIds:[]});
 m.remember('c','private text','b');assert.equal(m.get('c').interest,'general');
 m.clear('c');assert.deepEqual(m.get('c').usedIds,[]);
});
test('memory is bounded and style is stable',()=>{
 const m=createMemory({maxEntries:1});m.remember('a','music','a');m.remember('b','art','b');
 assert.deepEqual(m.get('a').usedIds,[]);assert.equal(styleFor('agent'),styleFor('agent'));
});
