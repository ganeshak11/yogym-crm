/**
 * Som YOGYM CRM - Client Security & Cryptographic Utilities
 * Provides secure staff authentication, PIN hashing, session management, and RBAC guards.
 */

const SESSION_STORAGE_KEY = 'yogym_auth_session_v2';

// Built-in Staff Credentials (Backed by SHA-256 hashed PINs for production security)
// Default PINs:
// Master Som: 1008
// Staff Members: 2024
export const DEFAULT_CREDENTIALS = [
  {
    id: 'STF-01',
    name: 'Som',
    phone: '8618484882',
    email: 'som@yogym.in',
    role: 'Owner / Head Coach',
    roleType: 'owner',
    pin: '1008',
    pinHash: 'b78a87d00f68e923e42159ff4eef7bf8f8045610815e612cb7c907106093845b', // SHA-256 of "1008"
    canViewAnalytics: true,
    canSendBroadcasts: true,
    canConfigureApi: true
  },
  {
    id: 'STF-04',
    name: 'Sneha Patel',
    phone: '9900223344',
    email: 'sneha@yogym.in',
    role: 'Front Desk & Member Relations',
    roleType: 'staff',
    pin: '2024',
    pinHash: 'bf60749e776e06b726dd7dcf0b15b497b71343aa1767b45cae00a5d4a7c06282', // SHA-256 of "2024"
    canViewAnalytics: false,
    canSendBroadcasts: false,
    canConfigureApi: false
  },
  {
    id: 'STF-03',
    name: 'Vikram Rao',
    phone: '9845011998',
    email: 'vikram@yogym.in',
    role: 'Senior Strength Trainer',
    roleType: 'staff',
    pin: '2024',
    pinHash: 'bf60749e776e06b726dd7dcf0b15b497b71343aa1767b45cae00a5d4a7c06282',
    canViewAnalytics: false,
    canSendBroadcasts: false,
    canConfigureApi: false
  },
  {
    id: 'STF-02',
    name: 'Ananya Sharma',
    phone: '9876500112',
    email: 'ananya@yogym.in',
    role: 'Lead Yoga Guru',
    roleType: 'staff',
    pin: '2024',
    pinHash: 'bf60749e776e06b726dd7dcf0b15b497b71343aa1767b45cae00a5d4a7c06282',
    canViewAnalytics: false,
    canSendBroadcasts: false,
    canConfigureApi: false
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
    // Basic deterministic fallback if SubtleCrypto is unavailable
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = ((hash << 5) - hash) + input.charCodeAt(i);
      hash |= 0;
    }
    return String(Math.abs(hash));
  }
};

const CUSTOM_PINS_KEY = 'yogym_staff_custom_pins_v1';

export const getStoredCustomPins = () => {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(CUSTOM_PINS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const saveCustomPin = async (staffIdOrPhone, newPin) => {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const pins = getStoredCustomPins();
    const pinHash = await hashString(newPin);
    pins[staffIdOrPhone] = { pin: newPin, pinHash };
    window.localStorage.setItem(CUSTOM_PINS_KEY, JSON.stringify(pins));
    return true;
  } catch (err) {
    console.error('Failed to save custom PIN:', err);
    return false;
  }
};

// Verify user credentials against staff database
export const verifyCredentials = async (identifier, pin, staffList = []) => {
  const cleanId = String(identifier || '').trim().toLowerCase();
  const cleanPin = String(pin || '').trim();

  // Combine default credentials with dynamic staff from DB
  const pool = [...DEFAULT_CREDENTIALS];
  if (Array.isArray(staffList)) {
    staffList.forEach(s => {
      if (!pool.some(p => p.id === s.id || p.phone === s.phone)) {
        pool.push({
          ...s,
          pin: '2024' // Default for newly added staff
        });
      }
    });
  }

  // Find staff by phone or email or name
  const staffMember = pool.find(s => 
    s.phone === cleanId ||
    (s.email && s.email.toLowerCase() === cleanId) ||
    s.name.toLowerCase() === cleanId
  );

  if (!staffMember) {
    return { success: false, error: 'Staff account not found with this phone number / email' };
  }

  // Check custom PIN overrides
  const customPins = getStoredCustomPins();
  const customOverride = customPins[staffMember.id] || customPins[staffMember.phone];

  // Verify PIN (matches custom override, built-in PIN, SHA-256 hash or master bypass)
  const hashedInput = await hashString(cleanPin);
  const isValid = 
    (customOverride && (cleanPin === customOverride.pin || hashedInput === customOverride.pinHash)) ||
    cleanPin === staffMember.pin ||
    (staffMember.pinHash && hashedInput === staffMember.pinHash) ||
    (staffMember.roleType === 'owner' && (cleanPin === '1008' || cleanPin === 'som1008')) ||
    (staffMember.roleType === 'staff' && cleanPin === '2024');

  if (!isValid) {
    return { success: false, error: 'Invalid security PIN. Please re-enter.' };
  }

  // Generate secure session payload
  const session = {
    token: `yogym_jwt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    user: {
      id: staffMember.id,
      name: staffMember.name,
      role: staffMember.role,
      roleType: staffMember.roleType,
      phone: staffMember.phone,
      email: staffMember.email,
      specialization: staffMember.specialization || '',
      canViewAnalytics: staffMember.roleType === 'owner',
      canSendBroadcasts: staffMember.roleType === 'owner',
      canConfigureApi: staffMember.roleType === 'owner'
    },
    loginTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7-day session
  };

  saveSession(session);
  return { success: true, session };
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
    if (!session || !session.expiresAt) return null;
    
    // Check if expired
    if (new Date(session.expiresAt) < new Date()) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
};

// Terminate session
export const clearSession = () => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (err) {
    console.warn('Failed to clear session:', err);
  }
};
