const test = require('node:test');
const assert = require('node:assert/strict');
const v = require('./validation');

const now = new Date('2026-12-12');
const valid = { email: 'Dana@Example.com ', password: 'secret123', firstName: 'דנה', lastName: 'כהן', nickname: 'דנה_הכוכבת', birthYear: 2013, consent: true };

test('age band is derived from birth year and under-12 is rejected', () => {
  assert.equal(v.ageBandFor(2014, now), '12-13');
  assert.equal(v.ageBandFor(2013, now), '12-13');
  assert.equal(v.ageBandFor(2012, now), '14+');
  assert.equal(v.ageBandFor(2015, now), null);
  assert.equal(v.ageBandFor('2012', now), null);
});

test('nickname cannot carry an email or phone number', () => {
  assert.equal(v.nickname('  כוכבת   הים '), 'כוכבת הים');
  assert.equal(v.nickname('a'), null);
  assert.equal(v.nickname('dana@mail.com'), null);
  assert.equal(v.nickname('dana0521234567'), null);
  assert.equal(v.nickname('x'.repeat(31)), null);
});

test('registration normalizes email and requires consent', () => {
  const ok = v.validateRegistration(valid);
  assert.equal(ok.value.email, 'dana@example.com');
  assert.ok(['12-13', '14+'].includes(ok.value.ageBand));
  assert.equal(v.validateRegistration({ ...valid, consent: undefined }).error, 'consent_required');
  assert.equal(v.validateRegistration({ ...valid, consent: 'true' }).error, 'consent_required');
  assert.equal(v.validateRegistration({ ...valid, password: 'short' }).error, 'invalid_password');
  assert.equal(v.validateRegistration({ ...valid, birthYear: new Date().getFullYear() - 8 }).error, 'too_young');
  assert.equal(v.validateRegistration({ ...valid, email: 'not-an-email' }).error, 'invalid_email');
});

test('public_ref is random and fits the column', () => {
  const a = v.publicRef(), b = v.publicRef();
  assert.match(a, /^U-[A-Z2-9]{7}$/);
  assert.ok(a.length <= 12);
  assert.notEqual(a, b);
});

test('avatar accepts only the closed list or null', () => {
  assert.equal(v.AVATARS.length, 18);
  assert.deepEqual(v.avatar('hoodie'), { value: 'hoodie' });
  assert.deepEqual(v.avatar(null), { value: null });
  assert.equal(v.avatar('../../etc'), null);
  assert.equal(v.avatar(undefined), null);
});
