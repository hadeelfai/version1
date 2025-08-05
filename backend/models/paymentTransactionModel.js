const db = require('../db');

class PaymentTransactionModel {
  // Create new transaction
  static async create(transactionData) {
    const query = `
      INSERT INTO payment_transactions (
        booking_id, 
        amount, 
        currency, 
        payment_method, 
        payment_provider, 
        provider_transaction_id, 
        status
      ) 
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      transactionData.booking_id,
      transactionData.amount,
      transactionData.currency,
      transactionData.payment_method,
      transactionData.payment_provider,
      transactionData.provider_transaction_id,
      transactionData.status || 'pending'
    ];

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Find transaction by provider ID
  static async findByProviderTransactionId(transactionId) {
    const query = 'SELECT * FROM payment_transactions WHERE provider_transaction_id = $1';
    const result = await db.query(query, [transactionId]);
    return result.rows[0];
  }

  // Find transaction by booking ID
  static async findByBookingId(bookingId) {
    const query = 'SELECT * FROM payment_transactions WHERE booking_id = $1 ORDER BY created_at DESC LIMIT 1';
    const result = await db.query(query, [bookingId]);
    return result.rows[0];
  }

  // Update transaction status
  static async updateStatus(id, status) {
    const query = `
      UPDATE payment_transactions 
      SET status = $1, updated_at = NOW() 
      WHERE id = $2 
      RETURNING *
    `;
    const result = await db.query(query, [status, id]);
    return result.rows[0];
  }
}

module.exports = PaymentTransactionModel;