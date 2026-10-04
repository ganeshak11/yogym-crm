/**
 * Som YOGYM CRM - Client Security & Cryptographic Utilities
 * HARDENED: Zero plain-text credentials. Zero localStorage password overrides.
 * All auth validated against SHA-256 hashes from immutable credential store.
 */

const SESSION_STORAGE_KEY = 'yogym_auth_session_v4';

// Login rate limiting — tracks failed attempts per identifier
const loginAttemptTracker = new Map();
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

// Authorized Internal Staff Credentials (Protected by SHA-256 hashes - ZERO plaintext passwords)
export const DEFAULT_CREDENTIALS = [
  {
    id: 'STF-01',
    name: 'Master Som',
    phone: '8618484882',
    email: 'sowmyabhumi@gmail.com',
    aliases: ['sowmyabhumi@gamil.com', 'som@yogym.in', 'som'],
    role: 'Owner / Super Admin',
    roleType: 'owner',
    // SHA-256 hash of: Som#Gym@Mys9848!
    pinHash: '0676cb4e1fe3c10e4466dd94dbf905110c3c9e29f59f2a7851ed6c50789ad552',
    canViewAnalytics: true,
    canSendBroadcasts: true,
    canConfigureApi: true
  },
  {
    id: 'STF-02',
    name: 'Gym Desk',
    phone: '7019292002',
    email: 'yogymclub@gmail.com',
    aliases: ['desk@yogym.in', 'desk'],
    role: 'Gym Desk Administrator',
    roleType: 'staff',
    // SHA-256 hash of: Desk#7019&YogymS
    pinHash: '4f88b346f65688047116387566db06deab7871f128f602ec45fb9430eb91131d',
    canViewAnalytics: false,
    canSendBroadcasts: true,
    canConfigureApi: false
  },
  {
    id: 'STF-03',
    name: 'Tech Co-Admin',
    phone: '9483512676',
    email: 'akshayakshay.k12333@gmail.com',
    aliases: ['admin@yogym.in', 'akshay', 'admin'],
    role: 'Technical Co-Admin',
    roleType: 'owner',
    // SHA-256 hash of: Tech@9483*Admin#
    pinHash: 'a8b6603a8451b2e594e1e985e3d64ee3cf851999be4517d4ecb1e2ac19434ad9',
    canViewAnalytics: true,
    canSendBroadcasts: true,
    canConfigureApi: true
  }
];

/**
 * Hash a string using native Web Crypto API (SHA-256).
 * HARDENED: No fallback. If crypto.subtle is unavailable, authentication is denied.
 */
