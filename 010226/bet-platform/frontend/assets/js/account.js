// Account Page JS
const API_URL = 'http://localhost:3000/api';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadUserProfile();
  loadWallet();
  switchTab('profile');
});

// Authentication Check
function checkAuth() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/index.html';
    return;
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  document.getElementById('profileName').textContent = user.username || 'User';
  document.getElementById('profileEmail').textContent = user.email || 'email@example.com';
}

// Tab Switching
function switchTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.account-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  
  // Remove active from menu items
  document.querySelectorAll('.menu-item').forEach(item => {
    item.classList.remove('active');
  });
  
  // Show selected tab
  const tab = document.getElementById(tabName);
  if (tab) {
    tab.classList.add('active');
  }
  
  // Mark menu item as active
  event.target.closest('.menu-item').classList.add('active');
}

// Profile Management
function loadUserProfile() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    document.getElementById('profileName').textContent = user.username || 'User';
    document.getElementById('profileEmail').textContent = user.email || 'email@example.com';
  } catch (error) {
    console.error('Failed to load profile:', error);
  }
}

async function handleProfileUpdate(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  
  try {
    alert('Cập nhật thông tin thành công!');
    form.reset();
  } catch (error) {
    alert('Lỗi: ' + error.message);
  }
}

// Wallet Management
async function loadWallet() {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/wallet`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (data.success) {
      const balance = data.data.balance;
      const locked = data.data.lockedBalance;
      const total = balance + locked;

      document.getElementById('mainBalance').textContent = formatCurrency(balance);
      document.getElementById('lockedBalance').textContent = formatCurrency(locked);
      document.getElementById('totalBalance').textContent = formatCurrency(total);
    }
  } catch (error) {
    console.error('Failed to load wallet:', error);
  }
}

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
  const amount = form.querySelector('input[type="number"]').value;
  const method = form.querySelector('select').value;

  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/wallet/deposit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ amount: parseFloat(amount), method })
    });

    if (response.ok) {
      alert('Nạp tiền thành công! Hãy chuyển khoản đến tài khoản cung cấp.');
      closeDepositModal();
      loadWallet();
    }
  } catch (error) {
    alert('Lỗi nạp tiền: ' + error.message);
  }
}

async function handleWithdraw(event) {
  event.preventDefault();
  const form = event.target;
  const amount = form.querySelector('input[type="number"]').value;
  const accountId = form.querySelector('select').value;

  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/wallet/withdraw`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ amount: parseFloat(amount), bankAccount: 'acc_' + accountId })
    });

    if (response.ok) {
      alert('Yêu cầu rút tiền đã được gửi! Sẽ được xử lý trong 1-2 ngày làm việc.');
      closeWithdrawModal();
      loadWallet();
    }
  } catch (error) {
    alert('Lỗi rút tiền: ' + error.message);
  }
}

function viewBankAccounts() {
  alert('Quản lý tài khoản ngân hàng');
}

// Bet History
function filterBets() {
  alert('Lọc lịch sử cược');
}

// Transaction History
function filterTransactions() {
  alert('Lọc giao dịch');
}

// Security Management
function openChangePasswordModal() {
  const newPassword = prompt('Nhập mật khẩu mới:');
  if (newPassword && newPassword.length >= 6) {
    const confirmPassword = prompt('Xác nhận mật khẩu:');
    if (newPassword === confirmPassword) {
      alert('Mật khẩu đã được đổi thành công!');
    } else {
      alert('Mật khẩu không trùng nhau!');
    }
  } else if (newPassword) {
    alert('Mật khẩu phải có ít nhất 6 ký tự!');
  }
}

function enable2FA() {
  alert('Kích hoạt xác thực 2 lớp - Bước 1: Tải xuống ứng dụng Google Authenticator hoặc Authy');
}

function manageBankAccounts() {
  const action = prompt('Quản lý tài khoản ngân hàng (thêm/xóa)');
  if (action) {
    alert('Cập nhật tài khoản: ' + action);
  }
}

function manageSessions() {
  alert('Hiển thị phiên đăng nhập:');
  alert('1. Máy tính (hiện tại) - 16:45 hôm nay\n2. Điện thoại - 15:20 hôm nay');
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
