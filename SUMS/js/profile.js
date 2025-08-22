document.addEventListener('DOMContentLoaded', function () {
  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || !user.email) {
    document.getElementById('profile-name').textContent = 'Not logged in';
    document.getElementById('profile-email').textContent = '-';
    document.getElementById('profile-role').textContent = '-';
    return;
  }
  // Fetch and display profile info from backend
  fetch(`http://localhost:3000/api/user/profile?email=${encodeURIComponent(user.email)}`)
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        document.getElementById('profile-name').textContent = data.user.name;
        document.getElementById('profile-email').textContent = data.user.email;
        document.getElementById('profile-role').textContent = data.user.role;
        // Render booking history only
        renderHistory('booking-history', data.gymBookings, 'Gym Bookings', false, 'gym');
        renderHistory('booking-history', data.shuttleBookings, 'Shuttle Bookings', true, 'shuttle');
      } else {
        document.getElementById('profile-name').textContent = 'Not found';
        document.getElementById('profile-email').textContent = '-';
        document.getElementById('profile-role').textContent = '-';
      }
    });

  function renderHistory(containerId, items, label, append = false, type = '') {
    const container = document.getElementById(containerId);
    if (!items || items.length === 0) {
      if (!append) container.innerHTML = '';
      container.innerHTML += `<p class="history-empty">No ${label} found.</p>`;
      return;
    }
    // Columns for gym and shuttle bookings
    let columns = [];
    if (type === 'shuttle') {
      columns = [
        { key: 'date', label: 'Date' },
        { key: 'time', label: 'Time' },
        { key: 'route', label: 'Route' },
        { key: 'packageType', label: 'Package' },
        { key: 'paymentMethod', label: 'Payment' },
        { key: 'status', label: 'Booking Status' },
        { key: 'paymentStatus', label: 'Payment Status' },
      ];
    } else if (type === 'gym') {
      columns = [
        { key: 'day', label: 'Day' },
        { key: 'time', label: 'Time' },
        { key: 'packageType', label: 'Package' },
        { key: 'paymentMethod', label: 'Payment' },
        { key: 'status', label: 'Booking Status' },
        { key: 'paymentStatus', label: 'Payment Status' },
      ];
    }
    let html = `<h4 class="history-label">${label}</h4>`;
    html += `<div class="history-table-wrapper"><table class="history-table"><thead><tr>`;
    columns.forEach(col => {
      html += `<th>${col.label}</th>`;
    });
    html += `</tr></thead><tbody>`;
    items.forEach(item => {
      html += '<tr>';
      columns.forEach(col => {
        let val = item[col.key] || '-';
        // Style status and paymentStatus
        if (col.key === 'paymentStatus') {
          if (val === 'Paid') {
            val = `<span class='status-paid' title='Paid'>&#10003; Paid</span>`;
          } else if (val === 'Unpaid') {
            val = `<span class='status-unpaid' title='Unpaid'>&#9888; Unpaid</span>`;
          } else {
            val = `<span class='status-other'>${val}</span>`;
          }
        }
        if (col.key === 'status') {
          if (val === 'Approved') {
            val = `<span class='status-paid' title='Approved'>&#10003; Approved</span>`;
          } else if (val === 'Booked') {
            val = `<span class='status-unpaid' title='Booked'>&#9203; Booked</span>`;
          } else {
            val = `<span class='status-other'>${val}</span>`;
          }
        }
        html += `<td>${val}</td>`;
      });
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    if (append) {
      container.innerHTML += html;
    } else {
      container.innerHTML = html;
    }
  }

  // Edit profile functionality
  const editBtn = document.getElementById('edit-profile-btn');
  const editForm = document.getElementById('edit-profile-form');
  const cancelBtn = document.getElementById('cancel-edit');

  editBtn.addEventListener('click', function () {
    editForm.classList.remove('hidden');
    editBtn.style.display = 'none';
    document.getElementById('edit-name').value = document.getElementById('profile-name').textContent;
    // Email editing removed
  });
  cancelBtn.addEventListener('click', function () {
    editForm.classList.add('hidden');
    editBtn.style.display = 'inline-block';
  });
  editForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = document.getElementById('edit-name').value;
    // Send update to backend
    fetch(`http://localhost:3000/api/user/update-name`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, name })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          document.getElementById('profile-name').textContent = name;
          editForm.classList.add('hidden');
          editBtn.style.display = 'inline-block';
        } else {
          alert('Update failed.');
        }
      })
      .catch(() => alert('Update failed.'));
  });

  // Logout link clears credentials
  const logoutLink = document.querySelector('a[href="login.html"]');
  if (logoutLink) {
    logoutLink.addEventListener('click', function(e) {
      localStorage.removeItem('user');
    });
  }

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
            <a href="password.html">Change Password</a>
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
}); 