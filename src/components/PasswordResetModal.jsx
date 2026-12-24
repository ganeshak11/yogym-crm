import React, { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { validatePasswordStrength } from '../lib/passwordValidation';

const inputStyle = {
  width: '100%', padding: '12px 14px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.2)',
  background: 'rgba(2, 6, 23, 0.6)', color: '#FFFFFF', fontSize: '14px', boxSizing: 'border-box'
};
const labelStyle = { display: 'block', fontSize: '13px', fontWeight: 600, color: '#CBD5E1', marginBottom: '14px' };
const buttonStyle = {
  width: '100%', padding: '12px', borderRadius: '12px', border: 'none', background: '#2563EB', color: '#FFFFFF',
  fontSize: '14px', fontWeight: 700, cursor: 'pointer'
};

const Panel = ({ title, onClose, children }) => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(2, 6, 23, 0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
    <div role="dialog" aria-modal="true" aria-label={title} style={{ width: '100%', maxWidth: '420px', background: '#0F172A', color: '#E2E8F0', borderRadius: '18px', border: '1px solid rgba(255, 255, 255, 0.12)', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', margin: 0, color: '#FFFFFF' }}>{title}</h2>
        {onClose && <button type="button" aria-label="Close" onClick={onClose} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}><X size={20} /></button>}
      </div>
      {children}
    </div>
  </div>
);

const Problem = ({ text }) => (text ? <p role="alert" style={{ color: '#FCA5A5', fontSize: '13px', margin: '0 0 14px' }}>{text}</p> : null);

const PasswordFields = ({ password, setPassword, repeat, setRepeat }) => (
  <>
    <label style={labelStyle}>New password
      <input type="password" autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} style={{ ...inputStyle, marginTop: '6px' }} />
    </label>
    <p style={{ fontSize: '12.5px', color: '#94A3B8', margin: '-6px 0 14px' }}>At least 8 characters, with a capital letter, a small letter, a number and a symbol.</p>
    <label style={labelStyle}>Repeat password
      <input type="password" autoComplete="new-password" required value={repeat} onChange={e => setRepeat(e.target.value)} style={{ ...inputStyle, marginTop: '6px' }} />
    </label>
  </>
);

const passwordProblem = (password, repeat) => {
  const check = validatePasswordStrength(password);
  if (!check.isValid) return check.errors[0] || 'Choose a stronger password.';
  return password === repeat ? '' : 'The two passwords do not match.';
};

const describe = (error) => (error.status === 429 ? 'Too many emails requested. Wait a few minutes and try again.' : error.message);

// mode 'reset' emails a link. mode 'first' creates the sign-in for a staff email the owner has added.
export const PasswordResetModal = ({ mode, onClose, initialEmail = '' }) => {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const first = mode === 'first';

  const submit = async (e) => {
    e.preventDefault();
    const problem = first ? passwordProblem(password, repeat) : '';
    if (problem) { setError(problem); return; }
    setBusy(true);
    setError('');
    const address = email.trim().toLowerCase();
    const back = window.location.origin;
    const { error: failed } = first
      ? await supabase.auth.signUp({ email: address, password, options: { emailRedirectTo: back } })
      : await supabase.auth.resetPasswordForEmail(address, { redirectTo: back });
    setBusy(false);
    if (failed) setError(describe(failed));
    else setSent(true);
  };

  return (
    <Panel title={first ? 'Create your password' : 'Reset password'} onClose={onClose}>
      {sent ? (
        <>
          <p style={{ fontSize: '14px', lineHeight: 1.5, marginTop: 0 }}>
            {first ? 'Check your email and open the link to confirm your address. Then sign in. If no email comes, you may already have a password, so try a reset.' : 'If this email has a sign-in, a reset link is on its way. Open it on this device to choose a new password.'}
          </p>
          <button type="button" onClick={onClose} style={buttonStyle}>Back to sign in</button>
        </>
      ) : (
        <form onSubmit={submit}>
          {first && <p style={{ fontSize: '13.5px', lineHeight: 1.5, marginTop: 0, color: '#CBD5E1' }}>Use the email the gym has for you, as staff or as a member. Other emails will not get in.</p>}
          <label style={labelStyle}>Email
            <input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} style={{ ...inputStyle, marginTop: '6px' }} />
          </label>
          {first && <PasswordFields {...{ password, setPassword, repeat, setRepeat }} />}
          <Problem text={error} />
          <button type="submit" disabled={busy} style={{ ...buttonStyle, opacity: busy ? 0.6 : 1 }}>{busy ? 'Please wait...' : first ? 'Create password' : 'Email me a reset link'}</button>
        </form>
      )}
    </Panel>
  );
};

// Shown after opening a reset or invite link.
export const SetPasswordPanel = ({ onDone }) => {
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const problem = passwordProblem(password, repeat);
    if (problem) { setError(problem); return; }
    setBusy(true);
    const { error: failed } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failed) setError(describe(failed));
    else onDone();
  };

  return (
    <Panel title="Choose a new password">
      <form onSubmit={submit}>
        <PasswordFields {...{ password, setPassword, repeat, setRepeat }} />
        <Problem text={error} />
        <button type="submit" disabled={busy} style={{ ...buttonStyle, opacity: busy ? 0.6 : 1 }}>{busy ? 'Saving...' : 'Save password'}</button>
      </form>
    </Panel>
  );
};
