// shuttletime.js

document.addEventListener('DOMContentLoaded', function() {
  const bookingForm = document.getElementById('shuttle-booking-form');
  const routeSelect = document.getElementById('route');
  const dateInput = document.getElementById('date');
  const timeSelect = document.getElementById('time');
  const packageSelect = document.getElementById('package');
  const confirmBtn = document.getElementById('confirmBtn');
  const messageDiv = document.getElementById('message');

  // Payment method toggle logic
  const cardInfo = document.getElementById('card-info');
  const mobileInfo = document.getElementById('mobile-info');
  document.querySelectorAll('input[name="payment_method"]').forEach(input => {
    input.addEventListener('change', function() {
      if (this.value === 'card') {
        cardInfo.style.display = '';
        mobileInfo.style.display = 'none';
      } else if (this.value === 'mobile') {
        cardInfo.style.display = 'none';
        mobileInfo.style.display = '';
      }
    });
  });

  // Example: Populate time slots based on route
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
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      messageDiv.textContent = 'You must be logged in to book a seat.';
      return;
    }
    const route = routeSelect.value;
    const date = dateInput.value;
    const time = timeSelect.value;
    const packageType = packageSelect.value;
    const paymentMethod = document.querySelector('input[name="payment_method"]:checked')?.value;
    let paymentDetails = {};
    let paymentValid = true;
    let paymentError = '';
    if (paymentMethod === 'card') {
      const cardNumber = document.getElementById('card-number').value;
      const expiry = document.getElementById('expiry').value;
      const cvv = document.getElementById('cvv').value;
      if (!cardNumber || !expiry || !cvv) {
        paymentValid = false;
        paymentError = 'Please fill all card details.';
      }
      paymentDetails = { cardNumber, expiry, cvv };
    } else if (paymentMethod === 'mobile') {
      const mobileNumber = document.getElementById('mobile-number').value;
      const txnNumber = document.getElementById('txn-number').value;
      if (!mobileNumber || !txnNumber) {
        paymentValid = false;
        paymentError = 'Please fill all mobile payment details.';
      }
      paymentDetails = { mobileNumber, txnNumber };
    }
    if (!route || !date || !time || !packageType || !paymentMethod) {
      messageDiv.textContent = 'Please fill all required fields.';
      return;
    }
    if (!paymentValid) {
      messageDiv.textContent = paymentError;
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
          time,
          packageType,
          paymentMethod,
          paymentDetails
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        messageDiv.textContent = 'Booking successful!';
        messageDiv.style.color = 'green';
        bookingForm.reset();
        cardInfo.style.display = '';
        mobileInfo.style.display = 'none';
      } else {
        messageDiv.textContent = data.message || 'Booking failed.';
        messageDiv.style.color = 'red';
      }
    } catch (error) {
      messageDiv.textContent = 'Error connecting to server.';
      messageDiv.style.color = 'red';
      console.error(error);
    }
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
}); 