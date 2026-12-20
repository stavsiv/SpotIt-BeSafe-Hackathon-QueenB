const bcrypt = require('bcryptjs');

function createPasswords({ rounds = 12 } = {}) {
  // hash קבוע להשוואה כשהאימייל לא קיים, כדי שזמן התגובה לא יסגיר אילו אימיילים רשומים.
  const dummy = bcrypt.hashSync('not-a-real-password', rounds);
  return {
    hash: plain => bcrypt.hash(plain, rounds),
    verify: async (plain, hash) => typeof hash === 'string' ? bcrypt.compare(plain, hash) : (await bcrypt.compare(plain, dummy), false)
  };
}
module.exports = { createPasswords };
