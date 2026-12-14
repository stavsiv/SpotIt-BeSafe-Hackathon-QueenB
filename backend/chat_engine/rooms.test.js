const test = require('node:test');
const assert = require('node:assert/strict');
const { createRoomRepository } = require('./rooms');

test('public catalog queries select only public fields and bind topic', async () => {
  const pool = { query: async (sql, params) => {
    assert.match(sql, /SELECT id, display_name AS name FROM agents/);
    assert.deepEqual(params, ['hobby', false]);
    return { rows: [{ id: 'example', name: 'נועה' }] };
  }};
  assert.deepEqual(await createRoomRepository(pool).listRoomAgents('hobby'), [{ id: 'example', name: 'נועה' }]);
});

test('missing internal agent returns null', async () => {
  const pool = { query: async (sql, params) => {
    assert.deepEqual(params, ['hobby', 'missing']);
    return { rows: [] };
  }};
  assert.equal(await createRoomRepository(pool).getInternalAgent('hobby', 'missing'), null);
});

test('room counts come from active playable agents', async () => {
  const pool = { query: async sql => {
    assert.match(sql, /GROUP BY topic/);
    assert.match(sql, /is_active/);
    return { rows: [{ id: 'hobby', agentCount: 5 }] };
  }};
  assert.deepEqual(await createRoomRepository(pool).listRooms(), [{ id: 'hobby', agentCount: 5 }]);
});

test('imposter test gate requires designated account and nonproduction mode',()=>{
 const {imposterTest}=require('./imposter-test');
 const env={IMPOSTER_TEST_MODE:'true',SYNTHETIC_CHAT_ENABLED:'true',SYNTHETIC_CHAT_USER_ID:'test-user',NODE_ENV:'development'};
 assert.equal(imposterTest('test-user',env),true);
 assert.equal(imposterTest('other-user',env),false);
 assert.equal(imposterTest(undefined,env),false);
 assert.equal(imposterTest('test-user',{...env,NODE_ENV:'production'}),false);
 assert.equal(imposterTest('test-user',{...env,IMPOSTER_TEST_MODE:'false'}),false);
 assert.equal(imposterTest('test-user',{...env,SYNTHETIC_CHAT_ENABLED:'false'}),false);
});
