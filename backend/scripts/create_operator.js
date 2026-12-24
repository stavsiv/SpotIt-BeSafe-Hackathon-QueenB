// Creates an operator user. There is no public sign-up for operators.
// Run from backend:  npm run create-operator -- operator@example.com
// The password is prompted in the terminal and not kept in shell history.
const path = require('path');
const readline = require('readline/promises');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const { createPool } = require('../chat_engine/db');
const { createUserRepository } = require('../auth/users');
const { createPasswords } = require('../auth/passwords');
const { email: cleanEmail, password: cleanPassword, nickname: cleanNickname } = require('../auth/validation');

async function main() {
  const email = cleanEmail(process.argv[2]);
  if (!email) throw new Error('Usage: npm run create-operator -- <email> [nickname]');
  const nickname = cleanNickname(process.argv[3] || 'מפעיל_' + email.split('@')[0].slice(0, 20));
  if (!nickname) throw new Error('Invalid nickname');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const password = cleanPassword(await rl.question('Password (8+ characters): '));
  rl.close();
  if (!password) throw new Error('Password must be at least 8 characters');

  const pool = createPool();
  try {
    const result = await createUserRepository(pool).createOperator({
      email, nickname, firstName: 'מפעיל', lastName: 'מערכת', birthYear: 1990, ageBand: '14+',
      passwordHash: await createPasswords().hash(password)
    });
    if (result.error) throw new Error(result.error);
    console.log(`Operator created: ${email} (${result.user.public_ref})`);
  } finally { await pool.end(); }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
