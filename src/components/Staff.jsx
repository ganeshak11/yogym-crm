import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { phoneKey } from '../lib/membership';
import { PageHeader, Modal } from './PageHeader';

const AddStaff = ({ onClose }) => {
  const { staff, addStaff } = useApp();
  const [form, setForm] = useState({ name: '', role: '', phone: '', email: '', roleType: 'staff' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const field = (key) => ({ className: 'form-input', required: true, value: form[key], onChange: e => { setError(''); setForm({ ...form, [key]: e.target.value }); } });
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Enter a name.');
    if (!/^\d{10}$/.test(phoneKey(form.phone))) return setError('Enter a 10-digit phone number.');
    if (staff.some(s => s.email === form.email.trim().toLowerCase())) return setError('Someone on the staff list already has this email.');
    setBusy(true);
    const ok = await addStaff({ ...form, phone: phoneKey(form.phone) });
    setBusy(false);
    if (ok) onClose();
  };
  return (
    <Modal title="Add staff" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Full name<input {...field('name')} /></label>
        <label>Job<input placeholder="Front desk, gym coach..." {...field('role')} /></label>
        <label>Phone<input type="tel" {...field('phone')} /></label>
        <label>Email they will sign in with<input type="email" {...field('email')} /></label>
        <label>Access<select {...field('roleType')}><option value="staff">Staff: everything except Reports, Staff and deleting members</option><option value="owner">Owner: everything</option></select></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-glass-primary" disabled={busy}>{busy ? 'Saving...' : 'Add staff'}</button>
      </form>
    </Modal>
  );
};

export const Staff = () => {
  const { staff, currentUser, removeStaff } = useApp();
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Staff"><button className="btn btn-glass-primary" onClick={() => setAdding(true)}><Plus size={16} />Add staff</button></PageHeader>
      <div className="card">
        {staff.map(s => (
          <div className="item" key={s.id}>
            <div><strong>{s.name}</strong> <span className="badge tone-idle">{s.roleType === 'owner' ? 'Owner' : 'Staff'}</span><div className="muted">{s.role}, {s.phone}</div><div className="muted">{s.email || 'No email, cannot sign in'}</div></div>
            {s.id !== currentUser.id && <button className="link danger" onClick={() => { if (window.confirm(`Remove ${s.name}? They will lose access at once.`)) removeStaff(s.id); }}>Remove</button>}
          </div>
        ))}
      </div>
      {adding && <AddStaff onClose={() => setAdding(false)} />}
    </>
  );
};
