// Admin Dashboard JS
const API_URL = 'http://localhost:3000/api';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkAdminAuth();
  loadDashboardStats();
});

// Check Admin Authentication
function checkAdminAuth() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token || user.role !== 'admin') {
    window.location.href = '/index.html';
    return;
  }
}

// Load Dashboard Stats
async function loadDashboardStats() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/admin/dashboard`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (data.success) {
      document.getElementById('totalUsers').textContent = data.data.totalUsers.toLocaleString();
      document.getElementById('totalDeposits').textContent = formatCurrency(data.data.totalDeposits);
      document.getElementById('totalWithdrawals').textContent = formatCurrency(data.data.totalWithdrawals);
      document.getElementById('totalBets').textContent = data.data.totalBets.toLocaleString();
      document.getElementById('systemProfit').textContent = formatCurrency(data.data.systemProfit);
      document.getElementById('activeBets').textContent = data.data.activeBets.toLocaleString();
    }
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
}

// Tab Switching
function switchTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  
  // Remove active class from nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });
  
  // Show selected tab
  const tab = document.getElementById(tabName);
  if (tab) {
    tab.classList.add('active');
  }
  
  // Add active class to clicked link
  event.target.classList.add('active');
}

// Match Management
function openMatchModal() {
  document.getElementById('matchModal').style.display = 'block';
}

function closeMatchModal() {
  document.getElementById('matchModal').style.display = 'none';
}

async function handleMatchSubmit(event) {
  event.preventDefault();
  
  const form = event.target;
  const formData = new FormData(form);
  
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/admin/matches/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(Object.fromEntries(formData))
    });
    
    if (response.ok) {
      alert('Trận đấu được tạo thành công!');
      closeMatchModal();
      loadMatches();
    }
  } catch (error) {
    alert('Lỗi: ' + error.message);
  }
}

function editMatch(matchId) {
  alert('Chỉnh sửa trận: ' + matchId);
  openMatchModal();
}

function deleteMatch(matchId) {
  if (confirm('Bạn chắc chắn muốn xóa trận này?')) {
    alert('Đã xóa trận: ' + matchId);
  }
}

function filterMatches() {
  alert('Lọc trận đấu');
}

function loadMatches() {
  // Load matches from API
}

// User Management
function filterUsers() {
  alert('Lọc người dùng');
}

function editUser(userId) {
  alert('Chi tiết user: ' + userId);
}

function toggleUserLock(userId) {
  alert('Khoá/Mở khoá user: ' + userId);
}

// Bet Management
function filterBets() {
  alert('Lọc cược');
}

function cancelBet(betId) {
  if (confirm('Bạn chắc chắn muốn huỷ cược này?')) {
    alert('Đã huỷ cược: ' + betId);
  }
}

// Withdrawal Management
function filterWithdrawals() {
  alert('Lọc rút tiền');
}

function approveWithdraw(withdrawId) {
  if (confirm('Duyệt rút tiền này?')) {
    alert('Đã duyệt rút tiền: ' + withdrawId);
  }
}

function rejectWithdraw(withdrawId) {
  const reason = prompt('Lý do từ chối:');
  if (reason) {
    alert('Đã từ chối rút tiền: ' + withdrawId);
  }
}

// Logs
function filterLogs() {
  alert('Lọc logs');
}

// Logout
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
  window.location.href = '/index.html';
}

// Helper Functions
function formatCurrency(amount) {
  if (amount >= 1000000) {
    return (amount / 1000000).toFixed(1) + 'M ₫';
  }
  if (amount >= 1000) {
    return (amount / 1000).toFixed(0) + 'K ₫';
  }
  return amount + ' ₫';
}

// Close modal when clicking outside
window.onclick = function(event) {
  const modal = document.getElementById('matchModal');
  if (event.target === modal) {
    modal.style.display = 'none';
  }
};
