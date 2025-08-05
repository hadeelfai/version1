const express = require('express');
const router = express.Router();
const PaymentService = require('../services/paymentService');

// Moyasar webhook handler
router.post('/', express.json(), async (req, res) => {
  const signature = req.headers['x-moyasar-signature'];
  
  try {
    const result = await PaymentService.handleWebhook(req.body, signature);
    if (result) {
      console.log('✅ Payment processed for booking:', result.booking_id);
      // Update your booking status here if needed
    }
    res.json({ received: true });
  } catch (err) {
    console.error('❌ Webhook error:', err);
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
