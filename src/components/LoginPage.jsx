import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PasswordResetModal } from './PasswordResetModal';

export const LoginPage = () => {
  const { login, authError, isSupabaseConfigured } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState(null); // 'reset' | 'first'
  const message = error || authError || (isSupabaseConfigured ? '' : 'This app is not connected to its database yet.');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const result = await login(email, password, remember);
    if (!result.success) setError(result.error);
    setBusy(false);
  };

  return (
    <div className="login">
      <form className="card form" onSubmit={submit}>
        <img src="/yogym-logo.png" alt="Som YOGYM" />
        <h1>Sign in</h1>
        {message && <p className="error" role="alert">{message}</p>}
        <label>Email<input className="form-input" type="email" autoComplete="username" required autoFocus value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input className="form-input" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <label className="check"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />Show password</label>
        <label className="check"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />Stay signed in on this device</label>
        <button className="btn btn-glass-primary" disabled={busy || !isSupabaseConfigured}>{busy ? 'Signing in...' : 'Sign in'}</button>
        <button type="button" className="link" onClick={() => setMode('reset')}>Forgot password</button>
        <button type="button" className="link" onClick={() => setMode('first')}>First time here? Create your password</button>
      </form>
      {mode && <PasswordResetModal mode={mode} initialEmail={email} onClose={() => setMode(null)} />}
    </div>
  );
};
