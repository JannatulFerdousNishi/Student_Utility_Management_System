// gymservice.js

document.addEventListener('DOMContentLoaded', function() {
  const tableBody = document.getElementById('gymServiceList');
  const messageDiv = document.getElementById('gymservice-message');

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
        fetch('http://localhost:3000/api/admin/gym-bookings'),
        fetch('http://localhost:3000/api/admin/gym-payments')
      ]);
      const bookingsData = await bookingsRes.json();
      const paymentsData = await paymentsRes.json();
      if (!bookingsRes.ok || !bookingsData.success) throw new Error(bookingsData.message || 'Failed to fetch bookings.');
      if (!paymentsRes.ok || !paymentsData.success) throw new Error(paymentsData.message || 'Failed to fetch payments.');

      // Merge bookings and payments by email, day, time
      const payments = paymentsData.payments;
      const rows = bookingsData.bookings.map(booking => {
        const payment = payments.find(p => p.email === booking.email && p.day === booking.day && p.time === booking.time);
        return {
          name: booking.name || '',
          email: booking.email,
          day: booking.day || '',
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
          <td>${row.day}</td>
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
            const res = await fetch(`http://localhost:3000/api/admin/gym-booking/approve/${id}`, {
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
}); 