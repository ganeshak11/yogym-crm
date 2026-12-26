import React, { useState } from 'react';
import { Modal } from './PageHeader';
import { supabase } from '../lib/supabase';
import { validatePasswordStrength } from '../lib/passwordValidation';

const Problem = ({ text }) => (text ? <p className="error" role="alert">{text}</p> : null);

const PasswordFields = ({ password, setPassword, repeat, setRepeat }) => (
  <>
    <label>New password
      <input type="password" autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} className="form-input" />
    </label>
    <p className="muted">At least 8 characters, with a capital letter, a small letter, a number and a symbol.</p>
    <label>Repeat password
      <input type="password" autoComplete="new-password" required value={repeat} onChange={e => setRepeat(e.target.value)} className="form-input" />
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
    <Modal title={first ? 'Create your password' : 'Reset password'} onClose={onClose}>
      {sent ? (
        <>
          <p className="muted">
            {first ? 'Check your email and open the link to confirm your address. Then sign in. If no email comes, you may already have a password, so try a reset.' : 'If this email has a sign-in, a reset link is on its way. Open it on this device to choose a new password.'}
          </p>
          <button type="button" onClick={onClose} className="btn btn-glass-primary">Back to sign in</button>
        </>
      ) : (
        <form className="form" onSubmit={submit}>
          {first && <p className="muted">Use the email the gym has for you, as staff or as a member. Other emails will not get in.</p>}
          <label>Email
            <input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className="form-input" />
          </label>
          {first && <PasswordFields {...{ password, setPassword, repeat, setRepeat }} />}
          <Problem text={error} />
          <button type="submit" disabled={busy} className="btn btn-glass-primary">{busy ? 'Please wait...' : first ? 'Create password' : 'Email me a reset link'}</button>
        </form>
      )}
    </Modal>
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
    <Modal title="Choose a new password" onClose={() => {}}>
      <form className="form" onSubmit={submit}>
        <PasswordFields {...{ password, setPassword, repeat, setRepeat }} />
        <Problem text={error} />
        <button type="submit" disabled={busy} className="btn btn-glass-primary">{busy ? 'Saving...' : 'Save password'}</button>
      </form>
    </Modal>
  );
};
