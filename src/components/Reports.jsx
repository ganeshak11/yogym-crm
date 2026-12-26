import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { monthlyFigures, currentFigures, monthLabel } from '../lib/analytics';
import { checkInsByHour } from '../lib/workouts';
import { todayStr, addDays } from '../lib/membership';
import { BusyHoursChart } from './Charts';
import { PageHeader, CardTitle, Empty } from './PageHeader';

export const Reports = () => {
  const { members, attendance, workouts, setSelectedMemberForDetail: open } = useApp();
  const [months, setMonths] = useState(6);
  const rows = monthlyFigures({ members, attendance, workouts }, months);
  const now = currentFigures({ members, attendance });
  const recent = attendance.filter(a => a.date > addDays(todayStr(), -30));
  return (
    <>
      <PageHeader title="Reports"><button className="btn btn-glass no-print" onClick={() => window.print()}><Printer size={15} />Print or save PDF</button></PageHeader>
      <div className="stats">
        <div><b>{now.active}</b>active members</div>
        <div><b>{now.ended}</b>ended, not renewed</div>
        {now.programs.map(([name, n]) => <div key={name}><b>{n}</b>active in {name}</div>)}
      </div>
      <div className="cols">
        <div className="stack">
          <section className="card">
            <div className="row between"><CardTitle>Month by month</CardTitle>
              <select className="form-select small no-print" aria-label="Months to show" value={months} onChange={e => setMonths(Number(e.target.value))}><option value={6}>Last 6 months</option><option value={12}>Last 12 months</option></select></div>
            <div className="table-container"><table className="table-custom">
              <thead><tr><th>Month</th><th>Joined</th><th>Renewed</th><th>Visits</th><th>Workouts</th></tr></thead>
              <tbody>{[...rows].reverse().map(r => <tr key={r.key}><td>{monthLabel(r.key)}</td><td>{r.joined}</td><td>{r.renewed}</td><td>{r.visits}</td><td>{r.workouts}</td></tr>)}</tbody>
            </table></div>
          </section>
          <section className="card"><CardTitle>Busy hours, last 30 days</CardTitle>{recent.length ? <BusyHoursChart hours={checkInsByHour(recent)} /> : <Empty>No visits yet.</Empty>}</section>
        </div>
        <section className="card">
          <CardTitle>Not seen for two weeks</CardTitle>
          {now.absent.map(m => <div className="item" key={m.id}><button className="link" onClick={() => open(m)}>{m.name}</button><span className="muted">{m.program}</span></div>)}
          {!now.absent.length && <Empty>Every active member has been in recently.</Empty>}
        </section>
      </div>
    </>
  );
};
