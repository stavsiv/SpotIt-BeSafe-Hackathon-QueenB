const test = require('node:test');
const assert = require('node:assert/strict');
const { createFlagRepository } = require('./flags');

test('matches configured keywords without returning them or message text', async () => {
  const repo = createFlagRepository({ query: async () => ({ rows: [
    { id: 1, key: 'boundary', kind: 'green', keywords: { he: ['לא נוח לי'], en: ['STOP ASKING'] } },
    { id: 2, key: 'other', kind: 'red', keywords: [] }
  ] }) });
  assert.deepEqual(await repo.detectFlags('STOP   ASKING'), [{ id: 1, key: 'boundary', kind: 'green' }]);
  assert.deepEqual(await repo.detectFlags('לא נוח לי'), [{ id: 1, key: 'boundary', kind: 'green' }]);
});

test('writes only event metadata using bound parameters', async () => {
  const calls = [];
  const client = { query: async (...args) => calls.push(args) };
  await createFlagRepository(client).recordFlags(client, {
    conversationId: 'conversation', sender: 'user', turnNo: 1, flags: [{ id: 2 }]
  });
  assert.deepEqual(calls[0][1], ['conversation', 2, 'user', 1, null, 'keyword']);
});

test('rejects invalid sender', async () => {
  const repo = createFlagRepository({});
  await assert.rejects(repo.recordFlags({}, { sender: 'other', turnNo: 1, flags: [] }), TypeError);
});