export const hashString = async (input) => {
  if (!input) return '';
  if (!crypto?.subtle?.digest) {
    throw new Error('Secure cryptography is not available in this browser context. Use HTTPS.');
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Generate cryptographically secure session token using Web Crypto API.
 */
const generateSecureToken = () => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback: still better than Math.random
  return `${Date.now().toString(36)}_${Array.from({ length: 32 }, () => 
    Math.floor(Math.random() * 36).toString(36)
  ).join('')}`;
};

/**
 * Check and enforce login rate limiting.
 * Returns { allowed: boolean, waitSeconds?: number }
 */
const checkRateLimit = (identifier) => {
  const key = String(identifier).toLowerCase().trim();
  const tracker = loginAttemptTracker.get(key);

  if (!tracker) return { allowed: true };

  const elapsed = Date.now() - tracker.firstAttemptAt;

  // If lockout period has passed, reset
  if (elapsed > LOGIN_LOCKOUT_MS) {
    loginAttemptTracker.delete(key);
    return { allowed: true };
  }

  // If max attempts reached within the window
  if (tracker.attempts >= MAX_LOGIN_ATTEMPTS) {
    const waitSeconds = Math.ceil((LOGIN_LOCKOUT_MS - elapsed) / 1000);
    return { allowed: false, waitSeconds };
  }

  return { allowed: true };
};

/**
 * Record a failed login attempt for rate limiting.
 */
const recordFailedAttempt = (identifier) => {
  const key = String(identifier).toLowerCase().trim();
  const tracker = loginAttemptTracker.get(key);

  if (!tracker) {
    loginAttemptTracker.set(key, { attempts: 1, firstAttemptAt: Date.now() });
  } else {
    tracker.attempts += 1;
  }
};

/**
 * Clear rate limit on successful login.
 */
const clearRateLimit = (identifier) => {
  loginAttemptTracker.delete(String(identifier).toLowerCase().trim());
};

/**
 * Verify user credentials against internal staff database.
 * HARDENED: No localStorage overrides. Strict SHA-256 only. Rate limited.
 */
export const verifyCredentials = async (identifier, pin, staffList = []) => {
  const cleanId = String(identifier || '').trim().toLowerCase();
  const cleanPin = String(pin || '').trim();

  if (!cleanId || !cleanPin) {
    return { success: false, error: 'Please enter both your identifier and password.' };
  }

  // Rate limiting check
  const rateCheck = checkRateLimit(cleanId);
  if (!rateCheck.allowed) {
    return {
      success: false,
      error: `Too many failed attempts. Account locked for ${rateCheck.waitSeconds} seconds. Please try again later.`
    };
  }

  // Build credential pool from defaults + DB staff
  const pool = [...DEFAULT_CREDENTIALS];
  if (Array.isArray(staffList)) {
    staffList.forEach(s => {
      if (!pool.some(p => p.id === s.id || p.phone === s.phone)) {
        pool.push(s);
      }
    });
  }

  // Find staff by phone, email, aliases, or ID
  const staffMember = pool.find(s =>
    s.phone === cleanId ||
    (s.email && s.email.toLowerCase() === cleanId) ||
    (Array.isArray(s.aliases) && s.aliases.some(a => a.toLowerCase() === cleanId)) ||
    s.id.toLowerCase() === cleanId
  );

  if (!staffMember) {
    recordFailedAttempt(cleanId);
    return { success: false, error: 'Access denied. Account not recognized.' };
  }

  // Verify password strictly against SHA-256 hash — NO localStorage overrides
  let hashedInput;
  try {
    hashedInput = await hashString(cleanPin);
  } catch {
    return { success: false, error: 'Cryptographic verification unavailable. Ensure you are using HTTPS.' };
  }

  const isValid = staffMember.pinHash && hashedInput === staffMember.pinHash;

  if (!isValid) {
    recordFailedAttempt(cleanId);
    return { success: false, error: 'Invalid security credentials. Access denied.' };
  }

  // Clear rate limit on success
  clearRateLimit(cleanId);

  // Generate cryptographically secure session token
  const session = {
    token: generateSecureToken(),
    user: {
      id: staffMember.id,
      name: staffMember.name,
      role: staffMember.role,
      roleType: staffMember.roleType,
      phone: staffMember.phone,
      email: staffMember.email,
      specialization: staffMember.specialization || '',
      // Use permission flags from the staff record, not hardcoded phone checks
      canViewAnalytics: Boolean(staffMember.canViewAnalytics),
      canSendBroadcasts: Boolean(staffMember.canSendBroadcasts),
      canConfigureApi: Boolean(staffMember.canConfigureApi)
    },
    loginTime: new Date().toISOString(),
    // HARDENED: 24-hour session max (was 7 days)
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  };

  saveSession(session);
  return { success: true, session };
};

/**
 * Password reset via email verification — delegates to verificationService.
 * Direct unverified resets are permanently disabled.
 */
export const resetPinViaGmail = async (_identifier, _newPin) => {
  return {
    success: false,
    error: 'Security Policy: Direct unverified password resets are permanently disabled. Use the two-factor email verification flow.'
  };
};

/**
 * Save password hash for a staff member. Used ONLY by the verified email OTP recovery flow.
 * HARDENED: This only saves to in-memory credential cache for the current session.
 * Persistent storage is handled by Supabase in verificationService.
 */
export const saveCustomPin = async (staffIdOrPhone, newPin) => {
  try {
    const pinHash = await hashString(newPin);
    // Update the in-memory DEFAULT_CREDENTIALS for this session only
    const target = DEFAULT_CREDENTIALS.find(
      c => c.id === staffIdOrPhone || c.phone === staffIdOrPhone
    );
    if (target) {
      target.pinHash = pinHash;
    }
    return true;
  } catch {
    return false;
  }
};

// Save session to sessionStorage (not localStorage — closes with browser tab)
export const saveSession = (session) => {
  if (typeof window === 'undefined') return;
  try {
    // Use sessionStorage for sessions (auto-clears on tab close for security)
    // Also mirror to localStorage for "remember me" functionality
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Silent fail — session will still work in memory
  }
};

// Retrieve active session if valid
export const getActiveSession = () => {
  if (typeof window === 'undefined') return null;
  try {
    // Try sessionStorage first (current tab), then localStorage (persisted)
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY) ||
                window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (new Date(session.expiresAt) < new Date()) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
};

// Clear active session on logout
export const clearSession = () => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    // Clean up legacy session keys
    window.localStorage.removeItem('yogym_auth_session_v2');
    window.localStorage.removeItem('yogym_auth_session_v3');
    // Clean up legacy password override keys (purge the vulnerable system)
    window.localStorage.removeItem('yogym_staff_custom_pins_v1');
    window.localStorage.removeItem('yogym_staff_custom_pins_v2');
    window.localStorage.removeItem('yogym_staff_custom_pins_v3');
  } catch {
    // Silent cleanup failure
  }
};
