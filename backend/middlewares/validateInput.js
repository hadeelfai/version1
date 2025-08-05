const { body, validationResult } = require('express-validator');

const validate = {
  register: [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('full_name').notEmpty().trim(),
    body('phone').isMobilePhone()
  ],
  
  product: [
    body('title').isLength({ min: 5, max: 100 }),
    body('description').isLength({ min: 20, max: 1000 }),
    body('price_per_day').isFloat({ min: 1 }),
    body('location_address').notEmpty()
  ],

  booking: [
    body('start_date').isISO8601(),
    body('end_date').isISO8601(),
    body('product_id').isInt()
  ],

  handleValidation: (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
};

module.exports = validate;