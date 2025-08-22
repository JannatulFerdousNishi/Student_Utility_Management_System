// login.js

async function loginUser(event) {
  event.preventDefault();

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const group = document.getElementById('group').value;

  // Send credentials to backend for verification
  try {
    const response = await fetch('http://localhost:3000/api/login', { // <-- Update this URL
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, group })
    });

    const data = await response.json();

    if (response.ok && data.success) {
      // Save user info (not password) in localStorage
      localStorage.setItem('user', JSON.stringify({
        email: data.user.email,
        group: data.user.group,
        // You can store a token if your backend returns one
        token: data.token
      }));

      // Redirect based on group
      if (group === "admin") {
        window.location.href = "../frontend/adminDashboard.html";
      } else {
        window.location.href = "../frontend/utility.html";
      }
    } else {
      alert(data.message || "Invalid credentials.");
    }
  } catch (error) {
    alert("Error connecting to server.");
    console.error(error);
  }
}

document.getElementById('loginForm').addEventListener('submit', loginUser);
