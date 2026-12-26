import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { todayStr } from '../lib/membership';
import { sessionLength } from '../lib/workouts';
import { PageHeader, Empty } from './PageHeader';

export const Visits = () => {
  const { attendance, members, removeCheckIn, setSelectedMemberForDetail: open } = useApp();
  const today = todayStr();
  const [date, setDate] = useState(today);
  const rows = attendance.filter(a => a.date === date);
  return (
    <>
      <PageHeader title="Visits"><input className="form-input" type="date" aria-label="Day to show" max={today} value={date} onChange={e => setDate(e.target.value || today)} /></PageHeader>
      <div className="card">
        <p className="muted">{rows.length} {rows.length === 1 ? 'visit' : 'visits'}</p>
        {rows.length ? (
          <div className="table-container"><table className="table-custom">
            <thead><tr><th>Name</th><th>In</th><th>Time spent</th><th>Days in a row</th><th /></tr></thead>
            <tbody>{rows.map(v => {
              const m = members.find(x => x.id === v.memberId);
              return (
                <tr key={v.id}><td><button className="link" disabled={!m} onClick={() => open(m)}>{v.memberName}</button></td><td>{v.checkInTime}</td>
                  <td>{v.checkedOutAt ? sessionLength(v) : date === today ? `Inside, ${sessionLength(v)}` : 'No check-out'}</td><td>{v.streak}</td>
                  <td>{date === today && <button className="link" onClick={() => { if (window.confirm(`Remove today's visit for ${v.memberName}?`)) removeCheckIn(v.id); }}>Undo</button>}</td></tr>
              );
            })}</tbody>
          </table></div>
        ) : <Empty>No visits on this day.</Empty>}
      </div>
    </>
  );
};
