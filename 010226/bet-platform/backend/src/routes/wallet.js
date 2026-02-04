const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getWallet, addTransaction, lockBalance, unlockBalance } = require('../models/wallet');

// Get wallet info
router.get('/', authenticate, (req, res) => {
  try {
    const wallet = getWallet(req.user.id);
    
    return res.json({
      success: true,
      data: {
        balance: wallet.balance,
        lockedBalance: wallet.lockedBalance,
        totalBalance: wallet.balance + wallet.lockedBalance
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
});

// Get transactions
router.get('/transactions/list', authenticate, (req, res) => {
  try {
    const wallet = getWallet(req.user.id);
    const { type, limit = 10 } = req.query;
    
    let transactions = wallet.transactions;
    
    if (type) {
      transactions = transactions.filter(t => t.type === type);
    }
    
    // Sort by newest first
    transactions = transactions.sort((a, b) => b.timestamp - a.timestamp);
    
    return res.json({
      success: true,
      data: transactions.slice(0, parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Deposit (mock)
router.post('/deposit', authenticate, (req, res) => {
  try {
    const { amount, method } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }
    
    // Mock deposit - normally you'd process with payment gateway
    const transaction = addTransaction(
      req.user.id,
      'deposit',
      amount,
      `Deposit via ${method || 'bank'}`
    );
    
    return res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    res.status(500).json({ error: 'Deposit failed' });
  }
});

// Withdraw (mock)
router.post('/withdraw', authenticate, (req, res) => {
  try {
    const { amount, bankAccount, bankName } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }
    
    const wallet = getWallet(req.user.id);
    
    if (wallet.balance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }
    
    // Mock withdrawal - normally you'd process with payment gateway
    const transaction = addTransaction(
      req.user.id,
      'withdraw',
      amount,
      `Withdraw to ${bankName} account ${bankAccount}`
    );
    
    return res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (error) {
    res.status(500).json({ error: 'Withdrawal failed' });
  }
});

module.exports = router;
