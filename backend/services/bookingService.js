const Booking = require('../models/bookingModel');
const Product = require('../models/productModel');
const NotificationService = require('./notificationService');

class BookingService {
  // Calculate booking price
  calculateBookingPrice(product, startDate, endDate, options = {}) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    let basePrice = product.price_per_day * totalDays;
    let securityDeposit = product.security_deposit || 0;
    let insuranceFee = 0;

    if (product.insurance_included && options.includeInsurance !== false) {
      insuranceFee = (product.insurance_fee || 0) * totalDays;
    }

    // Apply discounts for longer rentals
    let discount = 0;
    if (totalDays >= 7) {
      discount = basePrice * 0.05; // 5% discount for weekly rentals
    } else if (totalDays >= 30) {
      discount = basePrice * 0.1; // 10% discount for monthly rentals
    }

    const subtotal = basePrice - discount;
    const total = subtotal + securityDeposit + insuranceFee;

    return {
      total_days: totalDays,
      price_per_day: product.price_per_day,
      base_price: basePrice,
      discount,
      subtotal,
      security_deposit: securityDeposit,
      insurance_fee: insuranceFee,
      total_amount: total
    };
  }

  // Validate booking dates
  validateBookingDates(startDate, endDate, product) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    // Check if dates are in the future
    if (start < now) {
      throw new Error('Start date cannot be in the past');
    }

    // Check if end date is after start date
    if (end <= start) {
      throw new Error('End date must be after start date');
    }

    // Check minimum and maximum rental periods
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    if (totalDays < product.min_rental_days) {
      throw new Error(`Minimum rental period is ${product.min_rental_days} days`);
    }

    if (totalDays > product.max_rental_days) {
      throw new Error(`Maximum rental period is ${product.max_rental_days} days`);
    }

    return true;
  }

  // Check for booking conflicts
  async checkBookingConflicts(productId, startDate, endDate, excludeBookingId = null) {
    const query = `
      SELECT COUNT(*) as conflicts
      FROM bookings
      WHERE product_id = $1
      AND status IN ('approved', 'confirmed')
      AND (
        (start_date <= $2 AND end_date > $2) OR
        (start_date < $3 AND end_date >= $3) OR
        (start_date >= $2 AND end_date <= $3)
      )
      ${excludeBookingId ? 'AND id != $4' : ''}
    `;

    const params = [productId, startDate, endDate];
    if (excludeBookingId) {
      params.push(excludeBookingId);
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].conflicts) > 0;
  }

  // Auto-approve bookings for trusted users
  async shouldAutoApprove(booking, renter, owner) {
    // Auto-approve if renter has high trust score and verified
    if (renter.trust_score >= 4.5 && renter.nafath_verified) {
      return true;
    }

    // Auto-approve if it's a repeat customer
    const previousBookingsQuery = `
      SELECT COUNT(*) as previous_bookings
      FROM bookings
      WHERE renter_id = $1 AND owner_id = $2 AND status = 'completed'
    `;

    const result = await db.query(previousBookingsQuery, [booking.renter_id, booking.owner_id]);
    const previousBookings = parseInt(result.rows[0].previous_bookings);

    return previousBookings >= 2; // Auto-approve for repeat customers
  }

  // Handle booking expiration
  async processExpiredBookings() {
    const expirationTime = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours

    const expiredBookingsQuery = `
      UPDATE bookings
      SET status = 'expired'
      WHERE status = 'pending' 
      AND created_at < $1
      RETURNING *
    `;

    const result = await db.query(expiredBookingsQuery, [expirationTime]);
    
    // Send notifications for expired bookings
    for (const booking of result.rows) {
      await NotificationService.sendNotification(booking.renter_id, {
        title: 'Booking Expired',
        message: 'Your booking request has expired due to no response from the owner',
        type: 'booking_expired',
        action_url: `/products/${booking.product_id}`
      });
    }

    return result.rows.length;
  }

  // Generate booking confirmation
  async generateBookingConfirmation(bookingId) {
    const booking = await Booking.findByIdWithDetails(bookingId);
    
    if (!booking) {
      throw new Error('Booking not found');
    }

    return {
      booking_number: `RALA-${booking.id.toString().padStart(6, '0')}`,
      qr_code: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${process.env.FRONTEND_URL}/bookings/${booking.id}`,
      confirmation_details: {
        product: booking.product_title,
        dates: `${booking.start_date} to ${booking.end_date}`,
        total_amount: booking.total_amount,
        renter: booking.renter_name,
        owner: booking.owner_name,
        location: booking.location_address
      }
    };
  }
}

module.exports = new BookingService();