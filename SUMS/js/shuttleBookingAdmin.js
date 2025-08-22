// shuttleBookingAdmin.js

document.addEventListener('DOMContentLoaded', async function() {
  const bookingList = document.getElementById('bookingList');
  const messageDiv = document.getElementById('message');

  async function fetchBookings() {
    try {
      const res = await fetch('http://localhost:3000/api/admin/shuttle-bookings');
      const data = await res.json();
      if (res.ok && data.success) {
        bookingList.innerHTML = '';
        data.bookings.forEach(booking => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${booking.name || ''}</td>
            <td>${booking.email}</td>
            <td>${booking.route}</td>
            <td>${booking.date}</td>
            <td>${booking.time}</td>
            <td>${booking.paymentStatus || 'Unpaid'}</td>
            <td>${booking.status || 'Booked'}</td>
            <td><!-- Actions here --></td>
          `;
          bookingList.appendChild(tr);
        });
      } else {
        messageDiv.textContent = data.message || 'Failed to fetch bookings.';
      }
    } catch (err) {
      messageDiv.textContent = 'Error connecting to server.';
      console.error(err);
    }
  }

  fetchBookings();
});
