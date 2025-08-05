const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/intent', 
  authMiddleware.authenticate, 
  paymentController.createPaymentIntent
);

router.post('/confirm', 
  authMiddleware.authenticate, 
  paymentController.confirmPayment
);

router.get('/methods', 
  authMiddleware.authenticate, 
  paymentController.getPaymentMethods
);

module.exports = router;