import React, { useState } from 'react';
import { MessageCircle, Fingerprint } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { todayStr, entryProblem, calculateDaysRemaining, phoneKey } from '../lib/membership';
import { sessionLength } from '../lib/workouts';
import { PageHeader, CardTitle, Empty, PlanBadge } from './PageHeader';
import { FingerprintDemo } from './FingerprintDemo';

export const VisitButton = ({ member }) => {
  const { attendance, checkInMember, checkOutMember, setSelectedMemberForRenew, toggleFreezeSubscription } = useApp();
  const [busy, setBusy] = useState(false);
  const visit = attendance.find(a => a.memberId === member.id && a.date === todayStr());
  const run = async (action) => { setBusy(true); await action(); setBusy(false); };
  if (visit?.checkedOutAt) return <span className="muted">Done for today</span>;
  if (visit) return <button className="btn btn-glass" disabled={busy} onClick={() => run(() => checkOutMember(visit))}>Check out</button>;
  if (member.isFrozen) return <button className="btn btn-glass" disabled={busy} onClick={() => run(() => toggleFreezeSubscription(member.id))}>Resume plan</button>;
  if (entryProblem(member)) return calculateDaysRemaining(member.endDate) < 0
    ? <button className="btn btn-glass" onClick={() => setSelectedMemberForRenew(member)}>Renew first</button>
    : <span className="muted">Not started yet</span>;
  return <button className="btn btn-glass-primary" disabled={busy} onClick={() => run(() => checkInMember(member.id))}>Check in</button>;
};

export const Today = () => {
  const { members, attendance, setSelectedMemberForDetail: open, setSelectedMemberForRenew, setSelectedMemberForChat } = useApp();
  const [query, setQuery] = useState('');
  const [scanning, setScanning] = useState(false);
  const today = todayStr();
  const visits = attendance.filter(a => a.date === today);
  const inside = visits.filter(a => !a.checkedOutAt);
  const due = members.filter(m => !m.isFrozen && calculateDaysRemaining(m.endDate) <= 7 && calculateDaysRemaining(m.endDate) >= -30).sort((a, b) => a.endDate.localeCompare(b.endDate));
  const birthdays = members.filter(m => m.dateOfBirth && m.dateOfBirth.slice(5) === today.slice(5));
  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const found = q ? members.filter(m => m.name.toLowerCase().includes(q) || (digits && phoneKey(m.phone).includes(digits))).slice(0, 6) : [];
  const name = (m, note) => <div><button className="link" onClick={() => open(m)}>{m.name}</button>{note}</div>;

  return (
    <>
      <PageHeader title="Today"><button className="btn btn-glass" onClick={() => setScanning(true)}><Fingerprint size={16} />Fingerprint demo</button></PageHeader>
      {scanning && <FingerprintDemo onClose={() => setScanning(false)} />}
      <div className="stats">
        <div><b>{inside.length}</b>inside now</div>
        <div><b>{visits.length}</b>came today</div>
        <div><b>{members.filter(m => !m.isFrozen && calculateDaysRemaining(m.endDate) >= 0 && m.startDate <= today).length}</b>active members</div>
      </div>
      <div className="cols">
        <div className="stack">
          <section className="card">
            <label className="card-title" htmlFor="find">Check in or out</label>
            <input id="find" className="form-input big" placeholder="Type a name or phone number" autoComplete="off" value={query} onChange={e => setQuery(e.target.value)} />
            {found.map(m => <div className="item" key={m.id}>{name(m, <div><PlanBadge member={m} /></div>)}<VisitButton member={m} /></div>)}
            {q && !found.length && <Empty>No member found. Check the spelling or number.</Empty>}
          </section>
          <section className="card">
            <CardTitle>Inside now</CardTitle>
            {inside.map(v => {
              const m = members.find(x => x.id === v.memberId);
              return m && <div className="item" key={v.id}>{name(m, <div className="muted">Since {v.checkInTime}, {sessionLength(v)}</div>)}<VisitButton member={m} /></div>;
            })}
            {!inside.length && <Empty>Nobody is checked in.</Empty>}
          </section>
        </div>
        <div className="stack">
          <section className="card">
            <CardTitle>Plans to renew</CardTitle>
            {due.map(m => (
              <div className="item" key={m.id}>{name(m, <div><PlanBadge member={m} /></div>)}
                <div className="row"><button className="btn btn-glass" onClick={() => setSelectedMemberForChat(m)}><MessageCircle size={15} />WhatsApp</button><button className="btn btn-glass-primary" onClick={() => setSelectedMemberForRenew(m)}>Renew</button></div>
              </div>
            ))}
            {!due.length && <Empty>No plans end this week.</Empty>}
          </section>
          {birthdays.length > 0 && (
            <section className="card">
              <CardTitle>Birthdays today</CardTitle>
              {birthdays.map(m => <div className="item" key={m.id}>{name(m)}<button className="btn btn-glass" onClick={() => setSelectedMemberForChat(m)}><MessageCircle size={15} />WhatsApp</button></div>)}
            </section>
          )}
        </div>
      </div>
    </>
  );
};
