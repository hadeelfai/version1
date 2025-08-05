const { body } = require('express-validator');
const User = require('../models/userModel');

module.exports = {
  validateEmail: body('email')
    .isEmail()
    .normalizeEmail()
    .custom(async (email) => {
      const user = await User.findByEmail(email);
      if (user) throw new Error('Email already in use');
      return true;
    }),

  validatePassword: body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .withMessage('Password must contain uppercase, lowercase, number and special character'),

  validateSaudiPhone: body('phone')
    .isMobilePhone('ar-SA')
    .withMessage('Invalid Saudi phone number'),

  validateProductPrice: body('price_per_day')
    .isFloat({ min: 1, max: 10000 })
    .withMessage('Price must be between 1 and 10,000 SAR'),

  validateBookingDates: [
    body('start_date').isISO8601().toDate(),
    body('end_date').isISO8601().toDate(),
    body().custom(({ start_date, end_date }, { req }) => {
      if (new Date(end_date) <= new Date(start_date)) {
        throw new Error('End date must be after start date');
      }
      return true;
    })
  ]
};