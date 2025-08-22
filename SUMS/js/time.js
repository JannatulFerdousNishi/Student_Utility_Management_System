// time.js

document.addEventListener('DOMContentLoaded', function() {
  const bookingForm = document.getElementById('bookingForm');
  const routeSelect = document.getElementById('route');
  const dateInput = document.getElementById('date');
  const timeSelect = document.getElementById('time');
  const confirmBtn = document.getElementById('confirmBtn');

  // Example: Populate time slots based on route (customize as needed)
  const timeSlots = {
    route1: [
      '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'
    ],
    route2: [
      '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
    ]
  };

  routeSelect.addEventListener('change', function() {
    const selectedRoute = routeSelect.value;
    timeSelect.innerHTML = '<option value="" disabled selected>-- Select Time --</option>';
    if (selectedRoute && timeSlots[selectedRoute]) {
      timeSlots[selectedRoute].forEach(slot => {
        const option = document.createElement('option');
        option.value = slot;
        option.textContent = slot;
        timeSelect.appendChild(option);
      });
      timeSelect.disabled = false;
    } else {
      timeSelect.disabled = true;
    }
    confirmBtn.disabled = true;
  });

  timeSelect.addEventListener('change', function() {
    if (timeSelect.value) {
      confirmBtn.disabled = false;
    } else {
      confirmBtn.disabled = true;
    }
  });

  bookingForm.addEventListener('submit', async function(event) {
    event.preventDefault();
    // Get user from localStorage
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      alert('You must be logged in to book a seat.');
      return;
    }
    const route = routeSelect.value;
    const date = dateInput.value;
    const time = timeSelect.value;
    if (!route || !date || !time) {
      alert('Please select route, date, and time.');
      return;
    }
    try {
      const response = await fetch('http://localhost:3000/api/book-shuttle-seat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          group: user.group,
          route,
          date,
          time
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        alert('Booking successful!');
        bookingForm.reset();
        timeSelect.disabled = true;
        confirmBtn.disabled = true;
      } else {
        alert(data.message || 'Booking failed.');
      }
    } catch (error) {
      alert('Error connecting to server.');
      console.error(error);
    }
  });

  // Dynamic navbar rendering
  function renderNavbar() {
    const user = JSON.parse(localStorage.getItem('user'));
    let navbarHTML = '';
    if (user && user.group === 'admin') {
      navbarHTML = `
      <div class=\"logo\">
        <img src=\"../picture/iub_logo.png\" alt=\"IUB Logo\" />
        <span>Independent University, Bangladesh</span>
      </div>
      <nav>
        <a href=\"adminDashboard.html\">Dashboard</a>
        <a href=\"shuttleservice.html\">Shuttle Service</a>
        <a href=\"gymBookingAdmin.html\">Gym Bookings</a>
        <a href=\"login.html\">Logout</a>
      </nav>`;
    } else if (user && user.email) {
      navbarHTML = `
      <div class=\"logo\">
        <img src=\"../picture/iub_logo.png\" alt=\"IUB Logo\" />
        <span>Independent University, Bangladesh</span>
      </div>
      <nav>
        <a href=\"home.html\">Home</a>
        <a href=\"about.html\">About</a>
        <div class=\"dropdown\">
          <a href=\"#\" class=\"dropbtn\">GymService</a>
          <div class=\"dropdown-content\">
            <a href=\"schedule.html\">Schedule</a>
            <a href=\"booking.html\">Gym Service</a>
          </div>
        </div>
        <div class=\"dropdown\">
          <a href=\"#\" class=\"dropbtn\">ShuttleService</a>
          <div class=\"dropdown-content\">
            <a href=\"route.html\">Route</a>
            <a href=\"time.html\">Shuttle Service</a>
          </div>
        </div>
        <div class=\"dropdown\">
          <a href=\"#\" class=\"dropbtn\">Students</a>
          <div class=\"dropdown-content\">
            <a href=\"profile.html\">Profile</a>
            <a href=\"password.html\">Change Password</a>
            <a href=\"login.html\">Logout</a>
          </div>
        </div>
      </nav>`;
    } else {
      navbarHTML = `
      <div class=\"logo\">
        <img src=\"../picture/iub_logo.png\" alt=\"IUB Logo\" />
        <span>Independent University, Bangladesh</span>
      </div>
      <nav>
        <a href=\"home.html\">Home</a>
        <a href=\"about.html\">About</a>
        <a href=\"login.html\">Login</a>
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
});
