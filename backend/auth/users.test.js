const test = require('node:test');
const assert = require('node:assert/strict');
const { createUserRepository } = require('./users');

const fields = { email: 'a@b.co', nickname: 'nick', firstName: 'א', lastName: 'ב', birthYear: 2012, ageBand: '14+', passwordHash: '$2a$hash', consentVersion: 'hack-v1' };
const unique = constraint => Object.assign(new Error('dup'), { code: '23505', constraint });

test('duplicate email or nickname becomes a clear error', async () => {
  for (const [constraint, error] of [['users_email_key', 'email_taken'], ['users_nickname_key', 'nickname_taken']]) {
    const repo = createUserRepository({ query: async () => { throw unique(constraint); } });
    assert.deepEqual(await repo.createStudent(fields), { error });
  }
});

test('public_ref collision is retried, students get granted consent, only the hash is stored', async () => {
  const calls = [];
  const repo = createUserRepository({ query: async (sql, params) => {
    calls.push(params);
    if (calls.length === 1) throw unique('users_public_ref_key');
    return { rows: [{ id: 'u1' }] };
  } });
  assert.deepEqual(await repo.createStudent(fields), { user: { id: 'u1' } });
  const params = calls[1];
  assert.equal(params[7], 'student');
  assert.equal(params[8], '$2a$hash');
  assert.equal(params[9], 'granted');
  assert.notEqual(calls[0][0], undefined);
});

test('nickname update reports a taken nickname', async () => {
  const repo = createUserRepository({ query: async () => { throw unique('users_nickname_key'); } });
  assert.deepEqual(await repo.updateNickname('u1', 'taken'), { error: 'nickname_taken' });
});
