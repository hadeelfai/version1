const Booking = require('../models/bookingModel');
const Product = require('../models/productModel');
const PaymentService = require('../services/paymentService');
const NotificationService = require('../services/notificationService');

class BookingController {
  // Create new booking (with mock payment)
  async createBooking(req, res) {
    try {
      // ... (keep all existing validation code until booking creation)

      // Create booking
      const booking = await Booking.create({
        product_id,
        renter_id: req.userId,
        owner_id: product.owner_id,
        start_date,
        end_date,
        total_days: totalDays,
        price_per_day: product.price_per_day,
        security_deposit: product.security_deposit,
        insurance_fee: product.insurance_included ? product.insurance_fee : 0,
        total_amount: totalAmount,
        notes,
        payment_status: 'paid', // Auto-mark as paid in demo mode
        status: 'approved' // Auto-approve in demo mode
      });

      // Create mock payment record
      await PaymentService.createPaymentIntent({
        amount: totalAmount,
        booking_id: booking.id
      });

      // Notify owner
      await NotificationService.sendNotification(product.owner_id, {
        title: 'New Booking (Demo Mode)',
        message: `You have a new booking for ${product.title} - DEMO PAYMENT`,
        type: 'booking_request',
        action_url: `/bookings/${booking.id}`
      });

      res.status(201).json({
        message: 'Booking created successfully (DEMO MODE - No real payment processed)',
        booking
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Update booking status (modified for demo)
  async updateBookingStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const booking = await Booking.findById(id);
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      // Skip payment verification in demo mode
      if (status === 'approved') {
        const updatedBooking = await Booking.update(id, {
          status: 'approved',
          payment_status: 'paid' // Auto-mark as paid
        });

        await NotificationService.sendNotification(booking.renter_id, {
          title: 'Booking Approved (Demo)',
          message: 'Your booking was approved - DEMO PAYMENT',
          type: 'booking_status',
          action_url: `/bookings/${id}`
        });

        return res.json({
          message: 'Booking approved (DEMO MODE - Payment skipped)',
          booking: updatedBooking
        });
      }

      // ... (keep rest of the status update logic)
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // ... (keep all other methods unchanged)
}

module.exports = new BookingController();