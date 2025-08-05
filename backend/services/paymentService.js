class PaymentService {
  // Mock payment creation
  async createPaymentIntent({ amount, booking_id }) {
    return {
      payment_id: `mock_${Date.now()}`,
      status: 'paid', // Automatically mark as successful
      redirect_url: `${process.env.FRONTEND_URL}/bookings/${booking_id}/success`
    };
  }

  // Mock payment verification
  async verifyPayment() {
    return { status: 'paid' };
  }

  // Mock webhook handler
  async handleWebhook() {
    return { status: 'success' };
  }

  // Available payment methods
  async getPaymentMethods() {
    return [
      { id: 'mock', name: 'Mock Payment', icon: 'mock.png' }
    ];
  }
}

module.exports = new PaymentService();