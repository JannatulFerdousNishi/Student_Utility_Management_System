document.addEventListener("DOMContentLoaded", () => {
  const packageSelect = document.getElementById("package");
  const totalAmountSpan = document.getElementById("total-amount");
  const paymentMethods = document.getElementsByName("payment_method");
  const cardInfo = document.getElementById("card-info");
  const mobileInfo = document.getElementById("mobile-info");
  const form = document.getElementById("payment-form");
  const messageDiv = document.getElementById("message");

  // Update total amount based on package selection
  packageSelect.addEventListener("change", () => {
    const selectedOption = packageSelect.options[packageSelect.selectedIndex];
    const price = selectedOption.getAttribute("data-price") || 0;
    totalAmountSpan.textContent = price;
  });

  // Show/hide payment details based on method
  function updatePaymentFields() {
    const selectedMethod = Array.from(paymentMethods).find(r => r.checked)?.value;
    if (selectedMethod === "card") {
      cardInfo.style.display = "block";
      mobileInfo.style.display = "none";
      // Make card inputs required
      setCardInputsRequired(true);
      setMobileInputRequired(false);
    } else if (selectedMethod === "mobile") {
      cardInfo.style.display = "none";
      mobileInfo.style.display = "block";
      // Make mobile input required
      setCardInputsRequired(false);
      setMobileInputRequired(true);
    } else {
      cardInfo.style.display = "none";
      mobileInfo.style.display = "none";
      setCardInputsRequired(false);
      setMobileInputRequired(false);
    }
  }

  function setCardInputsRequired(required) {
    document.getElementById("card-number").required = required;
    document.getElementById("expiry").required = required;
    document.getElementById("cvv").required = required;
  }

  function setMobileInputRequired(required) {
    document.getElementById("mobile-number").required = required;
    document.getElementById("txn-number").required = required;
  }

  paymentMethods.forEach(radio => {
    radio.addEventListener("change", updatePaymentFields);
  });

  updatePaymentFields(); // initialize on load

  // Form submission handler
  form.addEventListener("submit", async function(event) {
    event.preventDefault();

    // Get user from localStorage
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      document.getElementById('message').textContent = "You must be logged in to make a payment.";
      return;
    }

    // Collect form data
    const email = document.getElementById('email').value;
    const packageType = document.getElementById('package').value;
    const paymentMethod = document.querySelector('input[name="payment_method"]:checked')?.value;
    let paymentDetails = {};

    if (paymentMethod === 'card') {
      paymentDetails = {
        cardNumber: document.getElementById('card-number').value,
        expiry: document.getElementById('expiry').value,
        cvv: document.getElementById('cvv').value
      };
    } else if (paymentMethod === 'mobile') {
      paymentDetails = {
        mobileNumber: document.getElementById('mobile-number').value,
        txnNumber: document.getElementById('txn-number').value
      };
    }

    // Calculate amount
    let amount = 0;
    if (packageType === 'monthly') amount = 3000;
    else if (packageType === 'per_slot') amount = 7000;

    // Validate required fields
    if (!email || !packageType || !paymentMethod || amount === 0) {
      document.getElementById('message').textContent = "Please fill all required fields.";
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/shuttle-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          userEmail: user.email,
          group: user.group,
          packageType,
          paymentMethod,
          paymentDetails,
          amount
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        document.getElementById('message').textContent = "Payment successful! Transaction ID: " + data.transactionId;
        document.getElementById('message').style.color = "green";
        document.getElementById('payment-form').reset();
      } else {
        document.getElementById('message').textContent = data.message || "Payment failed.";
        document.getElementById('message').style.color = "red";
      }
    } catch (error) {
      document.getElementById('message').textContent = "Error connecting to server.";
      document.getElementById('message').style.color = "red";
      console.error(error);
    }
  });
}); 