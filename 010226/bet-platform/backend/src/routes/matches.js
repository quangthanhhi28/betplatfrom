const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const matches = require('../models/matches');

// Get all matches
router.get('/', (req, res) => {
  try {
    const { status, league } = req.query;
    
    let filtered = matches;
    
    if (status) {
      filtered = filtered.filter(m => m.status === status);
    }
    
    if (league) {
      filtered = filtered.filter(m => m.league === league);
    }
    
    return res.json({
      success: true,
      data: filtered
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

// Get single match
router.get('/:id', (req, res) => {
  try {
    const match = matches.find(m => m.id === parseInt(req.params.id));
    
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    return res.json({
      success: true,
      data: match
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch match' });
  }
});

// Get live matches
router.get('/live/list', (req, res) => {
  try {
    const liveMatches = matches.filter(m => m.status === 'live');
    
    return res.json({
      success: true,
      data: liveMatches
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch live matches' });
  }
});

module.exports = router;
