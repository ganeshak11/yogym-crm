import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Dumbbell, 
  Flame, 
  Activity, 
  Trophy, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  Lock,
  ArrowRight
} from 'lucide-react';
import { PasswordResetModal } from './PasswordResetModal';

export const LoginPage = () => {
  const { login, authError, isSupabaseConfigured } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Password Reset Modal state
  const [passwordMode, setPasswordMode] = useState(null); // 'reset' | 'first'

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!identifier.trim()) {
      setErrorMessage('Please enter your email.');
      return;
    }
    if (!password.trim()) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const result = await login(identifier, password, rememberMe);
      if (!result.success) {
        setErrorMessage(result.error || 'Authentication rejected. Invalid credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'System encountered an unexpected authentication issue.');
    } finally {
      setIsLoading(false);
    }
  };

  const shownError = errorMessage || authError || (isSupabaseConfigured ? '' : 'This app is not connected to its database yet. Add the Supabase keys, then reload.');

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
          background: 'radial-gradient(circle, rgba(30, 58, 138, 0.18) 0%, rgba(15, 23, 42, 0) 70%)',
          pointerEvents: 'none'
        }}
      />

      <div 
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'rgba(15, 23, 42, 0.85)',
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
        {/* Fitness Gym Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div 
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
              position: 'relative'
            }}
          >
            <img 
              src="/yogym-logo.png" 
              alt="Som YOGYM Logo" 
              style={{
                height: '72px',
                objectFit: 'contain',
                filter: 'drop-shadow(0 10px 25px rgba(37, 99, 235, 0.45))',
                background: '#FFFFFF',
                padding: '6px 16px',
                borderRadius: '16px',
                border: '1.5px solid rgba(255, 255, 255, 0.2)'
              }}
            />
          </div>

          <h1 style={{ fontSize: '21px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.02em', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <Dumbbell size={22} color="#38BDF8" />
            <span>Som YOGYM CRM</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#94A3B8', marginTop: '6px', marginBottom: '12px', fontWeight: '500' }}>
            The Bench Of Fitness • Studio Management Terminal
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
              color: '#F59E0B',
              background: 'rgba(245, 158, 11, 0.1)',
              padding: '4px 12px',
              borderRadius: '999px',
              border: '1px solid rgba(245, 158, 11, 0.3)'
            }}
          >
            <Flame size={12} color="#F59E0B" />
            <span>Official Gym Desk Gateway</span>
          </div>
        </div>

        {/* Error Alert */}
        {shownError && (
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
            <span role="alert">{shownError}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Identifier Input with Gym Dumbbell Icon */}
          <div style={{ marginBottom: '18px' }}>
            <label 
              style={{ 
                display: 'flex', 
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px', 
                fontWeight: '700', 
                color: '#CBD5E1', 
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.04em'
              }}
            >
              <Dumbbell size={13} color="#60A5FA" />
              <span>Email</span>
            </label>
            <div style={{ position: 'relative' }}>
              <div 
                style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: '#60A5FA' 
                }}
              >
                <Dumbbell size={16} />
              </div>
              <input 
                type="email"
                autoComplete="username"
                aria-label="Email"
                autoFocus
                value={identifier}
                onChange={e => { setIdentifier(e.target.value); setErrorMessage(''); }}
                placeholder="you@example.com"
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

          {/* Password Input with Activity Icon */}
          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label 
                style={{ 
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px', 
                  fontWeight: '700', 
                  color: '#CBD5E1', 
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}
              >
                <Activity size={13} color="#34D399" />
                <span>Password</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setErrorMessage('');
                  setPasswordMode('reset');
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
                <Flame size={12} color="#F59E0B" />
                <span>Forgot password</span>
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <div 
                style={{ 
                  position: 'absolute', 
                  left: '14px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: '#34D399' 
                }}
              >
                <Lock size={16} />
              </div>
              <input 
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setErrorMessage(''); }}
                autoComplete="current-password"
                aria-label="Password"
                placeholder="Your password"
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
              <span>Stay signed in on this device</span>
            </label>
          </div>

          {/* Submit Button with Gym Dumbbell */}
          <button
            type="submit"
            disabled={isLoading || !isSupabaseConfigured}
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
            <Dumbbell size={18} />
            <span>{isLoading ? 'Signing in...' : 'Sign in'}</span>
            {!isLoading && <ArrowRight size={17} />}
          </button>
          <button type="button" disabled={!isSupabaseConfigured} onClick={() => setPasswordMode('first')} style={{ width: '100%', marginTop: '12px', background: 'none', border: 'none', color: '#93C5FD', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            First time here? Create your password
          </button>
        </form>

        {/* Fitness Gym Footer */}
        <div style={{ marginTop: '22px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '6px',
              fontSize: '11px', 
              color: '#94A3B8',
              marginBottom: '8px'
            }}
          >
            <Flame size={13} color="#F59E0B" />
            <span>Som YOGYM • The Bench Of Fitness • Mysuru Flagship</span>
          </div>

          <div 
            style={{ 
              textAlign: 'center', 
              fontSize: '10.5px', 
              color: '#64748B', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '6px' 
            }}
          >
            <Trophy size={12} color="#F59E0B" />
            <span>Strength & Yoga Subscription Operations Terminal</span>
          </div>
        </div>
      </div>

      {passwordMode && <PasswordResetModal mode={passwordMode} initialEmail={identifier} onClose={() => setPasswordMode(null)} />}
    </div>
  );
};
