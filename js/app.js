/**
 * Vault — app.js
 * All client-side logic for index.html, signup.html, forgot.html
 * No frameworks, no build step, plain ES6+.
 *
 * Sections:
 *  1. Shared utilities
 *  2. Login page
 *  3. Signup page
 *  4. Forgot password page
 */

/* =========================================================================
   1. SHARED UTILITIES
   ========================================================================= */

/**
 * Set the copyright year on every page.
 * Uses textContent — never innerHTML — for safety.
 */
(function setYear() {
  document.querySelectorAll('.year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();

/**
 * Safe text setter — always use textContent, never innerHTML with user input.
 * @param {HTMLElement} el
 * @param {string} text
 */
function safeText(el, text) {
  if (el) el.textContent = text;
}

/**
 * Show or hide an element using a CSS class.
 * @param {HTMLElement} el
 * @param {boolean} visible
 * @param {string} [className='visible']
 */
function setVisible(el, visible, className) {
  if (!el) return;
  var cls = className || 'visible';
  if (visible) {
    el.classList.add(cls);
  } else {
    el.classList.remove(cls);
  }
}

/**
 * Mark a form group as errored.
 * @param {HTMLElement} group  — the .form-group element
 * @param {string} message     — error message (safe text)
 * @param {string} errorId     — id of the error span
 */
function setFieldError(group, message, errorId) {
  if (!group) return;
  group.classList.add('has-error');
  group.classList.remove('has-success');
  var errEl = document.getElementById(errorId);
  safeText(errEl, message);
}

/**
 * Clear a form group's error state.
 */
function clearFieldError(group, errorId) {
  if (!group) return;
  group.classList.remove('has-error');
  var errEl = document.getElementById(errorId);
  safeText(errEl, '');
}

/**
 * Mark a form group as successfully validated.
 */
function setFieldSuccess(group, errorId) {
  if (!group) return;
  group.classList.remove('has-error');
  group.classList.add('has-success');
  var errEl = document.getElementById(errorId);
  safeText(errEl, '');
}

/**
 * Validate an email string.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Wire up a password show/hide toggle button.
 * @param {HTMLButtonElement} toggleBtn
 * @param {HTMLInputElement} input
 */
function initPasswordToggle(toggleBtn, input) {
  if (!toggleBtn || !input) return;
  var showIcon = toggleBtn.querySelector('.icon-eye-show');
  var hideIcon = toggleBtn.querySelector('.icon-eye-hide');

  toggleBtn.addEventListener('click', function () {
    var isVisible = input.type === 'text';
    input.type = isVisible ? 'password' : 'text';
    toggleBtn.setAttribute('aria-label', isVisible ? 'Show password' : 'Hide password');
    toggleBtn.setAttribute('aria-pressed', String(!isVisible));

    if (showIcon) showIcon.style.display = isVisible ? '' : 'none';
    if (hideIcon) hideIcon.style.display = isVisible ? 'none' : '';
  });
}

/**
 * Set button to loading state.
 * @param {HTMLButtonElement} btn
 * @param {boolean} loading
 */
function setButtonLoading(btn, loading) {
  if (!btn) return;
  if (loading) {
    btn.classList.add('loading');
    btn.disabled = true;
  } else {
    btn.classList.remove('loading');
    btn.disabled = false;
  }
}

/**
 * Show the global error banner on a form.
 * @param {HTMLElement} banner
 * @param {HTMLElement} textEl
 * @param {string} message
 */
function showBanner(banner, textEl, message) {
  safeText(textEl, message);
  setVisible(banner, true);
}

function hideBanner(banner) {
  setVisible(banner, false);
}

/* =========================================================================
   2. LOGIN PAGE  (index.html)
   ========================================================================= */

(function initLoginPage() {
  var form = document.getElementById('login-form');
  if (!form) return; // Not on the login page

  /* Elements */
  var usernameInput  = document.getElementById('username');
  var passwordInput  = document.getElementById('password');
  var rememberCheck  = document.getElementById('remember-me');
  var loginBtn       = document.getElementById('login-btn');
  var capsWarn       = document.getElementById('caps-lock-warn');
  var errorBanner    = document.getElementById('login-error');
  var errorBannerTxt = document.getElementById('login-error-text');
  var formSection    = document.getElementById('login-form-section');
  var successState   = document.getElementById('success-state');
  var welcomeHeading = document.getElementById('welcome-heading');
  var welcomeBody    = document.getElementById('welcome-body');
  var signOutBtn     = document.getElementById('sign-out-btn');
  var pwdToggle      = document.getElementById('pwd-toggle');

  /* Demo credentials */
  var DEMO_USERNAME = 'demo';
  var DEMO_PASSWORD = 'password123';

  /* ── Remember Me: prefill username ─────────────────────────── */
  var savedUsername = localStorage.getItem('vault_remember_username');
  if (savedUsername && usernameInput) {
    usernameInput.value = savedUsername;
    /* Trigger floating label */
    var group = document.getElementById('group-username');
    if (group) group.querySelector('.input-wrap').classList.add('has-value');
    if (rememberCheck) rememberCheck.checked = true;
  }

  /* ── Password show/hide toggle ──────────────────────────────── */
  initPasswordToggle(pwdToggle, passwordInput);

  /* ── Caps Lock detection ────────────────────────────────────── */
  if (passwordInput && capsWarn) {
    passwordInput.addEventListener('keyup', function (e) {
      var capsOn = e.getModifierState && e.getModifierState('CapsLock');
      capsWarn.classList.toggle('visible', capsOn);
    });
    passwordInput.addEventListener('blur', function () {
      capsWarn.classList.remove('visible');
    });
  }

  /* ── Live validation ────────────────────────────────────────── */
  if (usernameInput) {
    usernameInput.addEventListener('blur', function () {
      validateUsername();
    });
    usernameInput.addEventListener('input', function () {
      /* Clear error once typing corrects the field */
      if (this.value.trim().length >= 3) {
        setFieldSuccess(document.getElementById('group-username'), 'username-error');
      }
    });
  }

  if (passwordInput) {
    passwordInput.addEventListener('blur', function () {
      validatePassword();
    });
    passwordInput.addEventListener('input', function () {
      if (this.value.length >= 8) {
        setFieldSuccess(document.getElementById('group-password'), 'password-error');
      }
    });
  }

  function validateUsername() {
    var group = document.getElementById('group-username');
    var val   = usernameInput ? usernameInput.value.trim() : '';
    if (!val) {
      setFieldError(group, 'Username is required.', 'username-error');
      return false;
    }
    if (val.length < 3) {
      setFieldError(group, 'Username must be at least 3 characters.', 'username-error');
      return false;
    }
    setFieldSuccess(group, 'username-error');
    return true;
  }

  function validatePassword() {
    var group = document.getElementById('group-password');
    var val   = passwordInput ? passwordInput.value : '';
    if (!val) {
      setFieldError(group, 'Password is required.', 'password-error');
      return false;
    }
    if (val.length < 8) {
      setFieldError(group, 'Password must be at least 8 characters.', 'password-error');
      return false;
    }
    setFieldSuccess(group, 'password-error');
    return true;
  }

  /* ── Form submit ────────────────────────────────────────────── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideBanner(errorBanner);

    var okUser = validateUsername();
    var okPass = validatePassword();
    if (!okUser || !okPass) return;

    var username = usernameInput.value.trim();
    var password = passwordInput.value;

    /* Remember me */
    if (rememberCheck && rememberCheck.checked) {
      localStorage.setItem('vault_remember_username', username);
    } else {
      localStorage.removeItem('vault_remember_username');
    }

    /* Loading state */
    setButtonLoading(loginBtn, true);

    /* Simulated 1-second auth */
    setTimeout(function () {
      setButtonLoading(loginBtn, false);

      if (username === DEMO_USERNAME && password === DEMO_PASSWORD) {
        /* Success */
        showSuccess(username);
      } else {
        /* Failure */
        showBanner(errorBanner, errorBannerTxt, 'Invalid username or password. Try the demo credentials below.');
      }
    }, 1000);
  });

  /* ── Show success state ─────────────────────────────────────── */
  function showSuccess(username) {
    if (formSection) formSection.style.display = 'none';
    if (successState) {
      /* Use textContent — safe */
      safeText(welcomeHeading, 'Welcome back, ' + username + '!');
      safeText(welcomeBody, 'Demo login succeeded. No session or data was sent to a server.');
      setVisible(successState, true);
      successState.setAttribute('tabindex', '-1');
      successState.focus();
    }
  }

  /* ── Sign out ───────────────────────────────────────────────── */
  if (signOutBtn) {
    signOutBtn.addEventListener('click', function () {
      setVisible(successState, false);
      if (formSection) formSection.style.display = '';
      if (passwordInput) passwordInput.value = '';
      /* Clear field states */
      clearFieldError(document.getElementById('group-password'), 'password-error');
      var pGroup = document.getElementById('group-password');
      if (pGroup) pGroup.classList.remove('has-success');
    });
  }

})();

/* =========================================================================
   3. SIGNUP PAGE  (signup.html)
   ========================================================================= */

(function initSignupPage() {
  var form = document.getElementById('signup-form');
  if (!form) return;

  var usernameInput  = document.getElementById('sg-username');
  var emailInput     = document.getElementById('sg-email');
  var passwordInput  = document.getElementById('sg-password');
  var confirmInput   = document.getElementById('sg-confirm');
  var termsCheck     = document.getElementById('terms');
  var signupBtn      = document.getElementById('signup-btn');
  var errorBanner    = document.getElementById('signup-error');
  var errorBannerTxt = document.getElementById('signup-error-text');
  var formSection    = document.getElementById('signup-form-section');
  var successSection = document.getElementById('signup-success');
  var successBody    = document.getElementById('signup-success-body');

  /* Password toggles */
  initPasswordToggle(document.getElementById('sg-pwd-toggle'), passwordInput);
  initPasswordToggle(document.getElementById('sg-confirm-toggle'), confirmInput);

  /* ── Password strength meter ────────────────────────────────── */
  var bars = [
    document.getElementById('sg-bar-1'),
    document.getElementById('sg-bar-2'),
    document.getElementById('sg-bar-3'),
    document.getElementById('sg-bar-4'),
  ];
  var strengthLabel = document.getElementById('sg-strength-label');

  /**
   * Score a password 0-4.
   * Returns { score, label }
   */
  function scorePassword(pwd) {
    if (!pwd) return { score: 0, label: '' };
    var score = 0;
    if (pwd.length >= 8)  score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    score = Math.min(score, 4);

    var labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    var classes = ['', 'weak', 'fair', 'good', 'strong'];
    return { score: score, label: labels[score], cls: classes[score] };
  }

  function updateStrengthMeter(pwd) {
    var result = scorePassword(pwd);
    bars.forEach(function (bar, i) {
      bar.className = 'strength-bar';
      if (result.score > 0 && i < result.score) {
        bar.classList.add(result.cls);
      }
    });
    if (strengthLabel) {
      strengthLabel.textContent = result.label;
      strengthLabel.className = 'strength-label ' + (result.cls || '');
    }
  }

  if (passwordInput) {
    passwordInput.addEventListener('input', function () {
      updateStrengthMeter(this.value);
      if (this.value.length >= 8) {
        setFieldSuccess(document.getElementById('sg-group-password'), 'sg-password-error');
      }
      /* Re-validate confirm if already touched */
      if (confirmInput && confirmInput.value) {
        validateConfirm();
      }
    });
    passwordInput.addEventListener('blur', validatePassword);
  }

  /* ── Live validation helpers ────────────────────────────────── */
  function validateUsername() {
    var group = document.getElementById('sg-group-username');
    var val = usernameInput ? usernameInput.value.trim() : '';
    if (!val) {
      setFieldError(group, 'Username is required.', 'sg-username-error');
      return false;
    }
    if (val.length < 3) {
      setFieldError(group, 'Must be at least 3 characters.', 'sg-username-error');
      return false;
    }
    setFieldSuccess(group, 'sg-username-error');
    return true;
  }

  function validateEmail() {
    var group = document.getElementById('sg-group-email');
    var val = emailInput ? emailInput.value.trim() : '';
    if (!val) {
      setFieldError(group, 'Email address is required.', 'sg-email-error');
      return false;
    }
    if (!isValidEmail(val)) {
      setFieldError(group, 'Enter a valid email address.', 'sg-email-error');
      return false;
    }
    setFieldSuccess(group, 'sg-email-error');
    return true;
  }

  function validatePassword() {
    var group = document.getElementById('sg-group-password');
    var val = passwordInput ? passwordInput.value : '';
    if (!val) {
      setFieldError(group, 'Password is required.', 'sg-password-error');
      return false;
    }
    if (val.length < 8) {
      setFieldError(group, 'Password must be at least 8 characters.', 'sg-password-error');
      return false;
    }
    setFieldSuccess(group, 'sg-password-error');
    return true;
  }

  function validateConfirm() {
    var group = document.getElementById('sg-group-confirm');
    var val = confirmInput ? confirmInput.value : '';
    var pwdVal = passwordInput ? passwordInput.value : '';
    if (!val) {
      setFieldError(group, 'Please confirm your password.', 'sg-confirm-error');
      return false;
    }
    if (val !== pwdVal) {
      setFieldError(group, 'Passwords do not match.', 'sg-confirm-error');
      return false;
    }
    setFieldSuccess(group, 'sg-confirm-error');
    return true;
  }

  function validateTerms() {
    var errEl = document.getElementById('terms-error');
    if (!termsCheck || !termsCheck.checked) {
      safeText(errEl, 'You must accept the Terms of Service to continue.');
      return false;
    }
    safeText(errEl, '');
    return true;
  }

  /* Blur handlers */
  if (usernameInput) usernameInput.addEventListener('blur', validateUsername);
  if (emailInput)    emailInput.addEventListener('blur', validateEmail);
  if (confirmInput)  confirmInput.addEventListener('blur', validateConfirm);

  /* Input handlers for instant feedback correction */
  if (usernameInput) usernameInput.addEventListener('input', function () {
    if (this.value.trim().length >= 3) {
      setFieldSuccess(document.getElementById('sg-group-username'), 'sg-username-error');
    }
  });
  if (emailInput) emailInput.addEventListener('input', function () {
    if (isValidEmail(this.value.trim())) {
      setFieldSuccess(document.getElementById('sg-group-email'), 'sg-email-error');
    }
  });
  if (confirmInput) confirmInput.addEventListener('input', function () {
    if (this.value === (passwordInput ? passwordInput.value : '')) {
      setFieldSuccess(document.getElementById('sg-group-confirm'), 'sg-confirm-error');
    }
  });

  /* ── Form submit ────────────────────────────────────────────── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideBanner(errorBanner);

    var ok = [
      validateUsername(),
      validateEmail(),
      validatePassword(),
      validateConfirm(),
      validateTerms(),
    ].every(Boolean);

    if (!ok) return;

    setButtonLoading(signupBtn, true);

    /* Simulated 1.2-second account creation */
    setTimeout(function () {
      setButtonLoading(signupBtn, false);
      var email = emailInput ? emailInput.value.trim() : '';
      if (formSection) formSection.style.display = 'none';
      if (successSection) {
        safeText(successBody, 'Demo registration complete for ' + email + '. No account was created or stored.');
        setVisible(successSection, true);
        successSection.setAttribute('tabindex', '-1');
        successSection.focus();
      }
    }, 1200);
  });

})();

