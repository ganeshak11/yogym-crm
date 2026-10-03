import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Shield, 
  Lock, 
  User, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Mail,
  X
} from 'lucide-react';
import { resetPinViaGmail } from '../lib/security';

export const LoginPage = () => {
  const { login } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Reset Credentials modal state
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!identifier.trim()) {
      setErrorMessage('Please enter your authorized user ID or mobile number.');
      return;
    }
    if (!password.trim()) {
      setErrorMessage('Please enter your security password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const result = await login(identifier.trim(), password.trim(), rememberMe);
      if (!result.success) {
        setErrorMessage(result.error || 'Authentication rejected. Invalid credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'System encountered an unexpected authentication issue.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetError('');

    if (!resetIdentifier.trim()) {
      setResetError('Please enter your registered user ID, email, or mobile.');
      return;
    }
    if (!resetNewPass.trim() || resetNewPass.trim().length < 6) {
      setResetError('Security password must be at least 6 characters long.');
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      setResetError('The two password entries do not match.');
      return;
    }

    setResetLoading(true);
    try {
      const res = await resetPinViaGmail(resetIdentifier.trim(), resetNewPass.trim());
      if (!res.success) {
        setResetError(res.error || 'Unable to update password for this account.');
      } else {
        setSuccessMessage('Password successfully updated. You may now authenticate with your new credentials.');
        setIdentifier(resetIdentifier.trim());
        setPassword(resetNewPass.trim());
        setShowResetModal(false);
        setResetIdentifier('');
        setResetNewPass('');
        setResetConfirmPass('');
      }
    } catch (err) {
      setResetError(err.message || 'Password update failed.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div 
      style={{
        minHeight: '100vh',
        width: '100%',
        background: 'radial-gradient(ellipse at top center, #0F172A 0%, #090D16 50%, #020617 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Discreet ambient background glow */}
      <div 
        style={{
          position: 'absolute',
          top: '-15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(30, 58, 138, 0.15) 0%, rgba(15, 23, 42, 0) 70%)',
          pointerEvents: 'none'
        }}
      />

      <div 
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(15, 23, 42, 0.82)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '24px',
          padding: '36px 28px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
          position: 'relative',
          zIndex: 10
        }}
        className="animate-fade-in"
      >
        {/* Discreet Enterprise Header (No Owner or Staff identities leaked) */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div 
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.2) 0%, rgba(30, 58, 138, 0.1) 100%)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)'
            }}
          >
            <Shield size={26} color="#60A5FA" />
          </div>

          <h1 style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.02em', margin: 0 }}>
            Internal Management Terminal
          </h1>
          <p style={{ fontSize: '12.5px', color: '#94A3B8', marginTop: '6px', marginBottom: '12px' }}>
            Restricted Enterprise Gateway • Authorized Access Only
          </p>

          <div 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#38BDF8',
              background: 'rgba(56, 189, 248, 0.08)',
              padding: '4px 12px',
              borderRadius: '999px',
              border: '1px solid rgba(56, 189, 248, 0.2)'
            }}
          >
            <Lock size={11} />
            <span>Encrypted Session Terminal</span>
          </div>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div 
            style={{
              background: 'rgba(34, 197, 94, 0.12)',
              border: '1px solid rgba(34, 197, 94, 0.35)',
              borderRadius: '12px',
              padding: '12px 14px',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              color: '#86EFAC',
              fontSize: '12.5px'
            }}
          >
            <CheckCircle2 size={16} color="#22C55E" style={{ flexShrink: 0 }} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div 
            style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: '12px',
              padding: '12px 14px',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              color: '#FCA5A5',
              fontSize: '12.5px'
            }}
          >
            <AlertCircle size={16} color="#EF4444" style={{ flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Anonymous Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Identifier Input */}
          <div style={{ marginBottom: '18px' }}>
            <label 
              style={{ 
                display: 'block', 
                fontSize: '12px', 
                fontWeight: '700', 
                color: '#CBD5E1', 
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.04em'
              }}
            >
              Authorized ID or Mobile
            </label>
            <div style={{ position: 'relative' }}>
              <div 
                style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: '#64748B' 
                }}
              >
                <User size={16} />
              </div>
              <input 
                type="text"
                autoFocus
                value={identifier}
                onChange={e => { setIdentifier(e.target.value); setErrorMessage(''); }}
                placeholder="Enter internal ID or registered contact"
                style={{
                  width: '100%',
                  background: 'rgba(30, 41, 59, 0.6)',
                  border: '1.5px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '12px 14px 12px 42px',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'all 0.2s',
                  boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.25)'
                }}
                onFocus={e => e.target.style.borderColor = '#3B82F6'}
                onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
              />
            </div>
          </div>

          {/* Password Input */}
          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label 
                style={{ 
                  fontSize: '12px', 
                  fontWeight: '700', 
                  color: '#CBD5E1', 
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}
              >
                Security Password
              </label>

              <button
                type="button"
                onClick={() => {
                  setResetIdentifier(identifier || '');
                  setResetError('');
                  setShowResetModal(true);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#60A5FA',
                  fontSize: '11px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '2px 4px'
                }}
              >
                <KeyRound size={12} />
                <span>Reset Credentials</span>
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <div 
                style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: '#64748B' 
                }}
              >
                <Lock size={16} />
              </div>
              <input 
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setErrorMessage(''); }}
                placeholder="Enter password"
                style={{
                  width: '100%',
                  background: 'rgba(30, 41, 59, 0.6)',
                  border: '1.5px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '12px 42px 12px 42px',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'all 0.2s',
                  boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.25)'
                }}
                onFocus={e => e.target.style.borderColor = '#3B82F6'}
                onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Remember Workstation */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', color: '#94A3B8' }}>
              <input 
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                style={{ accentColor: '#2563EB', width: '15px', height: '15px', borderRadius: '4px', cursor: 'pointer' }}
              />
              <span>Remember session on this workstation</span>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '12px',
              padding: '14px',
              fontSize: '14.5px',
              fontWeight: '800',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.45)',
              transition: 'all 0.2s'
            }}
          >
            <span>{isLoading ? 'Verifying Authorization...' : 'Authenticate & Enter'}</span>
            {!isLoading && <ArrowRight size={17} />}
          </button>
        </form>

        {/* Security Footer */}
        <div 
          style={{ 
            marginTop: '24px', 
            textAlign: 'center', 
            fontSize: '11px', 
            color: '#64748B', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '6px' 
          }}
        >
          <Shield size={12} color="#22C55E" />
          <span>TLS 256-Bit Encrypted Internal Connection • Confidential</span>
        </div>
      </div>

      {/* DISCREET RECOVERY MODAL */}
      {showResetModal && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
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
              maxWidth: '420px',
              background: '#0F172A',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.85)',
              color: '#FFFFFF'
            }}
            className="animate-fade-in"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60A5FA' }}>
                  <KeyRound size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: '15.5px', fontWeight: '800', margin: 0, color: '#FFFFFF' }}>
                    Internal Credential Recovery
                  </h3>
                  <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                    Configure security password for registered account
                  </div>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowResetModal(false)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            {resetError && (
              <div 
                style={{
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  marginBottom: '14px',
                  color: '#FCA5A5',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <AlertCircle size={14} color="#EF4444" style={{ flexShrink: 0 }} />
                <span>{resetError}</span>
              </div>
            )}

            <form onSubmit={handleResetSubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#CBD5E1', marginBottom: '6px' }}>
                  Registered ID / Corporate Contact
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} color="#64748B" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="text"
                    required
                    value={resetIdentifier}
                    onChange={e => setResetIdentifier(e.target.value)}
                    placeholder="Enter registered account identifier"
                    style={{
                      width: '100%',
                      background: 'rgba(30, 41, 59, 0.8)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '10px 12px 10px 38px',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#CBD5E1', marginBottom: '6px' }}>
                  New Security Password (Min 6 Characters)
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} color="#64748B" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="password"
                    required
                    value={resetNewPass}
                    onChange={e => setResetNewPass(e.target.value)}
                    placeholder="Enter strong password"
                    style={{
                      width: '100%',
                      background: 'rgba(30, 41, 59, 0.8)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '10px 12px 10px 38px',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: '#CBD5E1', marginBottom: '6px' }}>
                  Confirm Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} color="#64748B" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="password"
                    required
                    value={resetConfirmPass}
                    onChange={e => setResetConfirmPass(e.target.value)}
                    placeholder="Re-enter password"
                    style={{
                      width: '100%',
                      background: 'rgba(30, 41, 59, 0.8)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '10px 12px 10px 38px',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  style={{
                    flex: 1,
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '10px',
                    padding: '10px',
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
                  disabled={resetLoading}
                  style={{
                    flex: 2,
                    background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '10px',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: '800',
                    cursor: resetLoading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {resetLoading ? 'Updating...' : 'Save & Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
