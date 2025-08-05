const PaymentService = require('../services/paymentService');
const Booking = require('../models/bookingModel');

class PaymentController {
  // Create payment intent
  async createPaymentIntent(req, res) {
    try {
      const { booking_id, payment_method } = req.body;
      
      const booking = await Booking.findById(booking_id);
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found' });
      }

      if (booking.renter_id !== req.userId) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      if (booking.payment_status === 'paid') {
        return res.status(400).json({ message: 'Booking already paid' });
      }

      const paymentIntent = await PaymentService.createPaymentIntent({
        amount: booking.total_amount,
        currency: 'SAR',
        booking_id,
        payment_method
      });

      // Update booking with payment intent ID
      await Booking.update(booking_id, {
        payment_intent_id: paymentIntent.id
      });

      res.json({
        client_secret: paymentIntent.client_secret,
        payment_intent_id: paymentIntent.id
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Confirm payment
  async confirmPayment(req, res) {
    try {
      const { payment_intent_id } = req.body;
      
      const result = await PaymentService.confirmPayment(payment_intent_id);
      
      if (result.status === 'succeeded') {
        const booking = await Booking.findByPaymentIntent(payment_intent_id);
        await Booking.updatePaymentStatus(booking.id, 'paid');
      }

      res.json({ result });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Get payment methods
  async getPaymentMethods(req, res) {
    try {
      const methods = [
        { id: 'mada', name: 'Mada Card', icon: 'mada.png' },
        { id: 'visa', name: 'Visa', icon: 'visa.png' },
        { id: 'mastercard', name: 'Mastercard', icon: 'mastercard.png' },
        { id: 'stcpay', name: 'STC Pay', icon: 'stcpay.png' },
        { id: 'applepay', name: 'Apple Pay', icon: 'applepay.png' }
      ];

      res.json({ payment_methods: methods });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

module.exports = new PaymentController();