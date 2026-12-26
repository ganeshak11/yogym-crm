import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { todayStr, phoneKey } from '../lib/membership';
import { PROGRAMS, PLANS, BATCHES } from '../data/initialData';
import { Modal } from './PageHeader';

const BLANK = { name: '', phone: '', program: 'Gym', planDuration: '1 Month', email: '', emergencyContact: '', gender: 'Not Specified', dateOfBirth: '', batchTime: BATCHES[0], trainerAssigned: 'Master Som', fitnessGoal: '', healthConditions: '', notes: '' };
const KEYS = [...Object.keys(BLANK), 'startDate', 'endDate'];

// Adds a member, or edits one when `member` is given.
export const MemberForm = ({ member, enquiry, onClose }) => {
  const { members, staff, addMember, updateMember, setEnquiryStage } = useApp();
  const [form, setForm] = useState(() => (member
    ? Object.fromEntries(KEYS.map(k => [k, member[k] || '']))
    : { ...BLANK, startDate: todayStr(), name: enquiry?.name || '', phone: enquiry?.phone || '', program: /Combo/.test(enquiry?.interest) ? 'Hybrid' : /Yoga/.test(enquiry?.interest) ? 'Yoga' : 'Gym' }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const field = (key) => ({ className: 'form-input', value: form[key], onChange: e => { setError(''); setForm({ ...form, [key]: e.target.value }); } });
  const options = (list, value) => [...new Set([...list, value])].filter(Boolean).map(x => <option key={x}>{x}</option>);

  const submit = async (e) => {
    e.preventDefault();
    const phone = phoneKey(form.phone);
    const twin = members.find(m => m.id !== member?.id && phoneKey(m.phone) === phone);
    const email = form.email.trim().toLowerCase();
    const sameEmail = email && members.find(m => m.id !== member?.id && (m.email || '').toLowerCase() === email);
    if (!form.name.trim()) return setError('Enter a name.');
    if (!/^\d{10}$/.test(phone)) return setError('Enter a 10-digit phone number.');
    if (twin) return setError(`${twin.name} already has this phone number.`);
    if (sameEmail) return setError(`${sameEmail.name} already has this email. Each member needs their own.`);
    if (member && form.endDate < form.startDate) return setError('The end date must be after the start date.');
    setBusy(true);
    const data = { ...form, name: form.name.trim(), phone, email };
    const ok = member ? await updateMember(member.id, data) : await addMember(data);
    if (ok && enquiry) await setEnquiryStage(enquiry.id, 'Joined');
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <Modal title={member ? `Edit ${member.name}` : 'Add member'} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Full name<input required autoFocus {...field('name')} /></label>
        <label>Phone<input type="tel" required {...field('phone')} /></label>
        <div className="two">
          <label>Programme<select {...field('program')}>{PROGRAMS.map(p => <option key={p} value={p}>{p === 'Hybrid' ? 'Hybrid (gym and yoga)' : p}</option>)}</select></label>
          <label>Plan<select {...field('planDuration')}>{PLANS.map(p => <option key={p.duration} value={p.duration}>{p.duration}{form.program === 'Gym' ? `, ${p.gymPrice}` : ''}</option>)}</select></label>
          <label>Starts on<input type="date" required {...field('startDate')} /></label>
          {member && <label>Ends on<input type="date" required {...field('endDate')} /></label>}
        </div>
        <details open={Boolean(member)}>
          <summary>More details (optional)</summary>
          <div className="form">
            <label>Email, so they can use the member app<input type="email" {...field('email')} /></label>
            <div className="two">
              <label>Batch<select {...field('batchTime')}>{options(BATCHES, form.batchTime)}</select></label>
              <label>Trainer<select {...field('trainerAssigned')}>{options(['Master Som', ...staff.map(s => s.name)], form.trainerAssigned)}</select></label>
              <label>Date of birth<input type="date" max={todayStr()} {...field('dateOfBirth')} /></label>
              <label>Gender<select {...field('gender')}>{options(['Not Specified', 'Female', 'Male', 'Other'], form.gender)}</select></label>
            </div>
            <label>Emergency contact<input {...field('emergencyContact')} /></label>
            <label>Health or injuries<input {...field('healthConditions')} /></label>
            <label>Goal<input {...field('fitnessGoal')} /></label>
            <label>Notes for staff<input {...field('notes')} /></label>
          </div>
        </details>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-glass-primary" disabled={busy}>{busy ? 'Saving...' : member ? 'Save changes' : 'Add member'}</button>
      </form>
    </Modal>
  );
};
