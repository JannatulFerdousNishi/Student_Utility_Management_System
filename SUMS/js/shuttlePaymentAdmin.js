document.addEventListener("DOMContentLoaded", function() {
  
  // Sample payment data for demonstration (this would come from a backend in real-world scenarios)
  const payments = [
    { email: "student1@example.com", package: "Standard", method: "Credit Card", details: "Payment pending", status: "Pending" },
    { email: "student2@example.com", package: "Premium", method: "Debit Card", details: "Payment successful", status: "Paid" },
    { email: "student3@example.com", package: "Basic", method: "Bank Transfer", details: "Payment pending", status: "Pending" },
    // Add more entries as needed
  ];

  const paymentList = document.getElementById("payment-list");
  const messageArea = document.getElementById("message");

  // Function to render the payments in the table
  function renderPayments() {
    paymentList.innerHTML = ""; // Clear any existing rows
    payments.forEach((payment, index) => {
      const row = document.createElement("tr");

      // Create and append the table data for each payment
      row.innerHTML = `
        <td>${payment.email}</td>
        <td>${payment.package}</td>
        <td>${payment.method}</td>
        <td>${payment.details}</td>
        <td><span class="status ${payment.status.toLowerCase()}">${payment.status}</span></td>
        <td>
          <button class="accept" onclick="updatePaymentStatus(${index}, 'Paid')">Accept</button>
          <button class="reject" onclick="updatePaymentStatus(${index}, 'Rejected')">Reject</button>
        </td>
      `;

      paymentList.appendChild(row);
    });
  }

  // Function to update the payment status
  function updatePaymentStatus(index, status) {
    payments[index].status = status;

    // Update the message area based on the action
    messageArea.textContent = `Payment for ${payments[index].email} has been ${status.toLowerCase()}.`;
    messageArea.style.color = (status === 'Paid') ? 'green' : 'red';

    // Re-render the table to reflect the updated status
    renderPayments();
  }

  // Initialize by rendering payments
  renderPayments();

});
