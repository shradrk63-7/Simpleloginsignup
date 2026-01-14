/*
  script.js
  - Client-side validation and UI interactions for Login & Signup
  - No external libraries used; designed to be beginner-friendly and easy to extend
*/

document.addEventListener('DOMContentLoaded', function () {
  // Check if already logged in
  const loggedInUser = localStorage.getItem('loggedInUser');
  if (loggedInUser) {
    window.location.href = '/welcome.html';
    return;
  }

  // Tab elements
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');

  // Forms
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  // Login inputs & errors
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const rememberMe = document.getElementById('rememberMe');
  const loginEmailError = document.getElementById('loginEmailError');
  const loginPasswordError = document.getElementById('loginPasswordError');
  const loginGeneralError = document.getElementById('loginGeneralError');

  // Signup inputs & errors
  const signupName = document.getElementById('signupName');
  const signupEmail = document.getElementById('signupEmail');
  const signupPassword = document.getElementById('signupPassword');
  const confirmPassword = document.getElementById('confirmPassword');
  const signupNameError = document.getElementById('signupNameError');
  const signupEmailError = document.getElementById('signupEmailError');
  const signupPasswordError = document.getElementById('signupPasswordError');
  const confirmPasswordError = document.getElementById('confirmPasswordError');
  const signupGeneralError = document.getElementById('signupGeneralError');

  // Utility: simple email validation using regex
  function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // Utility: show error text in an element
  function showError(elem, message) {
    if (!elem) return;
    elem.textContent = message || '';
  }

  // Utility: clear all errors for login
  function clearLoginErrors() {
    showError(loginEmailError, '');
    showError(loginPasswordError, '');
    showError(loginGeneralError, '');
  }

  // Utility: clear all errors for signup
  function clearSignupErrors() {
    showError(signupNameError, '');
    showError(signupEmailError, '');
    showError(signupPasswordError, '');
    showError(confirmPasswordError, '');
    showError(signupGeneralError, '');
  }

  // Toggle visibility of password fields
  document.querySelectorAll('.pw-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.getAttribute('data-target');
      const field = document.getElementById(targetId);
      if (!field) return;
      field.type = field.type === 'password' ? 'text' : 'password';
      btn.textContent = field.type === 'password' ? '👁️' : '🙈';
    });
  });

  // Switch to Login form
  function showLogin() {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    tabLogin.setAttribute('aria-selected', 'true');
    tabSignup.setAttribute('aria-selected', 'false');
    clearSignupErrors();
  }

  // Switch to Signup form
  function showSignup() {
    signupForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    tabSignup.setAttribute('aria-selected', 'true');
    tabLogin.setAttribute('aria-selected', 'false');
    clearLoginErrors();
  }

  // Bind tab clicks
  tabLogin.addEventListener('click', showLogin);
  tabSignup.addEventListener('click', showSignup);

  // Bind back to login button
  const backToLoginBtn = document.getElementById('backToLoginBtn');
  if (backToLoginBtn) {
    backToLoginBtn.addEventListener('click', showLogin);
  }

  // Pre-fill login email if remembered
  const rememberedEmail = localStorage.getItem('rememberedEmail');
  if (rememberedEmail) {
    loginEmail.value = rememberedEmail;
    rememberMe.checked = true;
  }

  // Login form submission
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearLoginErrors();

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    // Email validation
    if (!email) {
      showError(loginEmailError, 'Email is required.');
      return;
    }
    if (!isValidEmail(email)) {
      showError(loginEmailError, 'Please enter a valid email address.');
      return;
    }

    // Password validation
    if (!password) {
      showError(loginPasswordError, 'Password is required.');
      return;
    }
    if (password.length < 6) {
      showError(loginPasswordError, 'Password must be at least 6 characters.');
      return;
    }

    // Remember Me handling (client-side only)
    if (rememberMe.checked) {
      localStorage.setItem('rememberedEmail', email);
    } else {
      localStorage.removeItem('rememberedEmail');
    }

    // If we reach here, client-side validation passed
    // Send login request to backend; on success show personalized dashboard
    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw data;
      const user = data.user || {};
      // Store user data and redirect to welcome page
      localStorage.setItem('loggedInUser', JSON.stringify(user));
      window.location.href = '/welcome.html';
    })
    .catch(err => {
      const message = (err && err.error) ? err.error : 'Login failed. Please try again.';
      showError(loginGeneralError, message);
    });
  });

  // Signup form submission
  signupForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearSignupErrors();

    const name = signupName.value.trim();
    const email = signupEmail.value.trim();
    const password = signupPassword.value;
    const confirm = confirmPassword.value;

    // Name validation
    if (!name) {
      showError(signupNameError, 'Full name is required.');
      return;
    }
    if (name.length < 3) {
      showError(signupNameError, 'Name must be at least 3 characters.');
      return;
    }

    // Email validation
    if (!email) {
      showError(signupEmailError, 'Email is required.');
      return;
    }
    if (!isValidEmail(email)) {
      showError(signupEmailError, 'Please enter a valid email address.');
      return;
    }

    // Password validation
    if (!password) {
      showError(signupPasswordError, 'Password is required.');
      return;
    }
    if (password.length < 6) {
      showError(signupPasswordError, 'Password must be at least 6 characters.');
      return;
    }

    // Confirm password validation
    if (!confirm) {
      showError(confirmPasswordError, 'Please confirm your password.');
      return;
    }
    if (password !== confirm) {
      showError(confirmPasswordError, 'Passwords do not match.');
      return;
    }

    // If we reach here, client-side validation passed
    // Send signup request to backend; on success show signupSuccess panel
    fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw data;
      // Redirect to signup success page
      window.location.href = '/signup-success.html';
    })
    .catch(err => {
      const message = (err && err.error) ? err.error : 'Signup failed. Please try again.';
      showError(signupGeneralError, message);
    });
  });

  // Clear respective errors while typing to improve UX
  [loginEmail, loginPassword].forEach(function (el) {
    el.addEventListener('input', function () { clearLoginErrors(); });
  });
  [signupName, signupEmail, signupPassword, confirmPassword].forEach(function (el) {
    el.addEventListener('input', function () { clearSignupErrors(); });
  });

});
