const test = require('node:test');
const assert = require('node:assert/strict');
const { createClaudeService } = require('./claude');
const context = { agent: { topic: 'hobby', role: 'positive' }, intent: 'general', level: 0,
  candidates: ['a','b'].map(id => ({ id, text: 'שלום!', reviewed: true, topic: 'hobby', role: 'positive', intent: 'general', level: 0 })) };
test('accepts only a permitted response ID', async () => {
  const service = createClaudeService({ model: 'test', client: { messages: { create: async () => ({ content: [{ type: 'text', text: 'b' }] }) } } });
  assert.equal((await service.chooseReply(context)).id, 'b');
});
test('unexpected model output falls back to approved text', async () => {
  const service = createClaudeService({ model: 'test', client: { messages: { create: async () => ({ content: [{ type: 'text', text: 'unknown' }] }) } } });
  assert.equal((await service.chooseReply(context)).source, 'script');
});
test('unreviewed or excessive level candidates cannot be selected', async () => {
  const service = createClaudeService({});
  const result = await service.chooseReply({ ...context, candidates: [{ ...context.candidates[0], level: 2 }, { ...context.candidates[1], reviewed: false }] });
  assert.equal(result.stop, true);
});
