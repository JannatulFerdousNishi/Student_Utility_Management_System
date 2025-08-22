// Wait for the document to be fully loaded
document.addEventListener("DOMContentLoaded", function() {
  
  const bookingForm = document.getElementById("booking-form");
  const submitButton = document.getElementById("submit-btn");
  const messageArea = document.getElementById("message");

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

  // Add event listener to the form submission
  bookingForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    // Get user from localStorage
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      document.getElementById('message').textContent = "You must be logged in to book a slot.";
      return;
    }

    const day = document.getElementById("select_day").value;
    const time = document.getElementById("select_time").value;
    const packageType = document.getElementById('package').value;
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

    if (!day || !time || !packageType || !paymentMethod) {
      document.getElementById('message').textContent = "Please fill all required fields.";
      return;
    }
    if (!paymentValid) {
      document.getElementById('message').textContent = paymentError;
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/book-gym-slot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          group: user.group,
          day,
          time,
          packageType,
          paymentMethod,
          paymentDetails
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        document.getElementById('message').textContent = "Booking successful!";
        document.getElementById('message').style.color = "green";
        bookingForm.reset();
        document.getElementById('card-info').style.display = '';
        document.getElementById('mobile-info').style.display = 'none';
      } else {
        document.getElementById('message').textContent = data.message || "Booking failed.";
        document.getElementById('message').style.color = "red";
      }
    } catch (error) {
      document.getElementById('message').textContent = "Error connecting to server.";
      document.getElementById('message').style.color = "red";
      console.error(error);
    }
  });

});
