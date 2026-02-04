// Mock bets database
const bets = {};
let betIdCounter = 1;

// Bet statuses: active, won, lost, cancelled
const createBet = (userId, matchId, odds, amount, betType) => {
  const bet = {
    id: betIdCounter++,
    userId,
    matchId,
    odds,
    amount,
    betType, // single, combo
    possibleWin: amount * odds,
    status: 'active',
    createdAt: new Date()
  };
  
  bets[bet.id] = bet;
  return bet;
};

const getBetsByUser = (userId) => {
  return Object.values(bets).filter(b => b.userId === userId);
};

const getBetById = (betId) => {
  return bets[betId];
};

const updateBetStatus = (betId, status) => {
  if (bets[betId]) {
    bets[betId].status = status;
    bets[betId].updatedAt = new Date();
  }
};

module.exports = {
  createBet,
  getBetsByUser,
  getBetById,
  updateBetStatus,
  bets
};
