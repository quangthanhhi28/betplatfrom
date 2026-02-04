// API Configuration
const API_URL = 'http://localhost:3000/api';
const SOCKET_URL = 'http://localhost:3000';

// State
let matches = [];
let selectedBets = [];
let currentUser = null;
let socket = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadMatches();
  setupWebSocket();
  loadWallet();
  
  // Set dark mode if previously selected
  if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
  }
});

// Authentication
function checkAuth() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/index.html';
    return;
  }
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  currentUser = user;
  document.getElementById('username').textContent = user.username || 'User';
  
  // Show admin button if user is admin
  if (user.role === 'admin') {
    const adminBtn = document.getElementById('adminBtn');
    if (adminBtn) {
      adminBtn.style.display = 'inline-block';
    }
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  window.location.href = '/index.html';
}

function goToAdmin() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.role === 'admin') {
    window.location.href = '/pages/admin.html';
  } else {
    alert('Bạn không có quyền truy cập trang admin');
  }
}

// WebSocket Setup
function setupWebSocket() {
  socket = io(SOCKET_URL);
  
  socket.on('connect', () => {
    console.log('Connected to WebSocket');
  });
  
  socket.on('odds_update', (data) => {
    updateOdds(data.matchId, data.odds);
  });
  
  socket.on('match_update', (data) => {
    updateMatchScore(data.matchId, data.score);
  });
  
  socket.on('disconnect', () => {
    console.log('Disconnected from WebSocket');
  });
}

// Load Matches
async function loadMatches() {
  try {
    const response = await fetch(`${API_URL}/matches`);
    const data = await response.json();
    
    matches = data.data;
    renderMatches(matches);
    
    // Hide skeleton
    document.getElementById('loadingSkeleton').style.display = 'none';
  } catch (error) {
    console.error('Failed to load matches:', error);
  }
}

// Render Matches
function renderMatches(matchesToRender) {
  const container = document.getElementById('matchesContainer');
  container.innerHTML = '';
  
  matchesToRender.forEach(match => {
    const card = createMatchCard(match);
    container.appendChild(card);
  });
}

function createMatchCard(match) {
  const card = document.createElement('div');
  card.className = `match-card ${match.status}`;
  
  const statusLabel = {
    'live': 'LIVE 🔴',
    'scheduled': 'Sắp đá',
    'finished': 'Kết thúc'
  };
  
  card.innerHTML = `
    <div class="match-header">
      <span class="match-league">${match.league}</span>
      <div>
        <span class="match-time">${formatTime(match.startTime)}</span>
        <span class="match-status">${statusLabel[match.status]}</span>
      </div>
    </div>
    
    <div class="match-body">
      <div class="match-teams">
        <div class="team">
          <div class="team-logo">${match.homeTeamLogo}</div>
          <div class="team-name">${match.homeTeam}</div>
        </div>
        
        ${match.status !== 'scheduled' ? `
          <div class="match-score">${match.homeScore || 0} - ${match.awayScore || 0}</div>
        ` : `
          <div class="match-score">vs</div>
        `}
        
        <div class="team" style="justify-content: flex-end;">
          <div class="team-name">${match.awayTeam}</div>
          <div class="team-logo">${match.awayTeamLogo}</div>
        </div>
      </div>
      
      ${match.status !== 'finished' ? `
        <div class="match-odds">
          <button class="odd-btn" onclick="addBet(${match.id}, '1', ${match.odds.home})">
            <span class="odd-label">1</span>
            <span class="odd-value">${match.odds.home.toFixed(2)}</span>
          </button>
          <button class="odd-btn" onclick="addBet(${match.id}, 'X', ${match.odds.draw})">
            <span class="odd-label">X</span>
            <span class="odd-value">${match.odds.draw.toFixed(2)}</span>
          </button>
          <button class="odd-btn" onclick="addBet(${match.id}, '2', ${match.odds.away})">
            <span class="odd-label">2</span>
            <span class="odd-value">${match.odds.away.toFixed(2)}</span>
          </button>
        </div>
      ` : ''}
    </div>
  `;
  
  return card;
}

// Add Bet
function addBet(matchId, type, odds) {
  const match = matches.find(m => m.id === matchId);
  if (!match) return;
  
  // Check if match already has a bet
  const existingBet = selectedBets.find(b => b.matchId === matchId);
  if (existingBet) {
    selectedBets = selectedBets.filter(b => b.matchId !== matchId);
  }
  
  selectedBets.push({
    matchId,
    match,
    type,
    odds
  });
  
  renderBetSlip();
  openBetSlip();
}

// Render Bet Slip
function renderBetSlip() {
  const container = document.getElementById('betSlipItems');
  container.innerHTML = '';
  
  selectedBets.forEach((bet, index) => {
    const item = document.createElement('div');
    item.className = 'bet-item';
    item.innerHTML = `
      <div class="bet-item-header">
        <span class="bet-item-match">${bet.match.homeTeam} vs ${bet.match.awayTeam}</span>
        <button class="bet-item-remove" onclick="removeBet(${index})">×</button>
      </div>
      <div class="bet-item-details">${bet.match.league}</div>
      <div class="bet-item-odds">
        ${bet.type === '1' ? bet.match.homeTeam : bet.type === '2' ? bet.match.awayTeam : 'Hòa'}
        @ ${bet.odds.toFixed(2)}
      </div>
    `;
    container.appendChild(item);
  });
  
  calculateOdds();
}

