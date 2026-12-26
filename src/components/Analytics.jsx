import React, { useState } from 'react';
import { BarChart3, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { monthlyFigures, currentFigures, monthLabel } from '../lib/analytics';
import { PageHeader, CardTitle, Line } from './PageHeader';

const FIELDS = [['joined', 'Joined'], ['renewed', 'Renewed'], ['visits', 'Check-ins'], ['workouts', 'Workouts logged']];

const Stat = ({ value, label }) => (
  <div className="card">
    <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>{value}</div>
    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{label}</div>
  </div>
);

const Share = ({ label, value, total }) => (
  <div style={{ marginTop: '14px', fontSize: '13.5px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{label}</span><strong>{value} ({total ? Math.round((value / total) * 100) : 0}%)</strong></div>
    <div style={{ height: '8px', borderRadius: '4px', background: '#E2E8F0', marginTop: '5px', overflow: 'hidden' }}><div style={{ width: `${total ? (value / total) * 100 : 0}%`, height: '100%', background: '#2563EB' }} /></div>
  </div>
);

export const Analytics = () => {
  const { members, attendance, workouts, setSelectedMemberForDetail } = useApp();
  const [months, setMonths] = useState(6);
  const [field, setField] = useState('joined');
  const rows = monthlyFigures({ members, attendance, workouts }, months);
  const now = currentFigures({ members, attendance });
  const max = Math.max(1, ...rows.map(r => r[field]));
  const sum = (key) => rows.reduce((total, r) => total + r[key], 0);

  return (
    <div className="page-wrapper animate-fade-in">
      <PageHeader icon={BarChart3} title="Business Analytics" text="Counted from the records in this system.">
        <div className="no-print" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[1, 6, 12].map(n => <button key={n} aria-pressed={months === n} className={`btn ${months === n ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`} onClick={() => setMonths(n)}><span>{n === 1 ? 'This month' : `${n} months`}</span></button>)}
          <button className="btn btn-glass btn-sm" onClick={() => window.print()}><Printer size={14} /><span>Print or save PDF</span></button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '20px' }}>
        <Stat value={now.active} label="Active members now" />
        <Stat value={now.ended} label="Plans ended, not renewed" />
        <Stat value={sum('joined')} label={months === 1 ? 'Joined this month' : `Joined in ${months} months`} />
        <Stat value={sum('renewed')} label={months === 1 ? 'Renewed this month' : `Renewed in ${months} months`} />
      </div>

      {months > 1 && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <CardTitle>{FIELDS.find(f => f[0] === field)[1]} by month</CardTitle>
            <select className="form-select no-print" aria-label="Figure to show" style={{ width: 'auto' }} value={field} onChange={e => setField(e.target.value)}>{FIELDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </div>
          <div role="img" aria-label="Monthly chart. The table below has the same figures." style={{ display: 'flex', gap: '6px', alignItems: 'flex-end', height: '190px' }}>
            {rows.map(r => (
              <div key={r.key} title={`${monthLabel(r.key)}: ${r[field]}`} style={{ flex: 1, minWidth: 0, textAlign: 'center', fontSize: '12px', color: 'var(--text-secondary)' }}>
                {r[field]}
                <div style={{ height: `${(r[field] / max) * 135}px`, maxWidth: '44px', margin: '4px auto', borderRadius: '4px 4px 0 0', background: '#2563EB' }} />
                {monthLabel(r.key).split(' ')[0]}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4" style={{ alignItems: 'start' }}>
        <div className="card">
          <CardTitle>Month by month</CardTitle>
          <div className="table-container">
            <table className="table-custom">
              <thead><tr><th>Month</th>{FIELDS.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
              <tbody>{[...rows].reverse().map(r => <tr key={r.key}><td>{monthLabel(r.key)}</td>{FIELDS.map(([k]) => <td key={k}>{r[k]}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="card"><CardTitle>Active members by programme</CardTitle>{now.programs.map(([l, v]) => <Share key={l} label={l} value={v} total={now.active} />)}</div>
          <div className="card"><CardTitle>Active members by plan length</CardTitle>{now.plans.map(([l, v]) => <Share key={l} label={l} value={v} total={now.active} />)}</div>
          <div className="card">
            <CardTitle>Not seen for two weeks ({now.absent.length})</CardTitle>
            {now.absent.slice(0, 10).map(m => <Line key={m.id} label={m.name}><button className="btn btn-glass btn-sm no-print" onClick={() => setSelectedMemberForDetail(m)}><span>Open</span></button></Line>)}
            {!now.absent.length && <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>Every active member has been in recently.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
