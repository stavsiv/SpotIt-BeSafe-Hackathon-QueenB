// Access to the users table. All queries are parameterized.
const { publicRef } = require('./validation');

const PUBLIC = 'id, public_ref, nickname, role, age_band, consent_status, avatar';
const toPublic = u => u && ({ publicRef: u.public_ref, nickname: u.nickname, role: u.role, ageBand: u.age_band, consentStatus: u.consent_status, avatar: u.avatar ?? null });

// 23505 = UNIQUE violation. Return which field is taken, by constraint name.
function uniqueField(error) {
  if (error?.code !== '23505') return null;
  const c = String(error.constraint || '');
  return c.includes('email') ? 'email' : c.includes('nickname') ? 'nickname' : c.includes('public_ref') ? 'public_ref' : 'unknown';
}

function createUserRepository(pool) {
  async function insertUser(fields) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { rows } = await pool.query(
          `INSERT INTO users (public_ref, nickname, first_name, last_name, email, birth_year, age_band, role,
             password_hash, consent_status, consent_at, consent_version)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING ${PUBLIC}`,
          [publicRef(), fields.nickname, fields.firstName, fields.lastName, fields.email, fields.birthYear,
            fields.ageBand, fields.role, fields.passwordHash, fields.consentStatus, fields.consentAt, fields.consentVersion]);
        return { user: rows[0] };
      } catch (error) {
        const field = uniqueField(error);
        if (field === 'public_ref') continue; // rare collision on the random code: try again
        if (field === 'email' || field === 'nickname') return { error: field + '_taken' };
        throw error;
      }
    }
    throw new Error('Could not allocate public_ref');
  }

  return {
    createStudent: f => insertUser({ ...f, role: 'student', consentStatus: 'granted', consentAt: new Date() }),
    createOperator: f => insertUser({ ...f, role: 'operator', consentStatus: 'pending', consentAt: null, consentVersion: null }),
    async findByEmail(email) {
      const { rows } = await pool.query(`SELECT ${PUBLIC}, password_hash FROM users WHERE email = $1`, [email]);
      return rows[0] ?? null;
    },
    async findById(id) {
      const { rows } = await pool.query(`SELECT ${PUBLIC} FROM users WHERE id = $1`, [id]);
      return rows[0] ?? null;
    },
    async updateNickname(id, nickname) {
      try {
        const { rows } = await pool.query(`UPDATE users SET nickname = $2 WHERE id = $1 RETURNING ${PUBLIC}`, [id, nickname]);
        return rows[0] ? { user: rows[0] } : { error: 'not_found' };
      } catch (error) {
        if (uniqueField(error) === 'nickname') return { error: 'nickname_taken' };
        throw error;
      }
    },
    async updateAvatar(id, avatar) {
      const { rows } = await pool.query(`UPDATE users SET avatar = $2 WHERE id = $1 RETURNING ${PUBLIC}`, [id, avatar]);
      return rows[0] ? { user: rows[0] } : { error: 'not_found' };
    },
    async touchLastLogin(id) {
      await pool.query('UPDATE users SET last_login_at = now() WHERE id = $1', [id]);
    }
  };
}

module.exports = { createUserRepository, toPublic };
