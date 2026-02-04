const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');

// Middleware to check admin role
const isAdmin = authorize(['admin']);

// Dashboard Stats
router.get('/dashboard', authenticate, isAdmin, (req, res) => {
  try {
    // Mock stats - replace with database queries
    const stats = {
      totalUsers: 1250,
      totalDeposits: 5000000,
      totalWithdrawals: 3500000,
      totalBets: 25000,
      systemProfit: 1500000,
      activeBets: 3200,
      todayBets: 450
    };
    
    return res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Manage Matches
router.post('/matches/create', authenticate, isAdmin, (req, res) => {
  try {
    const { league, homeTeam, awayTeam, startTime, odds } = req.body;
    
    const newMatch = {
      id: Math.random(),
      league,
      homeTeam,
      awayTeam,
      startTime,
      status: 'scheduled',
      odds,
      createdAt: new Date()
    };
    
    return res.status(201).json({
      success: true,
      data: newMatch
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create match' });
  }
});

router.put('/matches/:id', authenticate, isAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { odds, status, homeScore, awayScore } = req.body;
    
    // Update match in database
    return res.json({
      success: true,
      message: 'Match updated successfully'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update match' });
  }
});

router.delete('/matches/:id', authenticate, isAdmin, (req, res) => {
  try {
    const { id } = req.params;
    
    // Delete match from database
    return res.json({
      success: true,
      message: 'Match deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete match' });
  }
});

// Manage Users
router.get('/users', authenticate, isAdmin, (req, res) => {
  try {
    const users = [
      {
        id: 1,
        username: 'user1',
        email: 'user1@example.com',
        balance: 5000000,
        status: 'active',
        joinedAt: new Date()
      }
    ];
    
    return res.json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.put('/users/:id/lock', authenticate, isAdmin, (req, res) => {
  try {
    const { id } = req.params;
    
    // Lock user account
    return res.json({
      success: true,
      message: 'User account locked'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to lock user' });
  }
});

router.put('/users/:id/unlock', authenticate, isAdmin, (req, res) => {
  try {
    const { id } = req.params;
    
    // Unlock user account
    return res.json({
      success: true,
      message: 'User account unlocked'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to unlock user' });
  }
});

router.put('/users/:id/balance', authenticate, isAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { amount, action } = req.body; // action: 'add' or 'subtract'
    
    // Update user balance
    return res.json({
      success: true,
      message: 'User balance updated'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update balance' });
  }
});

// Manage Bets
router.get('/bets', authenticate, isAdmin, (req, res) => {
  try {
    const bets = [];
    
    return res.json({
      success: true,
      data: bets
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bets' });
  }
});

router.post('/bets/:id/cancel', authenticate, isAdmin, (req, res) => {
  try {
    const { id } = req.params;
    
    // Cancel bet and refund user
    return res.json({
      success: true,
      message: 'Bet cancelled and refunded'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel bet' });
  }
});

// Manage Withdrawals
router.get('/withdrawals/pending', authenticate, isAdmin, (req, res) => {
  try {
    const withdrawals = [];
    
    return res.json({
      success: true,
      data: withdrawals
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch withdrawals' });
  }
});

router.post('/withdrawals/:id/approve', authenticate, isAdmin, (req, res) => {
  try {
    const { id } = req.params;
    
    // Approve withdrawal
    return res.json({
      success: true,
      message: 'Withdrawal approved'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve withdrawal' });
  }
});

router.post('/withdrawals/:id/reject', authenticate, isAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    // Reject withdrawal and refund
    return res.json({
      success: true,
      message: 'Withdrawal rejected'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reject withdrawal' });
  }
});

// Transaction Logs
router.get('/logs', authenticate, isAdmin, (req, res) => {
  try {
    const logs = [];
    
    return res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

module.exports = router;
