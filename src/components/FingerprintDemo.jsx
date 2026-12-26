import React, { useState, useEffect } from 'react';
import { Fingerprint } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { entryProblem, todayStr, planStatus } from '../lib/membership';
import { Modal } from './PageHeader';

// Shows how a fingerprint machine would work. No machine or door is connected, but visits are saved.
export const FingerprintDemo = ({ onClose }) => {
  const { members, attendance, checkInMember, checkOutMember } = useApp();
  const [memberId, setMemberId] = useState('');
  const [state, setState] = useState(null); // null | 'scanning' | { open, text }

  useEffect(() => {
    if (!state || state === 'scanning') return;
    const timer = setTimeout(() => setState(null), 5000);
    return () => clearTimeout(timer);
  }, [state]);

  const scan = async (e) => {
    e.preventDefault();
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    setState('scanning');
    await new Promise(done => setTimeout(done, 700));
    const visit = attendance.find(a => a.memberId === member.id && a.date === todayStr());
    const problem = entryProblem(member);
    let result;
    // Someone already inside must always be able to leave.
    if (visit && !visit.checkedOutAt) result = await checkOutMember(visit) ? { open: true, text: `Goodbye ${member.name}. Checked out.` } : null;
    else if (problem) result = { open: false, text: `${member.name}: ${problem}` };
    else if (visit) result = { open: true, text: `Welcome back ${member.name}. Today's visit is already saved.` };
    else result = await checkInMember(member.id) ? { open: true, text: `Welcome ${member.name}. Checked in.` } : null;
    setState(result || { open: false, text: 'The visit could not be saved. Try again.' });
  };

  const scanning = state === 'scanning';
  const open = Boolean(state?.open);
  return (
    <Modal title="Fingerprint demo" onClose={onClose}>
      <p className="muted">No machine is connected. Pick a member to act as their finger. Visits are saved for real.</p>
      <div className={`door ${open ? 'open' : ''}`}>
        <div className="door-frame"><div className="door-leaf" /></div>
        <div className={`reader ${scanning ? 'busy' : open ? 'yes' : state ? 'no' : ''}`}><Fingerprint size={44} /></div>
      </div>
      <p role="status" className={`door-text tone-${scanning || !state ? 'idle' : open ? 'good' : 'bad'}`}>
        {scanning ? 'Reading...' : state ? `${open ? 'Door open.' : 'Door stays locked.'} ${state.text}` : 'Door locked. Waiting for a finger.'}
      </p>
      <form className="form" onSubmit={scan}>
        <label>Member at the door
          <select className="form-select" required value={memberId} onChange={e => { setMemberId(e.target.value); setState(null); }}>
            <option value="">Choose a member</option>
            {[...members].sort((a, b) => a.name.localeCompare(b.name)).map(m => <option key={m.id} value={m.id}>{m.name} ({planStatus(m).text.toLowerCase()})</option>)}
          </select>
        </label>
        <button className="btn btn-glass-primary" disabled={scanning}><Fingerprint size={17} />Scan finger</button>
      </form>
    </Modal>
  );
};
