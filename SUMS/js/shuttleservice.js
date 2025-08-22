// shuttleservice.js

document.addEventListener('DOMContentLoaded', function() {
  const tableBody = document.getElementById('shuttleServiceList');
  const messageDiv = document.getElementById('shuttleservice-message');

  function formatPaymentDetails(details) {
    if (!details) return '';
    if (typeof details === 'string') {
      try { details = JSON.parse(details); } catch { return details; }
    }
    if (details.cardNumber) {
      return `Card: **** **** **** ${details.cardNumber.slice(-4)}<br>Expiry: ${details.expiry}<br>CVV: ***`;
    } else if (details.mobileNumber) {
      return `Mobile: ${details.mobileNumber}<br>Txn: ${details.txnNumber}`;
    }
    return '';
  }

  async function fetchData() {
    try {
      // Fetch bookings and payments
      const [bookingsRes, paymentsRes] = await Promise.all([
        fetch('http://localhost:3000/api/admin/shuttle-bookings'),
        fetch('http://localhost:3000/api/admin/shuttle-payments')
      ]);
      const bookingsData = await bookingsRes.json();
      const paymentsData = await paymentsRes.json();
      if (!bookingsRes.ok || !bookingsData.success) throw new Error(bookingsData.message || 'Failed to fetch bookings.');
      if (!paymentsRes.ok || !paymentsData.success) throw new Error(paymentsData.message || 'Failed to fetch payments.');

      // Merge bookings and payments by email, route, date, time
      const payments = paymentsData.payments;
      const rows = bookingsData.bookings.map(booking => {
        const payment = payments.find(p => p.email === booking.email && p.route === booking.route && p.date === booking.date && p.time === booking.time);
        return {
          name: booking.name || '',
          email: booking.email,
          route: booking.route || '',
          date: booking.date || '',
          time: booking.time || '',
          packageType: booking.packageType || (payment ? payment.packageType : ''),
          paymentMethod: booking.paymentMethod || (payment ? payment.paymentMethod : ''),
          paymentDetails: booking.paymentDetails || (payment ? payment.paymentDetails : ''),
          paymentStatus: booking.status === 'Approved' ? 'Paid' : (payment ? 'Paid' : 'Unpaid'),
          bookingStatus: booking.status || 'Booked',
          approved: booking.status === 'Approved',
          _id: booking._id || '',
        };
      });

      tableBody.innerHTML = '';
      rows.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${row.name}</td>
          <td>${row.email}</td>
          <td>${row.route}</td>
          <td>${row.date}</td>
          <td>${row.time}</td>
          <td>${row.packageType}</td>
          <td>${row.paymentMethod}</td>
          <td>${formatPaymentDetails(row.paymentDetails)}</td>
          <td>${row.paymentStatus}</td>
          <td>${row.bookingStatus}</td>
          <td>${row.approved ? 'Approved' : `<button class="approve-btn" data-id="${row._id}">Approve</button>`}</td>
        `;
        tableBody.appendChild(tr);
      });

      // Add event listeners for approval
      document.querySelectorAll('.approve-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
          const id = this.getAttribute('data-id');
          try {
            const res = await fetch(`http://localhost:3000/api/admin/shuttle-booking/approve/${id}`, {
              method: 'POST',
            });
            const data = await res.json();
            if (res.ok && data.success) {
              messageDiv.textContent = 'Booking approved.';
              fetchData();
            } else {
              messageDiv.textContent = data.message || 'Approval failed.';
            }
          } catch (err) {
            messageDiv.textContent = 'Error connecting to server.';
            console.error(err);
          }
        });
      });
    } catch (err) {
      messageDiv.textContent = err.message || 'Error loading data.';
      console.error(err);
    }
  }

  fetchData();

  // Dynamic navbar rendering (for sidebar)
  function renderSidebar() {
    const user = JSON.parse(localStorage.getItem('user'));
    let sidebarHTML = '';
    if (user && user.group === 'admin') {
      sidebarHTML = `
      <div class=\"sidebar-logo\">
        <img src=\"../picture/iub_logo.png\" alt=\"IUB Logo\" />
        <span>Shuttle Admin</span>
      </div>
      <nav>
        <ul>
          <li class=\"active\"><span>Shuttle Service</span></li>
          <li><a href=\"adminDashboard.html\">Dashboard Home</a></li>
          <li><a href=\"login.html\">Logout</a></li>
        </ul>
      </nav>`;
    } else {
      sidebarHTML = `
      <div class=\"sidebar-logo\">
        <img src=\"../picture/iub_logo.png\" alt=\"IUB Logo\" />
        <span>Shuttle Admin</span>
      </div>
      <nav>
        <ul>
          <li><a href=\"home.html\">Home</a></li>
          <li><a href=\"about.html\">About</a></li>
          <li><a href=\"login.html\">Login</a></li>
        </ul>
      </nav>`;
    }
    document.querySelector('.sidebar').innerHTML = sidebarHTML;
  }
  renderSidebar();

  // Logout link clears credentials
  const logoutLink = document.querySelector('a[href="login.html"]');
  if (logoutLink) {
    logoutLink.addEventListener('click', function(e) {
      localStorage.removeItem('user');
    });
  }
}); 