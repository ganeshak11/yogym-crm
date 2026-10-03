/**
 * Som YOGYM CRM - Password Security & Validation Suite
 * Enforces strict enterprise credential standards.
 */

// Common weak / easily guessable passwords to reject
const COMMON_WEAK_PASSWORDS = new Set([
  '123456',
  '12345678',
  '123456789',
  'password',
  'password123',
  'admin123',
  'som12345',
  'yogym123',
  'qwerty123',
  'welcome123',
  'letmein123',
  'fitness123',
  'gymdesk123'
]);

/**
 * Validates password strength and returns granular checklist results
 * @param {string} password - Candidate password
 * @param {string} currentPassword - Current password (cannot reuse)
 * @param {string} usernameOrPhone - User identifier to prevent using name/phone in password
 */
export const validatePasswordStrength = (password = '', currentPassword = '', usernameOrPhone = '') => {
  const pwd = String(password || '');
  const cleanId = String(usernameOrPhone || '').toLowerCase().trim();

  const checks = {
    minLength: pwd.length >= 8,
    maxLength: pwd.length <= 64,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(pwd),
    notCurrent: !currentPassword || pwd !== currentPassword,
    notCommon: !COMMON_WEAK_PASSWORDS.has(pwd.toLowerCase()),
    notContainsUsername: !cleanId || cleanId.length < 3 || !pwd.toLowerCase().includes(cleanId)
  };

  const errors = [];

  if (!checks.minLength) {
    errors.push('Must be at least 8 characters long.');
  }
  if (!checks.hasUpper) {
    errors.push('Must include at least one uppercase letter (A-Z).');
  }
  if (!checks.hasLower) {
    errors.push('Must include at least one lowercase letter (a-z).');
  }
  if (!checks.hasNumber) {
    errors.push('Must include at least one numeric digit (0-9).');
  }
  if (!checks.hasSpecial) {
    errors.push('Must include at least one special character (!@#$%^&* etc.).');
  }
  if (!checks.notCurrent) {
    errors.push('New password cannot be identical to the current password.');
  }
  if (!checks.notCommon) {
    errors.push('This password is too common or easily guessable.');
  }
  if (!checks.notContainsUsername) {
    errors.push('Password cannot contain your phone number or user ID.');
  }

  // Calculate score (0 to 4)
  let passedRules = 0;
  if (checks.minLength) passedRules++;
  if (checks.hasUpper && checks.hasLower) passedRules++;
  if (checks.hasNumber) passedRules++;
  if (checks.hasSpecial) passedRules++;
  if (checks.notCommon && checks.notCurrent) passedRules++;

  let score = 0;
  let label = 'Very Weak';
  let color = '#EF4444'; // Red

  if (passedRules >= 5 && pwd.length >= 10) {
    score = 4;
    label = 'Strong';
    color = '#10B981'; // Emerald
  } else if (passedRules >= 4) {
    score = 3;
    label = 'Good';
    color = '#3B82F6'; // Blue
  } else if (passedRules >= 3) {
    score = 2;
    label = 'Fair';
    color = '#F59E0B'; // Amber
  } else if (passedRules >= 1) {
    score = 1;
    label = 'Weak';
    color = '#F97316'; // Orange
  }

  const isValid = 
    checks.minLength &&
    checks.maxLength &&
    checks.hasUpper &&
    checks.hasLower &&
    checks.hasNumber &&
    checks.hasSpecial &&
    checks.notCurrent &&
    checks.notCommon &&
    checks.notContainsUsername;

  return {
    isValid,
    score,
    label,
    color,
    checks,
    errors
  };
};

/**
 * Validates email format strictly
 * @param {string} email
 */
export const isValidEmailFormat = (email = '') => {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).trim().toLowerCase());
};
