const db = require('../db');

class BookingModel {
  // Create new booking
  async create(bookingData) {
    const {
      product_id, renter_id, owner_id, start_date, end_date,
      total_days, price_per_day, security_deposit, insurance_fee,
      total_amount, notes
    } = bookingData;

    const query = `
      INSERT INTO bookings (
        product_id, renter_id, owner_id, start_date, end_date,
        total_days, price_per_day, security_deposit, insurance_fee,
        total_amount, notes, status, payment_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending', 'pending')
      RETURNING *
    `;

    const result = await db.query(query, [
      product_id, renter_id, owner_id, start_date, end_date,
      total_days, price_per_day, security_deposit, insurance_fee,
      total_amount, notes
    ]);

    return result.rows[0];
  }

  // Find booking by ID
  async findById(id) {
    const query = 'SELECT * FROM bookings WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find booking with full details
  async findByIdWithDetails(id) {
    const query = `
      SELECT b.*, p.title as product_title, p.location_address,
             p.latitude, p.longitude, pi.image_url as product_image,
             r.full_name as renter_name, r.phone as renter_phone,
             r.avatar_url as renter_avatar,
             o.full_name as owner_name, o.phone as owner_phone,
             o.avatar_url as owner_avatar
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users r ON b.renter_id = r.id
      JOIN users o ON b.owner_id = o.id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = true
      WHERE b.id = $1
    `;

    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find bookings by user
  async findByUser(userId, options = {}) {
    const { type = 'all', status, page = 1, limit = 10 } = options;

    let whereClause = '';
    const params = [userId];
    let paramCount = 2;

    if (type === 'renter') {
      whereClause = 'WHERE b.renter_id = $1';
    } else if (type === 'owner') {
      whereClause = 'WHERE b.owner_id = $1';
    } else {
      whereClause = 'WHERE (b.renter_id = $1 OR b.owner_id = $1)';
    }

    if (status) {
      whereClause += ` AND b.status = ${paramCount}`;
      params.push(status);
      paramCount++;
    }

    const query = `
      SELECT b.*, p.title as product_title, pi.image_url as product_image,
             CASE 
               WHEN b.renter_id = $1 THEN o.full_name 
               ELSE r.full_name 
             END as other_party_name,
             CASE 
               WHEN b.renter_id = $1 THEN 'renter' 
               ELSE 'owner' 
             END as user_role
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users r ON b.renter_id = r.id
      JOIN users o ON b.owner_id = o.id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = true
      ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT ${paramCount} OFFSET ${paramCount + 1}
    `;

    params.push(limit, (page - 1) * limit);

    const result = await db.query(query, params);
    return result.rows;
  }

  // Update booking status
  async updateStatus(id, status) {
    const query = `
      UPDATE bookings 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await db.query(query, [status, id]);
    return result.rows[0];
  }

  // Update payment status
  async updatePaymentStatus(id, paymentStatus) {
    const query = `
      UPDATE bookings 
      SET payment_status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await db.query(query, [paymentStatus, id]);
    return result.rows[0];
  }

  // Find booking by payment intent
  async findByPaymentIntent(paymentIntentId) {
    const query = 'SELECT * FROM bookings WHERE payment_intent_id = $1';
    const result = await db.query(query, [paymentIntentId]);
    return result.rows[0];
  }

  // Update booking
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
      UPDATE bookings 
      SET ${fields.join(', ')}
      WHERE id = ${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Get booking statistics
  async getStats(userId, userType = 'both') {
    let whereClause = '';
    if (userType === 'renter') {
      whereClause = 'WHERE renter_id = $1';
    } else if (userType === 'owner') {
      whereClause = 'WHERE owner_id = $1';
    } else {
      whereClause = 'WHERE (renter_id = $1 OR owner_id = $1)';
    }

    const query = `
      SELECT 
        COUNT(*) as total_bookings,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount END), 0) as total_earnings
      FROM bookings
      ${whereClause}
    `;

    const result = await db.query(query, [userId]);
    return result.rows[0];
  }
}

module.exports = new BookingModel();