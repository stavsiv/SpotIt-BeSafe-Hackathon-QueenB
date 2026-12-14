const test=require('node:test');
const assert=require('node:assert/strict');
const {profileFor}=require('./characters');
const {draftResponses,createContentCatalog}=require('./catalog');
const rooms={food:['מורן_מבשלת','נועה','שירה','רוני','דנה'],series:['תומר','מאיה','יובל','ליאור','אור'],sport:['אופיר','עמית','גל','נטע','רועי'],hobby:['הילה','אלה','מיכל','שחר','עדי']};
test('twenty distinct character openings',()=>{const openings=Object.entries(rooms).flatMap(([topic,names])=>names.map(name=>profileFor(topic,name).opening));assert.equal(new Set(openings).size,20);assert.equal(profileFor('food','unknown'),null);});
test('expanded drafts remain unavailable without review',async()=>{assert.ok(draftResponses.every(c=>c.reviewed===false));const catalog=createContentCatalog({approvedResponses:draftResponses});assert.deepEqual(await catalog.getCandidates({agent:{topic:'food',role:'positive'},intent:'general',level:0}),[]);});
