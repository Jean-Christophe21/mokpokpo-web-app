/* ============================================
   MOKPOKPO - UTILITY FUNCTIONS
   Shared helper functions for all dashboards
   ============================================ */

// ===== DOM HELPERS =====

/**
 * Set element text content with existence check
 * @param {string} id - Element ID
 * @param {any} value - Value to set
 */
function setElement(id, value) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value;
  } else {
    console.warn(`?? Element #${id} not found in DOM`);
  }
}

/**
 * Set element HTML content with existence check
 * @param {string} id - Element ID
 * @param {string} html - HTML string to set
 */
function setElementHTML(id, html) {
  const el = document.getElementById(id);
  if (el) {
    el.innerHTML = html;
  } else {
    console.warn(`?? Element #${id} not found in DOM`);
  }
}

/**
 * Toggle element visibility
 * @param {string} id - Element ID
 * @param {boolean} show - Show or hide
 */
function toggleElement(id, show) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.toggle('d-none', !show);
  }
}

// ===== FORMATTING =====

/**
 * Format number to currency (CFA)
 * @param {number} value - Numeric value
 * @returns {string} Formatted currency string
 */
function formatCurrency(value) {
  if (value === null || value === undefined) return '0 CFA';
  return new Intl.NumberFormat('fr-FR').format(Math.round(value)) + ' CFA';
}

/**
 * Format large numbers with K, M suffixes
 * @param {number} value - Numeric value
 * @returns {string} Formatted string
 */
function formatNumber(value) {
  if (value === null || value === undefined) return '0';
  
  if (value >= 1000000) {
    return (value / 1000000).toFixed(1) + 'M';
  }
  if (value >= 1000) {
    return (value / 1000).toFixed(1) + 'K';
  }
  return value.toString();
}

/**
 * Format date to French locale
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  if (!date) return '-';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(d);
}

/**
 * Format datetime to French locale with time
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted datetime string
 */
