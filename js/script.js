/* ============================================
   Mortgage Repayment Calculator
   ============================================ */

// DOM Elements
const form = document.getElementById('mortgageForm');
const clearAllBtn = document.getElementById('clearAll');
const emptyResults = document.getElementById('emptyResults');
const completedResults = document.getElementById('completedResults');
const monthlyRepaymentEl = document.getElementById('monthlyRepayment');
const totalRepaymentEl = document.getElementById('totalRepayment');

// Input fields
const mortgageAmountInput = document.getElementById('mortgageAmount');
const mortgageTermInput = document.getElementById('mortgageTerm');
const interestRateInput = document.getElementById('interestRate');
const mortgageTypeRadios = document.querySelectorAll('input[name="mortgageType"]');

// Error elements
const mortgageAmountError = document.getElementById('mortgageAmountError');
const mortgageTermError = document.getElementById('mortgageTermError');
const interestRateError = document.getElementById('interestRateError');

// ============================================
// Utility Functions
// ============================================

/**
 * Format a number as British Pounds currency
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Set error state on a form group
 * @param {HTMLElement} input - The input element
 * @param {HTMLElement} errorEl - The error message element
 * @param {string} message - The error message to display
 */
function setError(input, errorEl, message) {
  const formGroup = input.closest('.form-group');
  if (formGroup) {
    formGroup.classList.add('form-group--error');
  }
  errorEl.textContent = message;
}

/**
 * Clear error state from a form group
 * @param {HTMLElement} input - The input element
 * @param {HTMLElement} errorEl - The error message element
 */
function clearError(input, errorEl) {
  const formGroup = input.closest('.form-group');
  if (formGroup) {
    formGroup.classList.remove('form-group--error');
  }
  errorEl.textContent = '';
}

// ============================================
// Validation
// ============================================

/**
 * Validate the entire form
 * @returns {boolean} True if form is valid
 */
function validateForm() {
  let isValid = true;

  // Validate Mortgage Amount
  if (!mortgageAmountInput.value.trim()) {
    setError(mortgageAmountInput, mortgageAmountError, 'This field is required');
    isValid = false;
  } else if (parseFloat(mortgageAmountInput.value) <= 0) {
    setError(mortgageAmountInput, mortgageAmountError, 'Please enter a valid amount');
    isValid = false;
  } else {
    clearError(mortgageAmountInput, mortgageAmountError);
  }

  // Validate Mortgage Term
  if (!mortgageTermInput.value.trim()) {
    setError(mortgageTermInput, mortgageTermError, 'This field is required');
    isValid = false;
  } else if (parseFloat(mortgageTermInput.value) <= 0) {
    setError(mortgageTermInput, mortgageTermError, 'Please enter a valid term');
    isValid = false;
  } else {
    clearError(mortgageTermInput, mortgageTermError);
  }

  // Validate Interest Rate
  if (!interestRateInput.value.trim()) {
    setError(interestRateInput, interestRateError, 'This field is required');
    isValid = false;
  } else if (parseFloat(interestRateInput.value) <= 0) {
    setError(interestRateInput, interestRateError, 'Please enter a valid rate');
    isValid = false;
  } else {
    clearError(interestRateInput, interestRateError);
  }

  return isValid;
}

// ============================================
// Mortgage Calculations
// ============================================

/**
 * Calculate monthly repayment for a repayment mortgage
 * Formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
 * @param {number} principal - The loan amount
 * @param {number} annualRate - Annual interest rate (e.g., 5.25 for 5.25%)
 * @param {number} years - Loan term in years
 * @returns {number} Monthly payment amount
 */
function calculateRepaymentMortgage(principal, annualRate, years) {
  const monthlyRate = annualRate / 100 / 12;
  const totalPayments = years * 12;

  if (monthlyRate === 0) {
    return principal / totalPayments;
  }

  const monthlyPayment = principal * 
    (monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / 
    (Math.pow(1 + monthlyRate, totalPayments) - 1);

  return monthlyPayment;
}

/**
 * Calculate monthly payment for an interest-only mortgage
 * Formula: M = P * r
 * @param {number} principal - The loan amount
 * @param {number} annualRate - Annual interest rate (e.g., 5.25 for 5.25%)
 * @returns {number} Monthly payment amount
 */
function calculateInterestOnlyMortgage(principal, annualRate) {
  const monthlyRate = annualRate / 100 / 12;
  return principal * monthlyRate;
}

/**
 * Calculate and display results
 */
function calculateAndDisplayResults() {
  const principal = parseFloat(mortgageAmountInput.value);
  const years = parseFloat(mortgageTermInput.value);
  const annualRate = parseFloat(interestRateInput.value);
  const mortgageType = document.querySelector('input[name="mortgageType"]:checked').value;

  let monthlyPayment;

  if (mortgageType === 'repayment') {
    monthlyPayment = calculateRepaymentMortgage(principal, annualRate, years);
  } else {
    monthlyPayment = calculateInterestOnlyMortgage(principal, annualRate);
  }

  const totalRepayment = monthlyPayment * years * 12;

  // Update DOM
  monthlyRepaymentEl.textContent = formatCurrency(monthlyPayment);
  totalRepaymentEl.textContent = formatCurrency(totalRepayment);

  // Show completed results, hide empty state
  emptyResults.hidden = true;
  completedResults.hidden = false;
}

// ============================================
// Event Handlers
// ============================================

/**
 * Handle form submission
 */
form.addEventListener('submit', function(e) {
  e.preventDefault();

  if (validateForm()) {
    calculateAndDisplayResults();
  }
});

/**
 * Handle Clear All button
 */
clearAllBtn.addEventListener('click', function() {
  // Reset form
  form.reset();

  // Update radio button checked classes
  updateRadioClasses();

  // Clear all error states
  document.querySelectorAll('.form-group').forEach(function(group) {
    group.classList.remove('form-group--error');
  });
  document.querySelectorAll('.form-group__error').forEach(function(error) {
    error.textContent = '';
  });

  // Show empty results, hide completed
  emptyResults.hidden = false;
  completedResults.hidden = true;
});

/**
 * Clear error state when user starts typing
 */
mortgageAmountInput.addEventListener('input', function() {
  if (this.value.trim()) {
    clearError(this, mortgageAmountError);
  }
});

mortgageTermInput.addEventListener('input', function() {
  if (this.value.trim()) {
    clearError(this, mortgageTermError);
  }
});

interestRateInput.addEventListener('input', function() {
  if (this.value.trim()) {
    clearError(this, interestRateError);
  }
});

/**
 * Allow Enter key to submit from any input
 */
form.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    form.dispatchEvent(new Event('submit'));
  }
});

// ============================================
// Radio Button Visual State Management
// ============================================

/**
 * Update radio-option--checked class on radio options
 */
function updateRadioClasses() {
  document.querySelectorAll('.radio-option').forEach(function(option) {
    var radio = option.querySelector('input[type="radio"]');
    if (radio && radio.checked) {
      option.classList.add('radio-option--checked');
    } else {
      option.classList.remove('radio-option--checked');
    }
  });
}

/**
 * Listen for radio changes
 */
mortgageTypeRadios.forEach(function(radio) {
  radio.addEventListener('change', updateRadioClasses);
});

// Initialize on page load
updateRadioClasses();
