const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { registerRules, loginRules, validate } = require('../middleware/validation');
const { hashPassword, comparePassword, generateToken, generateRefreshToken, verifyToken } = require('../utils/security');

// Mock user database (replace with actual DB)
const users = {};

// Register endpoint
router.post('/register', registerRules(), validate, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Check if user exists
    if (users[email]) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create user
    const user = {
      id: Object.keys(users).length + 1,
      username,
      email,
      password: hashedPassword,
      role: 'user',
      balance: 0,
      createdAt: new Date()
    };
    
    users[email] = user;
    
    return res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login endpoint
router.post('/login', loginRules(), validate, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = users[email];
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Compare password
    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate tokens
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role
    });
    
    const refreshToken = generateRefreshToken({
      id: user.id,
      email: user.email
    });
    
    return res.json({
      token,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        balance: user.balance
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Refresh token endpoint
router.post('/refresh', (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    const decoded = verifyToken(refreshToken, process.env.JWT_REFRESH_SECRET);
    if (!decoded) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }
    
    const user = users[decoded.email];
    const newToken = generateToken({
      id: user.id,
      email: user.email,
      role: user.role
    });
    
    return res.json({ token: newToken });
  } catch (error) {
    res.status(500).json({ error: 'Token refresh failed' });
  }
});

// Get current user
router.get('/me', authenticate, (req, res) => {
  try {
    const user = Object.values(users).find(u => u.id === req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    return res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      balance: user.balance
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;
