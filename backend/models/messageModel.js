const db = require('../db');

class MessageModel {
  // Create new message
  async create(messageData) {
    const { sender_id, receiver_id, booking_id, content, message_type } = messageData;

    const query = `
      INSERT INTO messages (sender_id, receiver_id, booking_id, content, message_type)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await db.query(query, [
      sender_id, receiver_id, booking_id, content, message_type
    ]);

    return result.rows[0];
  }

  // Find messages by booking
  async findByBooking(bookingId, options = {}) {
    const { page = 1, limit = 50 } = options;

    const query = `
      SELECT m.*, u.full_name as sender_name, u.avatar_url as sender_avatar
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.booking_id = $1
      ORDER BY m.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await db.query(query, [
      bookingId, limit, (page - 1) * limit
    ]);

    // Return in chronological order (oldest first)
    return result.rows.reverse();
  }

  // Mark messages as read
  async markAsRead(bookingId, userId) {
    const query = `
      UPDATE messages 
      SET read_at = CURRENT_TIMESTAMP
      WHERE booking_id = $1 AND receiver_id = $2 AND read_at IS NULL
    `;

    await db.query(query, [bookingId, userId]);
  }

  // Get unread message count
  async getUnreadCount(userId) {
    const query = `
      SELECT COUNT(*) as unread_count
      FROM messages
      WHERE receiver_id = $1 AND read_at IS NULL
    `;

    const result = await db.query(query, [userId]);
    return parseInt(result.rows[0].unread_count);
  }

  // Get conversations (latest message per booking)
  async getConversations(userId) {
    const query = `
      SELECT DISTINCT ON (m.booking_id) 
             m.*, b.product_id, p.title as product_title,
             CASE 
               WHEN m.sender_id = $1 THEN r.full_name 
               ELSE s.full_name 
             END as other_party_name,
             CASE 
               WHEN m.sender_id = $1 THEN r.avatar_url 
               ELSE s.avatar_url 
             END as other_party_avatar,
             COUNT(CASE WHEN m.receiver_id = $1 AND m.read_at IS NULL THEN 1 END) as unread_count
      FROM messages m
      JOIN bookings b ON m.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users s ON m.sender_id = s.id
      JOIN users r ON m.receiver_id = r.id
      WHERE m.sender_id = $1 OR m.receiver_id = $1
      GROUP BY m.booking_id, m.id, b.product_id, p.title, 
               s.full_name, s.avatar_url, r.full_name, r.avatar_url
      ORDER BY m.booking_id, m.created_at DESC
    `;

    const result = await db.query(query, [userId]);
    return result.rows;
  }
}

module.exports = new MessageModel();