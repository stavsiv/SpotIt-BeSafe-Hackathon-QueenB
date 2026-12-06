function createPool(env = process.env) {
  if (!env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const { Pool } = require('pg');
  return new Pool({ connectionString: env.DATABASE_URL, max: 10,
    connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000 });
}
module.exports = { createPool };
