import React, { useState, useEffect, useRef } from 'react';
import { 
  KeyRound, 
  Mail, 
  Lock, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  X, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  Check, 
  Clock
} from 'lucide-react';
import { 
  initiatePasswordReset, 
  verifyResetOtp, 
  commitPasswordUpdate 
} from '../lib/verificationService';
import { validatePasswordStrength } from '../lib/passwordValidation';

export const PasswordResetModal = ({ 
  isOpen, 
  onClose, 
  initialIdentifier = '',
  staffList = [],
  onSuccess
}) => {
  // Current step: 1 (Identity), 2 (OTP), 3 (New Password), 4 (Success)
  const [step, setStep] = useState(1);
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1 Output / Step 2 State
  const [sessionId, setSessionId] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [staffName, setStaffName] = useState('');

  // OTP Digits (6 individual boxes)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const otpInputRefs = useRef([]);

  // Timers
  const [expiresSeconds, setExpiresSeconds] = useState(600);
  const [resendCooldown, setResendCooldown] = useState(60);

  // Step 3 State
  const [verificationToken, setVerificationToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Real-time password strength calculation
  const passwordStrength = validatePasswordStrength(newPassword);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setIdentifier(initialIdentifier || '');
      setErrorMessage('');
      setLoading(false);
      setSessionId('');
      setOtpDigits(['', '', '', '', '', '']);
      setNewPassword('');
      setConfirmPassword('');
    }
  }, [isOpen, initialIdentifier]);

  // Expiry & Cooldown countdown timer
  useEffect(() => {
    if (step !== 2) return;

    const timer = setInterval(() => {
      setExpiresSeconds(prev => (prev > 0 ? prev - 1 : 0));
      setResendCooldown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [step]);

  if (!isOpen) return null;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // STEP 1: Handle Send Verification Code
  const handleInitiateReset = async (e) => {
    e?.preventDefault();
    setErrorMessage('');

    if (!identifier.trim()) {
      setErrorMessage('Please enter your registered User ID, Mobile number, or Email.');
      return;
    }

    setLoading(true);
    try {
      const res = await initiatePasswordReset(identifier.trim(), staffList);
      if (!res.success) {
        setErrorMessage(res.error || 'Failed to dispatch verification code.');
        if (res.cooldownRemaining) {
          setResendCooldown(res.cooldownRemaining);
          if (res.sessionId) {
            setSessionId(res.sessionId);
            setMaskedEmail(res.maskedEmail || '');
            setStep(2);
          }
        }
      } else {
        setSessionId(res.sessionId);
        setMaskedEmail(res.maskedEmail);
        setStaffName(res.staffName);
        setExpiresSeconds(600);
        setResendCooldown(60);
        setOtpDigits(['', '', '', '', '', '']);
        setStep(2);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error communicating with security service.');
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Handle Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setErrorMessage('');
    setLoading(true);
    try {
      const res = await initiatePasswordReset(identifier.trim(), staffList);
      if (res.success) {
        setSessionId(res.sessionId);
        setMaskedEmail(res.maskedEmail);
        setExpiresSeconds(600);
        setResendCooldown(60);
        setOtpDigits(['', '', '', '', '', '']);
      } else {
        setErrorMessage(res.error || 'Unable to resend code at this time.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Resend request failed.');
    } finally {
      setLoading(false);
    }
  };

  // OTP Input handlers
  const handleOtpChange = (index, value) => {
    const val = value.replace(/\D/g, '');
    const newDigits = [...otpDigits];

    if (val.length > 1) {
      const pasted = val.slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasted[i] || '';
      }
      setOtpDigits(newDigits);
      const nextIndex = Math.min(pasted.length, 5);
      otpInputRefs.current[nextIndex]?.focus();
      return;
    }

    newDigits[index] = val ? val[val.length - 1] : '';
    setOtpDigits(newDigits);
    setErrorMessage('');

    if (val && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handlePasteOtp = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pastedData) return;
    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pastedData[i] || '';
    }
    setOtpDigits(newDigits);
    const focusIdx = Math.min(pastedData.length, 5);
    otpInputRefs.current[focusIdx]?.focus();
  };

  // STEP 2: Verify Entered Code
  const handleVerifyOtp = async (e) => {
    e?.preventDefault();
    const fullCode = otpDigits.join('');
    if (fullCode.length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      const res = await verifyResetOtp(sessionId, fullCode);
      if (!res.success) {
        setErrorMessage(res.error || 'Invalid verification code.');
      } else {
        setVerificationToken(res.verificationToken);
        setStep(3);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Verification service failed.');
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: Commit New Password
  const handleCommitNewPassword = async (e) => {
    e?.preventDefault();
    setErrorMessage('');

    if (!passwordStrength.isValid) {
      setErrorMessage(passwordStrength.errors[0] || 'Password does not meet enterprise security requirements.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('The passwords entered do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await commitPasswordUpdate(verificationToken, newPassword, confirmPassword);
      if (!res.success) {
        setErrorMessage(res.error || 'Password update rejected.');
      } else {
        setStep(4);
        if (onSuccess) {
          onSuccess({
            identifier: identifier.trim(),
            newPassword
          });
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'System failed to finalize password update.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 9999999
      }}
    >
      <div 
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#0F172A',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: '24px',
          padding: '28px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.95)',
          color: '#FFFFFF',
          position: 'relative'
        }}
        className="animate-fade-in"
      >
        {/* Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div 
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '12px',
                background: 'rgba(37, 99, 235, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#60A5FA',
                border: '1px solid rgba(59, 130, 246, 0.3)'
              }}
            >
              <KeyRound size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '800', margin: 0, color: '#FFFFFF' }}>
                Secure Password Verification
              </h3>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                Two-factor email authenticated recovery
              </div>
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '6px' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Step Progress Indicators */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '22px' }}>
          {[
            { num: 1, label: 'Identity' },
            { num: 2, label: 'Email OTP' },
            { num: 3, label: 'New Password' }
          ].map((s, idx) => {
            const isActive = step === s.num;
            const isCompleted = step > s.num;
            return (
              <React.Fragment key={s.num}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
                  <div 
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      background: isCompleted ? '#10B981' : isActive ? '#2563EB' : 'rgba(255, 255, 255, 0.1)',
                      color: '#FFFFFF',
                      fontSize: '11px',
                      fontWeight: '800',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {isCompleted ? <Check size={12} strokeWidth={3} /> : s.num}
                  </div>
                  <span 
                    style={{ 
                      fontSize: '11px', 
                      fontWeight: isActive ? '700' : '500', 
                      color: isActive ? '#FFFFFF' : isCompleted ? '#10B981' : '#64748B',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < 2 && (
                  <div 
                    style={{ 
                      flex: 0.5, 
                      height: '2px', 
                      background: isCompleted ? '#10B981' : 'rgba(255, 255, 255, 0.1)' 
                    }} 
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div 
            style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: '12px',
              padding: '10px 14px',
              marginBottom: '16px',
              color: '#FCA5A5',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px'
            }}
          >
            <AlertCircle size={15} color="#EF4444" style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: ACCOUNT IDENTIFICATION */}
        {step === 1 && (
          <form onSubmit={handleInitiateReset}>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#CBD5E1', marginBottom: '6px', letterSpacing: '0.04em' }}>
                Registered User ID / Corporate Email / Phone
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#64748B" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  type="text"
                  required
                  autoFocus
                  value={identifier}
                  onChange={e => { setIdentifier(e.target.value); setErrorMessage(''); }}
                  placeholder="e.g. som@yogym.in or 8618484882 or STF-01"
                  style={{
                    width: '100%',
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1.5px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '12px',
                    padding: '12px 14px 12px 42px',
                    color: '#FFFFFF',
                    fontSize: '13.5px',
                    outline: 'none'
                  }}
                  onFocus={e => e.target.style.borderColor = '#3B82F6'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)'}
                />
              </div>
              <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '6px', lineHeight: '1.4' }}>
                Enter your internal credentials. A 6-digit cryptographic verification code will be dispatched to your registered corporate email.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  flex: 1,
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  padding: '12px',
                  color: '#94A3B8',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{
                  flex: 2,
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '800',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.4)'
                }}
              >
                <span>{loading ? 'Dispatching Verification...' : 'Send Verification Code'}</span>
                {!loading && <ArrowRight size={15} />}
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: 6-DIGIT EMAIL VERIFICATION OTP ENTRY */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <div style={{ textAlign: 'center', marginBottom: '22px' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#FFFFFF', marginBottom: '4px' }}>
                Verify Your Registered Email
              </div>
              <div style={{ fontSize: '12px', color: '#94A3B8', lineHeight: '1.4' }}>
                A 6-digit verification code has been dispatched to
              </div>
              <div style={{ fontSize: '13px', fontWeight: '800', color: '#38BDF8', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                {maskedEmail}
              </div>
            </div>

            {/* 6 Digit Inputs */}
            <div 
              style={{ 
                display: 'flex', 
                gap: '8px', 
                justifyContent: 'center', 
                marginBottom: '18px' 
              }}
              onPaste={handlePasteOtp}
            >
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={el => otpInputRefs.current[index] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  autoFocus={index === 0}
                  onChange={e => handleOtpChange(index, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(index, e)}
                  style={{
                    width: '46px',
                    height: '52px',
                    textAlign: 'center',
                    fontSize: '22px',
                    fontWeight: '800',
                    fontFamily: 'var(--font-mono)',
                    color: '#FFFFFF',
                    background: 'rgba(30, 41, 59, 0.9)',
                    border: digit ? '2px solid #3B82F6' : '1.5px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '12px',
                    outline: 'none',
                    boxShadow: digit ? '0 0 12px rgba(59, 130, 246, 0.3)' : 'none'
                  }}
                />
              ))}
            </div>

            {/* Expiry and Resend Controls */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px', fontSize: '11.5px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: expiresSeconds < 60 ? '#EF4444' : '#94A3B8' }}>
                <Clock size={13} />
                <span>Expires in: <strong>{formatTime(expiresSeconds)}</strong></span>
              </div>

              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={handleResendOtp}
                style={{
                  background: 'none',
                  border: 'none',
                  color: resendCooldown > 0 ? '#64748B' : '#60A5FA',
                  fontWeight: '700',
                  cursor: resendCooldown > 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: 0
                }}
              >
                <RefreshCw size={12} className={loading ? 'spin' : ''} />
                <span>{resendCooldown > 0 ? `Resend (${resendCooldown}s)` : 'Resend Code'}</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setStep(1)}
                style={{
                  flex: 1,
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  padding: '12px',
                  color: '#94A3B8',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <ArrowLeft size={14} />
                <span>Change Account</span>
              </button>
              <button
                type="submit"
                disabled={loading || otpDigits.join('').length !== 6}
                style={{
                  flex: 2,
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '800',
                  cursor: (loading || otpDigits.join('').length !== 6) ? 'not-allowed' : 'pointer',
                  opacity: otpDigits.join('').length === 6 ? 1 : 0.6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <span>{loading ? 'Verifying Code...' : 'Verify & Proceed'}</span>
                {!loading && <ArrowRight size={15} />}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: CREATE NEW PASSWORD WITH STRICT VALIDATION */}
        {step === 3 && (
          <form onSubmit={handleCommitNewPassword}>
            <div 
              style={{
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                borderRadius: '12px',
                padding: '10px 14px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
                color: '#86EFAC'
              }}
            >
              <ShieldCheck size={16} color="#10B981" />
              <span>Identity Verified for <strong>{staffName || 'Authorized Staff'}</strong></span>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#CBD5E1', marginBottom: '6px' }}>
                New Security Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#64748B" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={newPassword}
                  onChange={e => { setNewPassword(e.target.value); setErrorMessage(''); }}
                  placeholder="Enter strong password"
                  style={{
                    width: '100%',
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '10px',
                    padding: '10px 38px 10px 36px',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#64748B',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Real-time Strength Meter */}
            {newPassword && (
              <div style={{ marginBottom: '14px', background: 'rgba(15, 23, 42, 0.6)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', fontSize: '11px' }}>
                  <span style={{ color: '#94A3B8' }}>Security Strength:</span>
                  <span style={{ fontWeight: '800', color: passwordStrength.color }}>{passwordStrength.label}</span>
                </div>
                <div style={{ display: 'flex', gap: '4px', height: '4px', marginBottom: '8px' }}>
                  {[1, 2, 3, 4].map(idx => (
                    <div 
                      key={idx}
                      style={{
                        flex: 1,
                        borderRadius: '2px',
                        background: idx <= passwordStrength.score ? passwordStrength.color : 'rgba(255, 255, 255, 0.1)'
                      }}
                    />
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '10.5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordStrength.checks.minLength ? '#10B981' : '#64748B' }}>
                    <Check size={11} strokeWidth={passwordStrength.checks.minLength ? 3 : 1} />
                    <span>Min 8 characters</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordStrength.checks.hasUpper ? '#10B981' : '#64748B' }}>
                    <Check size={11} strokeWidth={passwordStrength.checks.hasUpper ? 3 : 1} />
                    <span>Uppercase (A-Z)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordStrength.checks.hasLower ? '#10B981' : '#64748B' }}>
                    <Check size={11} strokeWidth={passwordStrength.checks.hasLower ? 3 : 1} />
                    <span>Lowercase (a-z)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordStrength.checks.hasNumber ? '#10B981' : '#64748B' }}>
                    <Check size={11} strokeWidth={passwordStrength.checks.hasNumber ? 3 : 1} />
                    <span>Number (0-9)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: passwordStrength.checks.hasSpecial ? '#10B981' : '#64748B', gridColumn: 'span 2' }}>
                    <Check size={11} strokeWidth={passwordStrength.checks.hasSpecial ? 3 : 1} />
                    <span>Special symbol (!@#$%^&* etc.)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Confirm Password Input */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#CBD5E1', marginBottom: '6px' }}>
                Confirm New Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#64748B" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={e => { setConfirmPassword(e.target.value); setErrorMessage(''); }}
                  placeholder="Re-enter new password"
                  style={{
                    width: '100%',
                    background: 'rgba(30, 41, 59, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '10px',
                    padding: '10px 38px 10px 36px',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#64748B',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {confirmPassword && (
                <div style={{ fontSize: '11px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px', color: newPassword === confirmPassword ? '#10B981' : '#EF4444' }}>
                  {newPassword === confirmPassword ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                  <span>{newPassword === confirmPassword ? 'Passwords match' : 'Passwords do not match'}</span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  flex: 1,
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  padding: '12px',
                  color: '#94A3B8',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !passwordStrength.isValid || newPassword !== confirmPassword}
                style={{
                  flex: 2,
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '800',
                  cursor: (loading || !passwordStrength.isValid || newPassword !== confirmPassword) ? 'not-allowed' : 'pointer',
                  opacity: (passwordStrength.isValid && newPassword === confirmPassword) ? 1 : 0.6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 20px -4px rgba(16, 185, 129, 0.4)'
                }}
              >
                <span>{loading ? 'Securing Credentials...' : 'Save & Secure Password'}</span>
                {!loading && <ShieldCheck size={16} />}
              </button>
            </div>
          </form>
        )}

        {/* STEP 4: SUCCESS CONFIRMATION */}
        {step === 4 && (
          <div style={{ textAlign: 'center', padding: '12px 0' }} className="animate-fade-in">
            <div 
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.2)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
                marginBottom: '16px',
                border: '1.5px solid rgba(16, 185, 129, 0.4)'
              }}
            >
              <CheckCircle2 size={32} />
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#FFFFFF', margin: '0 0 8px 0' }}>
              Security Credentials Updated!
            </h3>
            <p style={{ fontSize: '13px', color: '#94A3B8', margin: '0 0 20px 0', lineHeight: '1.5' }}>
              Your password has been successfully verified, encrypted with SHA-256, and updated in the system. You can now authenticate with your new credentials.
            </p>

            <button
              type="button"
              onClick={onClose}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                color: '#FFFFFF',
                fontSize: '13.5px',
                fontWeight: '800',
                cursor: 'pointer'
              }}
            >
              Continue to Login Terminal
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
