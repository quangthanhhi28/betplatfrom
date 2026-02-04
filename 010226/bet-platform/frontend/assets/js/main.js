// Modal Functions
function openLoginModal() {
  document.getElementById('loginModal').style.display = 'block';
  document.getElementById('registerModal').style.display = 'none';
}

function closeLoginModal() {
  document.getElementById('loginModal').style.display = 'none';
}

function openRegisterModal() {
  document.getElementById('registerModal').style.display = 'block';
  document.getElementById('loginModal').style.display = 'none';
}

function closeRegisterModal() {
  document.getElementById('registerModal').style.display = 'none';
}

function switchToRegister() {
  closeLoginModal();
  openRegisterModal();
  event.preventDefault();
}

function switchToLogin() {
  closeRegisterModal();
  openLoginModal();
  event.preventDefault();
}

// Close modal when clicking outside
window.onclick = function(event) {
  const loginModal = document.getElementById('loginModal');
  const registerModal = document.getElementById('registerModal');
  
  if (event.target === loginModal) {
    loginModal.style.display = 'none';
  }
  if (event.target === registerModal) {
    registerModal.style.display = 'none';
  }
};

// Auth Functions
async function handleLogin(event) {
  event.preventDefault();
  
  const form = event.target;
  const email = form.querySelector('input[type="email"]').value;
  const password = form.querySelector('input[type="password"]').value;
  
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Redirect to home page
      window.location.href = '/pages/home.html';
    } else {
      alert('Login failed: ' + (data.error || 'Unknown error'));
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('Login error: ' + error.message);
  }
}

async function handleRegister(event) {
  event.preventDefault();
  
  const form = event.target;
  const username = form.querySelector('input[type="text"]').value;
  const email = form.querySelectorAll('input[type="email"]')[0].value;
  const password = form.querySelectorAll('input[type="password"]')[0].value;
  const confirmPassword = form.querySelectorAll('input[type="password"]')[1].value;
  
  if (password !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }
  
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, email, password })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      alert('Registration successful! Redirecting to login...');
      closeRegisterModal();
      openLoginModal();
    } else {
      alert('Registration failed: ' + (data.error || 'Unknown error'));
    }
  } catch (error) {
    console.error('Register error:', error);
    alert('Register error: ' + error.message);
  }
}

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href !== '#' && !href.includes('switch')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// League logo carousel - auto-scroll
const carousel = document.querySelector('.leagues-carousel');
if (carousel) {
  const scrollWidth = carousel.scrollWidth;
  const clientWidth = carousel.clientWidth;
  
  if (scrollWidth > clientWidth) {
    let scrollPos = 0;
    const scrollSpeed = 1;
    
    // Auto-scroll on desktop (if needed)
    // setInterval(() => {
    //   scrollPos += scrollSpeed;
    //   if (scrollPos > scrollWidth - clientWidth) {
    //     scrollPos = 0;
    //   }
    //   carousel.scrollLeft = scrollPos;
    // }, 50);
  }
}

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  if (token) {
    // User is logged in, optionally redirect or show different UI
    console.log('User is logged in');
  }
});
