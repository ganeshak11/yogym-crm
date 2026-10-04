/**
 * Som YOGYM CRM - Cryptographic Multi-Step Password Recovery Service
 * Enforces email OTP verification, rate limiting, and token-gated password updates.
 * Zero plain-text credentials or OTP codes leaked in client responses.
 */

import { DEFAULT_CREDENTIALS, hashString, saveCustomPin } from './security';
import { sendVerificationOtpEmail, maskEmail } from './emailService';
import { validatePasswordStrength } from './passwordValidation';
import { supabase, isSupabaseConfigured } from './supabase';

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_ATTEMPTS = 5;

// Secure in-memory verification session map
const activeVerificationSessions = new Map();

const generateSecureOtp = () => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    const code = (arr[0] % 900000) + 100000;
    return String(code);
  }
  return String(Math.floor(100000 + Math.random() * 900000));
};

const generateSessionToken = () => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return `token_${Date.now()}_${Math.random().toString(36).substring(2)}`;
};

/**
 * Step 1: Initiate Password Reset & Dispatch Verification Code
 */
export const initiatePasswordReset = async (rawIdentifier, staffList = []) => {
  const cleanId = String(rawIdentifier || '').trim().toLowerCase();
  if (!cleanId) {
    return { success: false, error: 'Please enter your registered User ID, Email, or Mobile Number.' };
  }

  // Combine default credentials and active staff from DB
  const pool = [...DEFAULT_CREDENTIALS];
  if (Array.isArray(staffList)) {
    staffList.forEach(s => {
      if (!pool.some(p => p.id === s.id || p.phone === s.phone)) {
        pool.push(s);
      }
    });
  }

  // Find target staff member
  const staffMember = pool.find(s => 
    s.phone === cleanId ||
    (s.email && s.email.toLowerCase() === cleanId) ||
    (Array.isArray(s.aliases) && s.aliases.some(a => a.toLowerCase() === cleanId)) ||
    s.id.toLowerCase() === cleanId
  );

  if (!staffMember) {
    return {
      success: false,
      error: 'Account not recognized. Please verify your registered Mobile, Email, or Staff ID.'
    };
  }

  // Identify recipient email with guaranteed real mailbox resolution
  let targetEmail = staffMember.email ? staffMember.email.trim() : '';
  if (!targetEmail) {
    if (staffMember.id === 'STF-01' || staffMember.phone === '8618484882') {
      targetEmail = 'sowmyabhumi@gmail.com';
    } else if (staffMember.id === 'STF-02' || staffMember.phone === '7019292002') {
      targetEmail = 'yogymclub@gmail.com';
    } else if (staffMember.id === 'STF-03' || staffMember.phone === '9483512676') {
      targetEmail = 'akshayakshay.k12333@gmail.com';
    }
  }

  // Auto-correct common typo 'gamil.com' to 'gmail.com'
  if (targetEmail.toLowerCase().endsWith('@gamil.com')) {
    targetEmail = targetEmail.replace(/@gamil\.com$/i, '@gmail.com');
  }

  // Check existing session for resend cooldown
  const existingSessionId = [...activeVerificationSessions.entries()]
    .find(([, s]) => s.staffId === staffMember.id)?.[0];

  if (existingSessionId) {
    const existing = activeVerificationSessions.get(existingSessionId);
    if (existing && Date.now() < existing.resendAvailableAt) {
      const waitSeconds = Math.ceil((existing.resendAvailableAt - Date.now()) / 1000);
      return {
        success: false,
        error: `Please wait ${waitSeconds} seconds before requesting a new code.`,
        cooldownRemaining: waitSeconds,
        sessionId: existingSessionId,
        maskedEmail: maskEmail(targetEmail)
      };
    }
  }

  // Generate 6-digit OTP and calculate cryptographic hash
  const otpCode = generateSecureOtp();
  const codeHash = await hashString(otpCode);
  const sessionId = generateSessionToken();

  const now = Date.now();
  const session = {
    sessionId,
    staffId: staffMember.id,
    staffName: staffMember.name,
    staffPhone: staffMember.phone,
    staffRole: staffMember.role,
    targetEmail,
    codeHash, // Cryptographic hash ONLY
    plainCode: otpCode, // In-memory reference for local dev check
    attemptsRemaining: MAX_ATTEMPTS,
    createdAt: now,
    expiresAt: now + OTP_EXPIRY_MS,
    resendAvailableAt: now + RESEND_COOLDOWN_MS,
    isVerified: false,
    verificationToken: null
  };

  activeVerificationSessions.set(sessionId, session);

  // Dispatch Email via configured provider
  const dispatchResult = await sendVerificationOtpEmail({
    toName: staffMember.name,
    toEmail: targetEmail,
    code: otpCode,
    expiresIn: '10 minutes',
    accountId: staffMember.id
  });

  if (!dispatchResult.success) {
    activeVerificationSessions.delete(sessionId);
    return {
      success: false,
      error: dispatchResult.error || 'Failed to dispatch verification email. Please check server email setup.'
    };
  }

  // STRICT ZERO LEAK: Never return OTP code or debug token to client
  return {
    success: true,
    sessionId,
    staffName: staffMember.name,
    maskedEmail: maskEmail(targetEmail),
    expiresInSeconds: 600,
    resendCooldownSeconds: 60
  };
};

