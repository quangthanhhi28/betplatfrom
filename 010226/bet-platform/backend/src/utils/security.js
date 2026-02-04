const bcrypt = require('bcryptjs');
const jwt = require('jwt-simple');
const { v4: uuidv4 } = require('uuid');

// Hash password
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

// Compare password
const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

// Generate JWT Token
const generateToken = (payload) => {
  return jwt.encode(payload, process.env.JWT_SECRET);
};

// Generate Refresh Token
const generateRefreshToken = (payload) => {
  return jwt.encode(payload, process.env.JWT_REFRESH_SECRET);
};

// Verify JWT Token
const verifyToken = (token) => {
  try {
    return jwt.decode(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Generate unique transaction ID
const generateTransactionId = () => {
  return `TXN_${uuidv4()}_${Date.now()}`;
};

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  generateRefreshToken,
  verifyToken,
  generateTransactionId
};
