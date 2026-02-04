const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { createBet, getBetsByUser, getBetById, updateBetStatus } = require('../models/bets');

// Place bet
router.post('/place', authenticate, (req, res) => {
  try {
    const { matchId, odds, amount, betType } = req.body;
    
    // Validate input
    if (!matchId || !odds || !amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }
    
    // Create bet
    const bet = createBet(req.user.id, matchId, odds, amount, betType || 'single');
    
    return res.status(201).json({
      success: true,
      data: bet
    });
  } catch (error) {
    console.error('Place bet error:', error);
    res.status(500).json({ error: 'Failed to place bet' });
  }
});

// Get user bets
router.get('/', authenticate, (req, res) => {
  try {
    const { status } = req.query;
    
    let userBets = getBetsByUser(req.user.id);
    
    if (status) {
      userBets = userBets.filter(b => b.status === status);
    }
    
    return res.json({
      success: true,
      data: userBets
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bets' });
  }
});

// Get single bet
router.get('/:id', authenticate, (req, res) => {
  try {
    const bet = getBetById(parseInt(req.params.id));
    
    if (!bet) {
      return res.status(404).json({ error: 'Bet not found' });
    }
    
    if (bet.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    return res.json({
      success: true,
      data: bet
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bet' });
  }
});

module.exports = router;
