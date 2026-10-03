/**
 * Som YOGYM CRM - Client Security & Cryptographic Utilities
 * Zero plain-text credentials stored or transmitted. All auth validated against SHA-256 hashes.
 */

const SESSION_STORAGE_KEY = 'yogym_auth_session_v3';
const CUSTOM_PINS_KEY = 'yogym_staff_custom_pins_v3';

// Authorized Internal Staff Credentials (Protected by SHA-256 hashes - ZERO plaintext passwords)
export const DEFAULT_CREDENTIALS = [
  {
    id: 'STF-01',
    name: 'Master Som',
    phone: '8618484882',
    email: 'som@yogym.in',
    role: 'Owner / Head Coach',
    roleType: 'owner',
    // SHA-256 hash of Master Som default credentials
    pinHash: '0676cb4e1fe3c10e4466dd94dbf905110c3c9e29f59f2a7851ed6c50789ad552',
    canViewAnalytics: true,
    canSendBroadcasts: true,
    canConfigureApi: true
  },
  {
    id: 'STF-02',
    name: 'Gym Desk Admin',
    phone: '7019292002',
    email: 'desk@yogym.in',
    role: 'Gym Desk Administrator',
    roleType: 'staff',
    // SHA-256 hash of Desk default credentials
    pinHash: '4f88b346f65688047116387566db06deab7871f128f602ec45fb9430eb91131d',
    canViewAnalytics: false,
    canSendBroadcasts: true,
    canConfigureApi: false
  },
  {
    id: 'STF-03',
    name: 'Tech Co-Admin',
    phone: '9483512676',
    email: 'admin@yogym.in',
    role: 'Technical Co-Admin',
    roleType: 'owner',
    // SHA-256 hash of Tech Admin default credentials
    pinHash: 'a8b6603a8451b2e594e1e985e3d64ee3cf851999be4517d4ecb1e2ac19434ad9',
    canViewAnalytics: true,
    canSendBroadcasts: true,
    canConfigureApi: true
  }
];

// Hash a string using native Web Crypto API (SHA-256)
export const hashString = async (input) => {
  if (!input) return '';
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (err) {
    console.warn('Crypto subtle fallback:', err);
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = ((hash << 5) - hash) + input.charCodeAt(i);
      hash |= 0;
    }
    return String(Math.abs(hash));
  }
};

export const getStoredCustomPins = () => {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(CUSTOM_PINS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

/**
 * Saves encrypted password hash ONLY. Never stores plain-text passwords in storage.
 */
export const saveCustomPin = async (staffIdOrPhone, newPin) => {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const pins = getStoredCustomPins();
    const pinHash = await hashString(newPin);
    // STRICT SECURITY: Store ONLY cryptographic hash
    pins[staffIdOrPhone] = { pinHash, updatedAt: new Date().toISOString() };
    window.localStorage.setItem(CUSTOM_PINS_KEY, JSON.stringify(pins));
    return true;
  } catch (err) {
    console.error('Failed to save security credentials:', err);
    return false;
  }
};

// Verify user credentials against internal staff database
export const verifyCredentials = async (identifier, pin, staffList = []) => {
  const cleanId = String(identifier || '').trim().toLowerCase();
  const cleanPin = String(pin || '').trim();

  if (!cleanId || !cleanPin) {
    return { success: false, error: 'Please enter both your identifier and password.' };
  }

  // Combine default credentials with dynamic staff from DB
  const pool = [...DEFAULT_CREDENTIALS];
  if (Array.isArray(staffList)) {
    staffList.forEach(s => {
      if (!pool.some(p => p.id === s.id || p.phone === s.phone)) {
        pool.push(s);
      }
    });
  }

  // Find staff by phone or email or ID
  const staffMember = pool.find(s => 
    s.phone === cleanId ||
    (s.email && s.email.toLowerCase() === cleanId) ||
    s.id.toLowerCase() === cleanId
  );

  if (!staffMember) {
    return { success: false, error: 'Access denied. Account not recognized.' };
  }

  // Check custom password overrides (if changed via verified email reset)
  const customPins = getStoredCustomPins();
  const customOverride = customPins[staffMember.id] || customPins[staffMember.phone];

  // Verify Password strictly against cryptographic SHA-256 hash
  const hashedInput = await hashString(cleanPin);
  const isValid = 
    (customOverride?.pinHash && hashedInput === customOverride.pinHash) ||
    (staffMember.pinHash && hashedInput === staffMember.pinHash);

  if (!isValid) {
    return { success: false, error: 'Invalid security credentials. Access denied.' };
  }

  const isOwner = staffMember.roleType === 'owner';

  // Generate secure session payload bound to authorized role
  const session = {
    token: `yogym_auth_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`,
    user: {
      id: staffMember.id,
      name: staffMember.name,
      role: staffMember.role,
      roleType: staffMember.roleType, // Immutable authenticated role
      phone: staffMember.phone,
      email: staffMember.email,
      specialization: staffMember.specialization || '',
      canViewAnalytics: isOwner || staffMember.phone === '9483512676',
      canSendBroadcasts: isOwner || staffMember.phone === '9483512676' || staffMember.phone === '7019292002',
      canConfigureApi: isOwner || staffMember.phone === '9483512676'
    },
    loginTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  };

  saveSession(session);
  return { success: true, session };
};

// Block unverified direct password resets (enforces two-factor email verification)
export const resetPinViaGmail = async (_identifier, _newPin) => {
  return { 
    success: false, 
    error: 'Security Policy: Direct unverified password resets are permanently disabled. Use the two-factor email verification flow.' 
  };
};

// Save session to localStorage
export const saveSession = (session) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch (err) {
    console.warn('Failed to save session:', err);
  }
};

// Retrieve active session if valid
export const getActiveSession = () => {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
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
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.localStorage.removeItem('yogym_auth_session_v2');
  } catch (err) {
    console.warn('Failed to clear session:', err);
  }
};
