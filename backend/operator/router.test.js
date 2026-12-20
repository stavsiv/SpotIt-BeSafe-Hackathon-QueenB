const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { createOperatorRouter } = require('./router');

async function setup(rows) {
  const app = express();
  const authenticate = (req, res, next) => { req.user = { id: 'x', role: req.get('x-role') }; next(); };
  const pool = { query: async sql => ({ rows: sql.includes('FROM agents') ? rows : [] }) };
  app.use('/api/operator', createOperatorRouter({ pool, authenticate }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const get = async (path, role) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/operator${path}`, { headers: { 'x-role': role } });
    return { status: res.status, body: await res.json() };
  };
  return { get, close: () => new Promise(r => server.close(r)) };
}

test('agent types and tactics are visible to operators only', async t => {
  const rows = [{ id: 'a', name: 'ליאור', topic: 'series', role: 'harmful', tactic: 'secrecy', maxLevel: 2, isActive: false }];
  const { get, close } = await setup(rows); t.after(close);
  assert.equal((await get('/agents', 'student')).status, 403);
  const ok = await get('/agents', 'operator');
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.body.agents, rows);
});
