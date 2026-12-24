import React, { useState, useEffect } from 'react';
import { Fingerprint } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { entryProblem, todayStr } from '../lib/membership';
import { PageHeader, CardTitle } from './PageHeader';

// A preview only. No fingerprint machine or lock is connected.
export const Door = () => {
  const { members, attendance, checkInMember } = useApp();
  const [memberId, setMemberId] = useState('');
  const [result, setResult] = useState(null);
  const [log, setLog] = useState([]);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 5000);
    return () => clearTimeout(timer);
  }, [result]);

  const scan = async (e) => {
    e.preventDefault();
    const member = members.find(m => m.id === memberId);
    if (!member) return;
    const inToday = attendance.some(a => a.memberId === member.id && a.date === todayStr());
    let reason = entryProblem(member);
    if (!reason && !inToday && !await checkInMember(member.id, null, false)) reason = 'The check-in could not be saved.';
    const entry = { id: Date.now(), name: member.name, open: !reason, text: reason || (inToday ? 'Already checked in today.' : 'Checked in.') };
    setResult(entry);
    setLog(prev => [entry, ...prev].slice(0, 6));
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <PageHeader icon={Fingerprint} title="Automatic Door" text="Preview of a future phase. No machine is connected, but the scan uses the real entry rule and records a real check-in." />
      <div className="grid grid-cols-2 gap-4" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className={`door ${result?.open ? 'door-open' : ''}`}><div className="door-frame"><div className="door-leaf" /></div></div>
          <div role="status" style={{ marginTop: '14px', padding: '12px 16px', borderRadius: '10px', background: !result ? '#F1F5F9' : result.open ? '#F0FDF4' : '#FEF2F2', color: !result ? '#334155' : result.open ? '#15803D' : '#B91C1C', fontWeight: '600', fontSize: '14px' }}>
            {result ? `${result.open ? 'Door open' : 'Door stays locked'}. ${result.name}: ${result.text}` : 'Door locked. Waiting for a scan.'}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <form className="card" onSubmit={scan}>
            <CardTitle>Simulate a fingerprint scan</CardTitle>
            <label className="form-group form-label">Member at the door
              <select className="form-select" required value={memberId} onChange={e => setMemberId(e.target.value)}>
                <option value="">Choose a member</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <button className="btn btn-glass-primary"><Fingerprint size={16} /><span>Scan fingerprint</span></button>
          </form>
          <div className="card">
            <CardTitle>Recent scans</CardTitle>
            {log.map(l => <div key={l.id} style={{ padding: '8px 0', borderTop: '1px solid #E2E8F0', fontSize: '13.5px' }}><strong>{l.name}</strong>: {l.open ? 'opened' : 'refused'}. {l.text}</div>)}
            {!log.length && <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>No scans yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