/* =========================================================================
   4. FORGOT PASSWORD PAGE  (forgot.html)
   ========================================================================= */

(function initForgotPage() {
  var form = document.getElementById('forgot-form');
  if (!form) return;

  var emailInput     = document.getElementById('fp-email');
  var forgotBtn      = document.getElementById('forgot-btn');
  var formSection    = document.getElementById('forgot-form-section');
  var successSection = document.getElementById('forgot-success');
  var successBody    = document.getElementById('forgot-success-body');

  function validateEmail() {
    var group = document.getElementById('fp-group-email');
    var val = emailInput ? emailInput.value.trim() : '';
    if (!val) {
      setFieldError(group, 'Email address is required.', 'fp-email-error');
      return false;
    }
    if (!isValidEmail(val)) {
      setFieldError(group, 'Enter a valid email address.', 'fp-email-error');
      return false;
    }
    setFieldSuccess(group, 'fp-email-error');
    return true;
  }

  if (emailInput) {
    emailInput.addEventListener('blur', validateEmail);
    emailInput.addEventListener('input', function () {
      if (isValidEmail(this.value.trim())) {
        setFieldSuccess(document.getElementById('fp-group-email'), 'fp-email-error');
      }
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateEmail()) return;

    setButtonLoading(forgotBtn, true);

    var email = emailInput ? emailInput.value.trim() : '';

    /* Simulated 1-second network request */
    setTimeout(function () {
      setButtonLoading(forgotBtn, false);
      if (formSection) formSection.style.display = 'none';
      if (successSection) {
        safeText(successBody, 'Demo preview complete for ' + email + '. No email was sent.');
        setVisible(successSection, true);
        successSection.setAttribute('tabindex', '-1');
        successSection.focus();
      }
    }, 1000);
  });

})();

/* =========================================================================
   5. FLOATING LABEL HELPER
   Ensures floating labels stay up after autofill or programmatic value sets.
   ========================================================================= */

(function initFloatingLabels() {
  /* On every input inside an .input-wrap, keep the wrapper class in sync */
  document.querySelectorAll('.input-wrap input').forEach(function (input) {
    function sync() {
      var wrap = input.closest('.input-wrap');
      if (!wrap) return;
      if (input.value) {
        wrap.classList.add('has-value');
      } else {
        wrap.classList.remove('has-value');
      }
    }
    input.addEventListener('input', sync);
    input.addEventListener('change', sync);
    /* Check on load in case of autofill */
    sync();
    /* Extra deferred check for browser autofill (fires after short delay) */
    setTimeout(sync, 300);
  });
})();
