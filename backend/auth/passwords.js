const bcrypt = require('bcryptjs');

function createPasswords({ rounds = 12 } = {}) {
  // Fixed hash to compare against when the email doesn't exist, so response time doesn't reveal registered emails.
  const dummy = bcrypt.hashSync('not-a-real-password', rounds);
  return {
    hash: plain => bcrypt.hash(plain, rounds),
    verify: async (plain, hash) => typeof hash === 'string' ? bcrypt.compare(plain, hash) : (await bcrypt.compare(plain, dummy), false)
  };
}
module.exports = { createPasswords };
