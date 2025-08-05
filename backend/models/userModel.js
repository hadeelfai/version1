const db = require('../db');

class UserModel {
  // Create new user
  async create(userData) {
    const { email, password_hash, full_name, phone, nafath_id } = userData;
    
    const query = `
      INSERT INTO users (email, password_hash, full_name, phone, nafath_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, email, full_name, phone, nafath_id, nafath_verified, 
                trust_score, created_at, updated_at
    `;
    
    const result = await db.query(query, [email, password_hash, full_name, phone, nafath_id]);
    return result.rows[0];
  }

  // Find user by email
  async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await db.query(query, [email]);
    return result.rows[0];
  }

  // Find user by ID
  async findById(id) {
    const query = `
      SELECT id, email, full_name, phone, avatar_url, nafath_id, 
             nafath_verified, trust_score, created_at, updated_at
      FROM users WHERE id = $1
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Update user
  async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ${paramCount}`);
        values.push(updateData[key]);
        paramCount++;
      }
    });

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE users 
      SET ${fields.join(', ')}
      WHERE id = ${paramCount}
      RETURNING id, email, full_name, phone, avatar_url, nafath_verified, trust_score
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Update trust score
  async updateTrustScore(id, score) {
    const query = `
      UPDATE users 
      SET trust_score = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING trust_score
    `;
    const result = await db.query(query, [score, id]);
    return result.rows[0];
  }

  // Verify Nafath ID
  async verifyNafath(id, nafathId) {
    const query = `
      UPDATE users 
      SET nafath_id = $1, nafath_verified = true, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING nafath_verified
    `;
    const result = await db.query(query, [nafathId, id]);
    return result.rows[0];
  }
}

module.exports = new UserModel();