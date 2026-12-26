import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useApp, formatDateWord } from '../context/AppContext';
import { planStatus, phoneKey, todayStr } from '../lib/membership';
import { PROGRAMS } from '../data/initialData';
import { PageHeader, PlanBadge, Empty } from './PageHeader';

const GROUPS = [['', 'Everyone'], ['good', 'Active'], ['soon', 'Ending within 7 days'], ['bad', 'Ended'], ['idle', 'Frozen or not started']];

const download = (rows) => {
  // A leading = + - or @ would run as a formula in Excel.
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const lines = [['ID', 'Name', 'Phone', 'Email', 'Programme', 'Plan', 'Start', 'End', 'Status'],
    ...rows.map(m => [m.id, m.name, m.phone, m.email, m.program, m.planDuration, m.startDate, m.endDate, planStatus(m).text])];
  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `yogym-members-${todayStr()}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const Members = () => {
  const { members, setSelectedMemberForDetail: open } = useApp();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [program, setProgram] = useState('');
  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const rows = members.filter(m => (!group || planStatus(m).tone === group) && (!program || m.program === program)
    && (!q || m.name.toLowerCase().includes(q) || (digits && phoneKey(m.phone).includes(digits)))).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <PageHeader title="Members"><button className="btn btn-glass" disabled={!rows.length} onClick={() => download(rows)}><Download size={15} />Download list</button></PageHeader>
      <div className="card">
        <div className="filters">
          <input className="form-input" aria-label="Search members" placeholder="Name or phone number" value={query} onChange={e => setQuery(e.target.value)} />
          <select className="form-select" aria-label="Plan status" value={group} onChange={e => setGroup(e.target.value)}>{GROUPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <select className="form-select" aria-label="Programme" value={program} onChange={e => setProgram(e.target.value)}><option value="">All programmes</option>{PROGRAMS.map(p => <option key={p}>{p}</option>)}</select>
        </div>
        <p className="muted">{rows.length} {rows.length === 1 ? 'member' : 'members'}</p>
        {rows.length > 0 && (
          <div className="table-container"><table className="table-custom">
            <thead><tr><th>Name</th><th>Phone</th><th>Plan</th><th>Valid until</th><th>Status</th></tr></thead>
            <tbody>{rows.map(m => <tr key={m.id}><td><button className="link" onClick={() => open(m)}>{m.name}</button></td><td>{m.phone}</td><td>{m.program}, {m.planDuration.toLowerCase()}</td><td>{formatDateWord(m.endDate)}</td><td><PlanBadge member={m} /></td></tr>)}</tbody>
          </table></div>
        )}
        {!members.length && <Empty>No members yet. Press Add member at the top to add the first one.</Empty>}
      </div>
    </>
  );
};
