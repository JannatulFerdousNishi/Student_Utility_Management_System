document.addEventListener('DOMContentLoaded', function () {
  // Dynamic navbar rendering
  function renderNavbar() {
    const user = JSON.parse(localStorage.getItem('user'));
    let navbarHTML = '';
    if (user && user.group === 'admin') {
      navbarHTML = `
      <div class="logo">
        <img src="../picture/iub_logo.png" alt="IUB Logo" />
        <span>Independent University, Bangladesh</span>
      </div>
      <nav>
        <a href="adminDashboard.html">Dashboard</a>
        <a href="shuttleservice.html">Shuttle Service</a>
        <a href="gymBookingAdmin.html">Gym Bookings</a>
        <a href="login.html">Logout</a>
      </nav>`;
    } else if (user && user.email) {
      navbarHTML = `
      <div class="logo">
        <img src="../picture/iub_logo.png" alt="IUB Logo" />
        <span>Independent University, Bangladesh</span>
      </div>
      <nav>
        <a href="home.html">Home</a>
        <a href="about.html">About</a>
        <div class="dropdown">
          <a href="#" class="dropbtn">GymService</a>
          <div class="dropdown-content">
            <a href="schedule.html">Schedule</a>
            <a href="booking.html">Gym Service</a>
          </div>
        </div>
        <div class="dropdown">
          <a href="#" class="dropbtn">ShuttleService</a>
          <div class="dropdown-content">
            <a href="route.html">Route</a>
            <a href="time.html">Shuttle Service</a>
          </div>
        </div>
        <div class="dropdown">
          <a href="#" class="dropbtn">Students</a>
          <div class="dropdown-content">
            <a href="profile.html">Profile</a>
            <a href="password.html" class="active">Change Password</a>
            <a href="login.html">Logout</a>
          </div>
        </div>
      </nav>`;
    } else {
      navbarHTML = `
      <div class="logo">
        <img src="../picture/iub_logo.png" alt="IUB Logo" />
        <span>Independent University, Bangladesh</span>
      </div>
      <nav>
        <a href="home.html">Home</a>
        <a href="about.html">About</a>
        <a href="login.html">Login</a>
      </nav>`;
    }
    document.querySelector('header.navbar').innerHTML = navbarHTML;
  }
  renderNavbar();

  // Logout link clears credentials
  const logoutLink = document.querySelector('a[href="login.html"]');
  if (logoutLink) {
    logoutLink.addEventListener('click', function(e) {
      localStorage.removeItem('user');
    });
  }

  // Password change logic
  const form = document.getElementById('password-form');
  const messageDiv = document.getElementById('password-message');
  const user = JSON.parse(localStorage.getItem('user'));

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!user || !user.email) {
      showMessage('You must be logged in to change your password.', 'error');
      return;
    }
    const current = document.getElementById('current-password').value;
    const newPass = document.getElementById('new-password').value;
    const confirm = document.getElementById('confirm-password').value;
    if (newPass !== confirm) {
      showMessage('New passwords do not match.', 'error');
      return;
    }
    if (newPass.length < 4) {
      showMessage('Password must be at least 4 characters long.', 'error');
      return;
    }
    fetch('http://localhost:3000/api/user/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, currentPassword: current, newPassword: newPass })
    })
      .then(res => res.json())
      .then(data => {
        showMessage(data.message, data.success ? 'success' : 'error');
        if (data.success) form.reset();
      })
      .catch(() => showMessage('Error connecting to server.', 'error'));
  });

  function showMessage(msg, type) {
    messageDiv.textContent = msg;
    messageDiv.className = 'password-message ' + (type === 'error' ? 'error' : 'success');
    messageDiv.style.display = 'block';
    setTimeout(() => {
      messageDiv.style.opacity = 0;
      setTimeout(() => {
        messageDiv.style.display = 'none';
        messageDiv.style.opacity = 1;
      }, 400);
    }, 3500);
  }
}); 