function formatDateTime(date) {
  if (!date) return '-';
  
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

/**
 * Get relative time (e.g., "Il y a 2 heures")
 * @param {string|Date} date - Date to format
 * @returns {string} Relative time string
 */
function getRelativeTime(date) {
  if (!date) return '-';
  
  const d = new Date(date);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'À l\'instant';
  if (diffMins < 60) return `Il y a ${diffMins} min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  if (diffDays < 7) return `Il y a ${diffDays}j`;
  return formatDate(date);
}

// ===== VALIDATION =====

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid
 */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Validate phone number (format +228 XX XX XX XX)
 * @param {string} phone - Phone to validate
 * @returns {boolean} Is valid
 */
function validatePhone(phone) {
  const re = /^(\+228)?[0-9\s]{8,}$/;
  return re.test(phone);
}

/**
 * Validate form inputs
 * @param {string} formId - Form ID
 * @returns {boolean} Is valid
 */
function validateForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return false;
  
  const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
  let isValid = true;
  
  inputs.forEach(input => {
    if (!input.value.trim()) {
      input.classList.add('is-invalid');
      isValid = false;
    } else {
      input.classList.remove('is-invalid');
    }
  });
  
  return isValid;
}

// ===== CALCULATIONS =====

/**
 * Calculate percentage
 * @param {number} value - Current value
 * @param {number} total - Total value
 * @returns {number} Percentage
 */
function calculatePercentage(value, total) {
  if (!total || total === 0) return 0;
  return Math.round((value / total) * 100);
}

/**
 * Calculate trend percentage
 * @param {number} current - Current value
 * @param {number} previous - Previous value
 * @returns {object} {value, isPositive}
 */
function calculateTrend(current, previous) {
  if (!previous || previous === 0) return { value: 0, isPositive: true };
  
  const change = current - previous;
  const percentage = (change / previous) * 100;
  
  return {
    value: Math.abs(percentage).toFixed(1),
    isPositive: percentage >= 0
  };
}

// ===== UI HELPERS =====

/**
 * Show loading spinner
 * @param {string} targetId - Container ID
 */
function showLoading(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;
  
  const spinner = document.createElement('div');
  spinner.className = 'loading-spinner';
  spinner.innerHTML = `
    <div class="spinner"></div>
    <p class="loading-text">Chargement...</p>
  `;
  
  target.appendChild(spinner);
}

/**
 * Hide loading spinner
 * @param {string} targetId - Container ID
 */
function hideLoading(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;
  
  const spinner = target.querySelector('.loading-spinner');
  if (spinner) spinner.remove();
}

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type: success, error, warning, info
 * @param {number} duration - Duration in ms (default 3000)
 */
function showToast(message, type = 'info', duration = 3000) {
  // Create container if doesn't exist
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  
  // Create toast
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // Icon based on type
  let icon = '';
  switch (type) {
    case 'success':
      icon = '<svg class="toast-icon" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>';
      break;
    case 'error':
      icon = '<svg class="toast-icon" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>';
      break;
    case 'warning':
      icon = '<svg class="toast-icon" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>';
      break;
    case 'info':
      icon = '<svg class="toast-icon" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';
      break;
  }
  
  toast.innerHTML = `
    ${icon}
    <div class="toast-content">
      <div class="toast-message">${message}</div>
    </div>
    <button class="toast-close">×</button>
  `;
  
  container.appendChild(toast);
  
  // Close button
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  });
  
  // Auto remove
  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    }
  }, duration);
}

// ===== PERFORMANCE =====

/**
 * Debounce function execution
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in ms
 * @returns {Function} Debounced function
 */
function debounce(func, delay = 300) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Throttle function execution
 * @param {Function} func - Function to throttle
 * @param {number} limit - Limit in ms
 * @returns {Function} Throttled function
 */
function throttle(func, limit = 300) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// ===== DATA HELPERS =====

/**
 * Group array by key
 * @param {Array} array - Array to group
 * @param {string} key - Key to group by
 * @returns {Object} Grouped object
 */
function groupBy(array, key) {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {});
}

/**
 * Sort array by key
 * @param {Array} array - Array to sort
 * @param {string} key - Key to sort by
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} Sorted array
 */
function sortBy(array, key, order = 'asc') {
  return [...array].sort((a, b) => {
    if (order === 'asc') {
      return a[key] > b[key] ? 1 : -1;
    }
    return a[key] < b[key] ? 1 : -1;
  });
}

// ===== LOCAL STORAGE =====

/**
 * Get item from localStorage with JSON parse
 * @param {string} key - Storage key
 * @param {any} defaultValue - Default value if not found
 * @returns {any} Parsed value
 */
function getStorage(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

/**
 * Set item in localStorage with JSON stringify
 * @param {string} key - Storage key
 * @param {any} value - Value to store
 */
function setStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
}

// ===== AUTH HELPERS =====

/**
 * Get authentication token
 * @returns {string|null} Token
 */
function getToken() {
  return localStorage.getItem('token');
}

/**
 * Get current user from localStorage
 * @returns {Object|null} User object
 */
function getCurrentUser() {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    return null;
  }
}

/**
 * Logout user
 * @param {string} redirectUrl - URL to redirect after logout
 */
function logout(redirectUrl = 'index.html') {
  localStorage.clear();
  window.location.href = redirectUrl;
}

// ===== EXPORT FOR COMPATIBILITY =====
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    setElement,
    setElementHTML,
    toggleElement,
    formatCurrency,
    formatNumber,
    formatDate,
    formatDateTime,
    getRelativeTime,
    validateEmail,
    validatePhone,
    validateForm,
    calculatePercentage,
    calculateTrend,
    showLoading,
    hideLoading,
    showToast,
    debounce,
    throttle,
    groupBy,
    sortBy,
    getStorage,
    setStorage,
    getToken,
    getCurrentUser,
    logout
  };
}
