const test = require('node:test');
const assert = require('node:assert/strict');
const { listRooms, listRoomAgents, getInternalAgent } = require('./rooms');

test('room contains four public profiles without roles', () => {
  assert.equal(listRooms()[0].agentCount, 4);
  const agents = listRoomAgents('hobbies');
  assert.equal(agents.length, 4);
  for (const agent of agents) {
    assert.deepEqual(Object.keys(agent).sort(), ['bio', 'id', 'name']);
  }
  assert.equal(JSON.stringify(listRooms()).includes('imposter'), false);
});

test('internal lookup retains roles and returns independent objects', () => {
  const agents = listRoomAgents('hobbies').map(a => getInternalAgent('hobbies', a.id));
  assert.equal(agents.filter(a => a.role === 'imposter').length, 1);
  agents[0].role = 'imposter';
  assert.equal(getInternalAgent('hobbies', agents[0].id).role, 'positive');
});

test('unknown rooms and agents return null', () => {
  assert.equal(listRoomAgents('missing'), null);
  assert.equal(getInternalAgent('missing', 'h1'), null);
  assert.equal(getInternalAgent('hobbies', 'missing'), null);
});