function removeBet(index) {
  selectedBets.splice(index, 1);
  renderBetSlip();
}

// Calculate Odds
function calculateOdds() {
  let totalOdds = 1;
  
  selectedBets.forEach(bet => {
    totalOdds *= bet.odds;
  });
  
  document.getElementById('totalOdds').textContent = totalOdds.toFixed(2);
  calculateWin();
}

function calculateWin() {
  const amount = parseFloat(document.getElementById('betAmount').value) || 0;
  const totalOdds = parseFloat(document.getElementById('totalOdds').textContent);
  const possibleWin = amount * totalOdds;
  
  document.getElementById('possibleWin').textContent = formatCurrency(possibleWin);
}

// Bet Slip Controls
function openBetSlip() {
  document.getElementById('betSlip').classList.add('active');
}

function toggleBetSlip() {
  document.getElementById('betSlip').classList.toggle('active');
}

// Place Bet
async function placeBet() {
  if (selectedBets.length === 0) {
    alert('Vui lòng chọn kèo');
    return;
  }
  
  const amount = parseFloat(document.getElementById('betAmount').value);
  if (!amount || amount <= 0) {
    alert('Vui lòng nhập số tiền');
    return;
  }
  
  try {
    const token = localStorage.getItem('token');
    
    // Place single bet for first selection
    const bet = selectedBets[0];
    const response = await fetch(`${API_URL}/bets/place`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        matchId: bet.matchId,
        odds: bet.odds,
        amount,
        betType: selectedBets.length > 1 ? 'combo' : 'single'
      })
    });
    
    if (response.ok) {
      alert('Đặt cược thành công!');
      selectedBets = [];
      renderBetSlip();
      document.getElementById('betAmount').value = '';
      toggleBetSlip();
    } else {
      alert('Đặt cược thất bại');
    }
  } catch (error) {
    console.error('Bet error:', error);
    alert('Lỗi: ' + error.message);
  }
}

// Load Wallet
async function loadWallet() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/wallet`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    
    document.getElementById('balance').textContent = formatCurrency(data.data.balance);
    document.getElementById('locked').textContent = formatCurrency(data.data.lockedBalance);
  } catch (error) {
    console.error('Failed to load wallet:', error);
  }
}

// Deposit/Withdraw Modals
function openDepositModal() {
  document.getElementById('depositModal').style.display = 'block';
}

function closeDepositModal() {
  document.getElementById('depositModal').style.display = 'none';
}

function openWithdrawModal() {
  document.getElementById('withdrawModal').style.display = 'block';
}

function closeWithdrawModal() {
  document.getElementById('withdrawModal').style.display = 'none';
}

async function handleDeposit(event) {
  event.preventDefault();
  const form = event.target;
  const amount = parseFloat(form.querySelector('input[type="number"]').value);
  const method = form.querySelector('select').value;
  
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/wallet/deposit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ amount, method })
    });
    
    if (response.ok) {
      alert('Nạp tiền thành công!');
      closeDepositModal();
      loadWallet();
    }
  } catch (error) {
    alert('Nạp tiền thất bại: ' + error.message);
  }
}

async function handleWithdraw(event) {
  event.preventDefault();
  const form = event.target;
  const amount = parseFloat(form.querySelector('input[type="number"]').value);
  const bankName = form.querySelector('input[type="text"]').value;
  const bankAccount = form.querySelectorAll('input[type="text"]')[1].value;
  
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/wallet/withdraw`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ amount, bankName, bankAccount })
    });
    
    if (response.ok) {
      alert('Yêu cầu rút tiền đã gửi!');
      closeWithdrawModal();
      loadWallet();
    }
  } catch (error) {
    alert('Rút tiền thất bại: ' + error.message);
  }
}

// Filter Functions
function filterMatches() {
  loadMatches();
}

function filterByLeague(league) {
  document.querySelectorAll('.league-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
  
  if (league === 'all') {
    renderMatches(matches);
  } else {
    const filtered = matches.filter(m => m.league === league);
    renderMatches(filtered);
  }
}

// Dark Mode
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
}

// Update Odds (WebSocket handler)
function updateOdds(matchId, odds) {
  const match = matches.find(m => m.id === matchId);
  if (match) {
    match.odds = odds;
    renderMatches(matches);
  }
}

function updateMatchScore(matchId, score) {
  const match = matches.find(m => m.id === matchId);
  if (match) {
    match.homeScore = score.home;
    match.awayScore = score.away;
    renderMatches(matches);
  }
}

// Helper Functions
function formatTime(date) {
  const now = new Date();
  const matchDate = new Date(date);
  const diffMs = matchDate - now;
  
  if (diffMs < 0) return 'Kết thúc';
  if (diffMs < 60000) return 'Sắp đá';
  if (diffMs < 3600000) return Math.floor(diffMs / 60000) + 'p';
  
  return matchDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}

// Close modals
window.onclick = function(event) {
  const depositModal = document.getElementById('depositModal');
  const withdrawModal = document.getElementById('withdrawModal');
  
  if (event.target === depositModal) depositModal.style.display = 'none';
  if (event.target === withdrawModal) withdrawModal.style.display = 'none';
};

function changeView(view) {
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
  // View logic here
}
