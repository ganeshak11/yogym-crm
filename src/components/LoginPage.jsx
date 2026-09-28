import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Shield, 
  Lock, 
  Phone, 
  ArrowRight, 
  Eye, 
  EyeOff, 
  Zap, 
  MapPin, 
  AlertCircle
} from 'lucide-react';

export const LoginPage = () => {
  const { login, systemConfig } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!identifier.trim()) {
      setErrorMessage('Please enter your registered staff phone number or email.');
      return;
    }
    if (!pin.trim()) {
      setErrorMessage('Please enter your 4-digit security PIN.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const result = await login(identifier.trim(), pin.trim(), rememberMe);
      if (!result.success) {
        setErrorMessage(result.error || 'Authentication failed. Please check your credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Login encountered an unexpected error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (phoneVal, pinVal) => {
    setIdentifier(phoneVal);
    setPin(pinVal);
    setErrorMessage('');
    setIsLoading(true);
    try {
      await login(phoneVal, pinVal, true);
    } catch (err) {
      setErrorMessage(err.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      style={{
        minHeight: '100vh',
        width: '100%',
        background: 'radial-gradient(ellipse at top center, #1E293B 0%, #0F172A 50%, #020617 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 16px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Ambient background glow accents */}
      <div 
        style={{
          position: 'absolute',
          top: '-10%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '550px',
          height: '550px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37, 99, 235, 0.18) 0%, rgba(37, 99, 235, 0) 70%)',
          pointerEvents: 'none'
        }}
      />
      <div 
        style={{
          position: 'absolute',
          bottom: '-15%',
          right: '-10%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(217, 119, 6, 0.12) 0%, rgba(217, 119, 6, 0) 70%)',
          pointerEvents: 'none'
        }}
      />

      <div 
        style={{
          width: '100%',
          maxWidth: '460px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '24px',
          padding: '36px 32px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          position: 'relative',
          zIndex: 10
        }}
        className="animate-fade-in"
      >
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '10px 18px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              marginBottom: '16px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)'
            }}
          >
            <img 
              src={systemConfig.logoUrl} 
              alt="Som YOGYM Logo" 
              style={{
                height: '48px',
                objectFit: 'contain',
                borderRadius: '8px'
              }}
            />
          </div>

          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.02em', margin: 0 }}>
            Som YOGYM CRM
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '6px', color: '#94A3B8', fontSize: '13px' }}>
            <MapPin size={13} color="#60A5FA" />
            <span>The Bench Of Fitness • Mysuru Studio</span>
          </div>
          <div 
            style={{
              display: 'inline-block',
              marginTop: '10px',
              fontSize: '11px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#38BDF8',
              background: 'rgba(56, 189, 248, 0.12)',
              padding: '4px 10px',
              borderRadius: '999px',
              border: '1px solid rgba(56, 189, 248, 0.25)'
            }}
          >
            🔒 Authorized Staff & Coach Terminal
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div 
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '12px',
              padding: '12px 14px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              color: '#FCA5A5',
              fontSize: '13px'
            }}
          >
            <AlertCircle size={18} color="#EF4444" style={{ flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Phone / Email Input */}
          <div style={{ marginBottom: '18px' }}>
            <label 
              style={{ 
                display: 'block', 
                fontSize: '12.5px', 
                fontWeight: '700', 
                color: '#CBD5E1', 
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.04em'
              }}
            >
              Registered Mobile / Email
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
                <Phone size={17} />
              </div>
              <input 
                type="text"
                autoFocus
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                placeholder="e.g. 8618484882 or som@yogym.in"
                style={{
                  width: '100%',
                  background: 'rgba(30, 41, 59, 0.7)',
                  border: '1.5px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  padding: '13px 14px 13px 44px',
                  color: '#FFFFFF',
                  fontSize: '14.5px',
                  outline: 'none',
                  transition: 'all 0.2s',
                  boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)'
                }}
                onFocus={e => e.target.style.borderColor = '#3B82F6'}
                onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)'}
              />
            </div>
          </div>

          {/* Security PIN Input */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label 
                style={{ 
                  fontSize: '12.5px', 
                  fontWeight: '700', 
                  color: '#CBD5E1', 
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}
              >
                Security PIN
              </label>
              <span style={{ fontSize: '11px', color: '#64748B' }}>
                Default: 1008 (Owner) / 2024 (Staff)
              </span>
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
                <Lock size={17} />
              </div>
              <input 
                type={showPin ? 'text' : 'password'}
                maxLength={10}
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="Enter 4-digit PIN"
                style={{
                  width: '100%',
                  background: 'rgba(30, 41, 59, 0.7)',
                  border: '1.5px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  padding: '13px 44px 13px 44px',
                  color: '#FFFFFF',
                  fontSize: '15px',
                  letterSpacing: showPin ? 'normal' : '0.25em',
                  outline: 'none',
                  transition: 'all 0.2s',
                  boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)'
                }}
                onFocus={e => e.target.style.borderColor = '#3B82F6'}
                onBlur={e => e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)'}
              />
              <button 
                type="button"
                onClick={() => setShowPin(!showPin)}
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                {showPin ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#94A3B8' }}>
              <input 
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                style={{ accentColor: '#2563EB', width: '16px', height: '16px', borderRadius: '4px', cursor: 'pointer' }}
              />
              <span>Remember login on this tablet / phone</span>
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
              fontSize: '15px',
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
            <span>{isLoading ? 'Verifying Credentials...' : 'Unlock CRM Dashboard'}</span>
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Quick Demo Login Shortcut Section */}
        <div style={{ marginTop: '28px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '20px' }}>
          <div style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'center', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <Zap size={13} color="#F59E0B" />
            <span>1-Tap Instant Login for Testing</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleQuickLogin('8618484882', '1008')}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '10px',
                padding: '9px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '12.5px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px' }}>👑</span>
                <span style={{ fontWeight: '700' }}>Master Som (Owner / Head Coach)</span>
              </div>
              <span style={{ fontSize: '11px', color: '#93C5FD', fontFamily: 'monospace' }}>PIN: 1008</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('9900223344', '2024')}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '10px',
                padding: '9px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '12.5px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px' }}>📋</span>
                <span style={{ fontWeight: '700' }}>Front Desk Reception (Sneha Patel)</span>
              </div>
              <span style={{ fontSize: '11px', color: '#93C5FD', fontFamily: 'monospace' }}>PIN: 2024</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('9845011998', '2024')}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '10px',
                padding: '9px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '12.5px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '14px' }}>💪</span>
                <span style={{ fontWeight: '700' }}>Strength Trainer (Vikram Rao)</span>
              </div>
              <span style={{ fontSize: '11px', color: '#93C5FD', fontFamily: 'monospace' }}>PIN: 2024</span>
            </button>
          </div>
        </div>

        {/* Security Footer Guarantee */}
        <div 
          style={{ 
            marginTop: '22px', 
            textAlign: 'center', 
            fontSize: '11.5px', 
            color: '#64748B', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '6px' 
          }}
        >
          <Shield size={13} color="#22C55E" />
          <span>PostgreSQL TLS Encrypted • Zero-Payment CRM Protection</span>
        </div>
      </div>
    </div>
  );
};
