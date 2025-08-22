// Signup Page JavaScript

// Form submission with validation
async function signupUser(event) {
  event.preventDefault();
  
  // Get form elements
  const form = document.getElementById('signupForm');
  const submitBtn = form.querySelector('button[type="submit"]');
  
  // Get form data
  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const email = document.getElementById('email').value.trim();
  const studentId = document.getElementById('studentId').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const department = document.getElementById('department').value;
  const semester = document.getElementById('semester').value;
  const gender = document.getElementById('gender').value;
  const terms = document.getElementById('terms').checked;
  
  // Clear previous error messages
  clearMessages();
  
  // Client-side validation
  if (!validateForm(firstName, lastName, email, studentId, phone, password, confirmPassword, department, semester, gender, terms)) {
    return false;
  }
  
  // Show loading state
  submitBtn.classList.add('loading');
  submitBtn.textContent = 'Creating Account...';
  submitBtn.disabled = true;
  
  // Make API call to backend
  try {
    const response = await fetch('http://localhost:3000/create-user', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        studentId,
        phone,
        password,
        department,
        semester,
        gender
      })
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      // Show success message
      showSuccessMessage('Account created successfully! Redirecting to login...');
      
      // Redirect to login page after 2 seconds
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 2000);
    } else {
      // Show error message from server
      showErrorMessage(data.message || 'Failed to create account. Please try again.');
      
      // Reset button state
      resetButtonState(submitBtn);
    }
  } catch (error) {
    console.error('Error creating account:', error);
    showErrorMessage('Network error. Please check your connection and try again.');
    
    // Reset button state
    resetButtonState(submitBtn);
  }
  
  return false;
}

// Form validation function
function validateForm(firstName, lastName, email, studentId, phone, password, confirmPassword, department, semester, gender, terms) {
  // Check required fields
  if (!firstName || !lastName || !email || !studentId || !phone || !password || !confirmPassword || !department || !semester || !gender) {
    showErrorMessage('All fields are required');
    return false;
  }
  
  // Check name length
  if (firstName.length < 2 || lastName.length < 2) {
    showErrorMessage('First and last names must be at least 2 characters long');
    return false;
  }
  
  // Check email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showErrorMessage('Please enter a valid email address');
    return false;
  }
  
  // Check if email is IUB domain
  if (!email.toLowerCase().endsWith('@iub.edu.bd')) {
    showErrorMessage('Please use your IUB email address (@iub.edu.bd)');
    return false;
  }
  
  // Check student ID format (assuming 7 digits)
  if (!/^\d{7}$/.test(studentId)) {
    showErrorMessage('Student ID must be 7 digits');
    return false;
  }
  
  // Check phone number format (Bangladesh format)
  if (!/^01[3-9]\d{8}$/.test(phone)) {
    showErrorMessage('Please enter a valid Bangladesh phone number');
    return false;
  }
  
  // Check password length
  if (password.length < 4) {
    showErrorMessage('Password must be at least 4 characters long');
    return false;
  }
  
  // Check password confirmation
  if (password !== confirmPassword) {
    showErrorMessage('Passwords do not match');
    return false;
  }
  
  // Check terms agreement
  if (!terms) {
    showErrorMessage('You must agree to the Terms and Conditions');
    return false;
  }
  
  return true;
}

// Reset button to original state
function resetButtonState(submitBtn) {
  submitBtn.classList.remove('loading');
  submitBtn.textContent = 'CREATE ACCOUNT';
  submitBtn.disabled = false;
}

// Clear all messages
function clearMessages() {
  const messages = document.querySelectorAll('.success-message, .error-message');
  messages.forEach(msg => msg.remove());
}

// Show success message
function showSuccessMessage(message) {
  const form = document.getElementById('signupForm');
  const successDiv = document.createElement('div');
  successDiv.className = 'success-message show';
  successDiv.textContent = message;
  
  // Remove existing success message if any
  const existingSuccess = form.querySelector('.success-message');
  if (existingSuccess) {
    existingSuccess.remove();
  }
  
  // Add success message at the top of the form
  form.insertBefore(successDiv, form.firstChild);
}

// Show error message
function showErrorMessage(message) {
  const form = document.getElementById('signupForm');
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message show';
  errorDiv.textContent = message;
  
  // Remove existing error message if any
  const existingError = form.querySelector('.error-message');
  if (existingError) {
    existingError.remove();
  }
  
  // Add error message at the top of the form
  form.insertBefore(errorDiv, form.firstChild);
}

// Form field focus effects
document.addEventListener('DOMContentLoaded', function() {
  const inputs = document.querySelectorAll('input, select');
  
  inputs.forEach(input => {
    input.addEventListener('focus', function() {
      this.parentNode.classList.add('focused');
    });
    
    input.addEventListener('blur', function() {
      this.parentNode.classList.remove('focused');
    });
  });
  
  // Real-time password confirmation validation
  const password = document.getElementById('password');
  const confirmPassword = document.getElementById('confirmPassword');
  
  function validatePasswordMatch() {
    if (confirmPassword.value && password.value !== confirmPassword.value) {
      confirmPassword.setCustomValidity('Passwords do not match');
    } else {
      confirmPassword.setCustomValidity('');
    }
  }
  
  password.addEventListener('input', validatePasswordMatch);
  confirmPassword.addEventListener('input', validatePasswordMatch);
});

// Prevent form submission on Enter key in textareas (if any)
document.addEventListener('keydown', function(event) {
  if (event.key === 'Enter' && event.target.tagName === 'TEXTAREA') {
    event.preventDefault();
  }
}); 