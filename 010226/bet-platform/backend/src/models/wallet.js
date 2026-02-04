// Mock wallet database
const wallets = {};

const createWallet = (userId) => {
  wallets[userId] = {
    userId,
    balance: 0,
    lockedBalance: 0,
    transactions: [],
    createdAt: new Date()
  };
  
  return wallets[userId];
};

const getWallet = (userId) => {
  if (!wallets[userId]) {
    return createWallet(userId);
  }
  return wallets[userId];
};

const addTransaction = (userId, type, amount, description) => {
  const wallet = getWallet(userId);
  
  const transaction = {
    id: `TXN_${userId}_${Date.now()}`,
    type, // deposit, withdraw, bet_place, bet_win
    amount,
    description,
    timestamp: new Date()
  };
  
  wallet.transactions.push(transaction);
  
  // Update balance
  if (type === 'deposit' || type === 'bet_win') {
    wallet.balance += amount;
  } else if (type === 'withdraw' || type === 'bet_place') {
    wallet.balance -= amount;
  }
  
  return transaction;
};

const lockBalance = (userId, amount) => {
  const wallet = getWallet(userId);
  
  if (wallet.balance < amount) {
    throw new Error('Insufficient balance');
  }
  
  wallet.balance -= amount;
  wallet.lockedBalance += amount;
  
  return wallet;
};

const unlockBalance = (userId, amount, shouldAdd = false) => {
  const wallet = getWallet(userId);
  
  wallet.lockedBalance -= amount;
  
  if (shouldAdd) {
    wallet.balance += amount;
  }
  
  return wallet;
};

module.exports = {
  createWallet,
  getWallet,
  addTransaction,
  lockBalance,
  unlockBalance,
  wallets
};