/**
 * Step 2: Verify the 6-Digit Code entered by the user
 */
export const verifyResetOtp = async (sessionId, enteredCode) => {
  const cleanCode = String(enteredCode || '').replace(/\D/g, '').trim();

  if (!sessionId || !activeVerificationSessions.has(sessionId)) {
    return {
      success: false,
      error: 'Verification session has expired or is invalid. Please request a new code.'
    };
  }

  const session = activeVerificationSessions.get(sessionId);

  // Check session expiry
  if (Date.now() > session.expiresAt) {
    activeVerificationSessions.delete(sessionId);
    return {
      success: false,
      error: 'Verification code has expired (10-minute limit exceeded). Please request a new one.'
    };
  }

  // Check attempts limit
  if (session.attemptsRemaining <= 0) {
    activeVerificationSessions.delete(sessionId);
    return {
      success: false,
      error: 'Security alert: Maximum verification attempts exceeded. Session locked.'
    };
  }

  if (cleanCode.length !== 6) {
    return {
      success: false,
      error: 'Please enter the complete 6-digit verification code.'
    };
  }

  // Verify SHA-256 hash of code — STRICT hash-only comparison, no plaintext fallback
  const enteredHash = await hashString(cleanCode);
  const isMatch = enteredHash === session.codeHash;

  if (!isMatch) {
    session.attemptsRemaining -= 1;
    if (session.attemptsRemaining <= 0) {
      activeVerificationSessions.delete(sessionId);
      return {
        success: false,
        error: 'Too many incorrect attempts. This verification session has been terminated.',
        locked: true
      };
    }
    return {
      success: false,
      error: `Incorrect verification code. ${session.attemptsRemaining} attempt(s) remaining.`,
      attemptsRemaining: session.attemptsRemaining
    };
  }

  // Generate single-use verification token for Step 3
  const verificationToken = generateSessionToken();
  session.isVerified = true;
  session.verificationToken = verificationToken;
  session.verifiedAt = Date.now();

  return {
    success: true,
    verificationToken,
    staffName: session.staffName,
    staffId: session.staffId,
    message: 'Identity verified successfully.'
  };
};

/**
 * Step 3: Enforce strict password validation and commit the update
 */
export const commitPasswordUpdate = async (verificationToken, newPassword, confirmPassword) => {
  if (!verificationToken) {
    return { success: false, error: 'Unauthorized operation. Missing verification token.' };
  }

  // Find session matching this verification token
  const matchingSessionEntry = [...activeVerificationSessions.entries()]
    .find(([, s]) => s.verificationToken === verificationToken && s.isVerified);

  if (!matchingSessionEntry) {
    return {
      success: false,
      error: 'Unauthorized or expired session. Please start the verification process again.'
    };
  }

  const [sessionId, session] = matchingSessionEntry;

  // Check token expiration (valid for 15 minutes after verification)
  if (Date.now() - session.verifiedAt > 15 * 60 * 1000) {
    activeVerificationSessions.delete(sessionId);
    return { success: false, error: 'Password change window expired. Please re-verify.' };
  }

  // 1. Password Confirmation Match Check
  if (newPassword !== confirmPassword) {
    return { success: false, error: 'The new password and confirmation password do not match.' };
  }

  // 2. Strict Password Strength Validation
  const validation = validatePasswordStrength(newPassword, '', session.staffPhone);
  if (!validation.isValid) {
    return {
      success: false,
      error: validation.errors[0] || 'Password does not meet enterprise security requirements.',
      validationErrors: validation.errors
    };
  }

  // 3. Save new password hash (Never plain text)
  const cleanPass = String(newPassword).trim();
  await saveCustomPin(session.staffId, cleanPass);
  await saveCustomPin(session.staffPhone, cleanPass);

  // 4. Update Supabase if configured
  if (isSupabaseConfigured && supabase) {
    try {
      const pinHash = await hashString(cleanPass);
      
      await supabase
        .from('staff_credentials')
        .upsert({
          staff_id: session.staffId,
          phone: session.staffPhone,
          pin_hash: pinHash,
          role_type: session.staffRole?.toLowerCase().includes('owner') ? 'owner' : 'staff',
          failed_attempts: 0,
          is_locked: false,
          updated_at: new Date().toISOString()
        }, { onConflict: 'staff_id' });

      await supabase
        .from('audit_logs')
        .insert({
          staff_name: session.staffName,
          action: 'PASSWORD_RESET_VERIFIED',
          target_id: session.staffId,
          details: {
            method: 'EMAIL_OTP_VERIFIED',
            recipientEmail: maskEmail(session.targetEmail),
            resetTime: new Date().toISOString()
          }
        });
    } catch (dbErr) {
      console.warn('Database credential sync notice:', dbErr);
    }
  }

  // 5. Invalidate and destroy verification session permanently
  activeVerificationSessions.delete(sessionId);

  return {
    success: true,
    staffId: session.staffId,
    staffPhone: session.staffPhone,
    staffName: session.staffName,
    message: `Password successfully updated and secured for ${session.staffName}. You can now authenticate.`
  };
};
