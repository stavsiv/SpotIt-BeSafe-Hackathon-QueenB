const test = require('node:test');
const assert = require('node:assert/strict');
const { createRoomRepository } = require('./rooms');

test('public catalog queries select only public fields and bind topic', async () => {
  const pool = { query: async (sql, params) => {
    assert.match(sql, /SELECT id, display_name AS name FROM agents/);
    assert.deepEqual(params, ['hobby']);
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
