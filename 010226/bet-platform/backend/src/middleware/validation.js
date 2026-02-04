const { body, validationResult } = require('express-validator');

// Register validation rules
const registerRules = () => {
  return [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('username').isLength({ min: 3 })
  ];
};

// Login validation rules
const loginRules = () => {
  return [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ];
};

// Withdraw validation rules
const withdrawRules = () => {
  return [
    body('amount').isFloat({ min: 0.01 }),
    body('bankAccount').notEmpty(),
    body('bankName').notEmpty()
  ];
};

// Validate request
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = {
  registerRules,
  loginRules,
  withdrawRules,
  validate
};
