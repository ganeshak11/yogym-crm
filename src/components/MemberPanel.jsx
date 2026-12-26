import React from 'react';
import { useApp, formatDateWord } from '../context/AppContext';
import { calculateDaysRemaining } from '../lib/membership';
import { Modal, PlanBadge, Line, Empty } from './PageHeader';
import { WorkoutList } from './WorkoutList';
import { VisitButton } from './Today';

export const MemberPanel = () => {
  const { selectedMemberForDetail: m, setSelectedMemberForDetail, setSelectedMemberForRenew, setSelectedMemberForChat, setSelectedMemberForEdit, toggleFreezeSubscription, deleteMember, attendance, workouts, currentRole } = useApp();
  if (!m) return null;
  const visits = attendance.filter(a => a.memberId === m.id);
  const remove = () => { if (window.confirm(`Delete ${m.name} with all their visits and workouts? This cannot be undone.`)) deleteMember(m.id); };
  return (
    <Modal title={m.name} wide onClose={() => setSelectedMemberForDetail(null)}>
      <div className="row"><PlanBadge member={m} /><a href={`tel:+91${m.phone}`}>{m.phone}</a></div>
      <div className="row actions">
        <VisitButton member={m} />
        <button className="btn btn-glass" onClick={() => setSelectedMemberForRenew(m)}>Renew</button>
        <button className="btn btn-glass" onClick={() => setSelectedMemberForChat(m)}>WhatsApp</button>
        <button className="btn btn-glass" onClick={() => setSelectedMemberForEdit(m)}>Edit</button>
        {!m.isFrozen && calculateDaysRemaining(m.endDate) >= 0 && <button className="btn btn-glass" onClick={() => toggleFreezeSubscription(m.id)}>Freeze</button>}
      </div>
      <Line label="Plan">{m.program}, {m.planDuration.toLowerCase()}</Line>
      <Line label="Valid until">{formatDateWord(m.endDate)}</Line>
      <Line label="Batch">{m.batchTime || 'Not set'}</Line>
      <Line label="Trainer">{m.trainerAssigned || 'Not set'}</Line>
      <Line label="Visits">{visits.length}{visits[0] ? `, last on ${formatDateWord(visits.reduce((a, v) => (v.date > a ? v.date : a), ''))}` : ''}</Line>
      {m.healthConditions && m.healthConditions !== 'None reported' && <Line label="Health or injuries">{m.healthConditions}</Line>}
      {m.emergencyContact && <Line label="Emergency contact">{m.emergencyContact}</Line>}
      {m.fitnessGoal && <Line label="Goal">{m.fitnessGoal}</Line>}
      {m.notes && <Line label="Notes">{m.notes}</Line>}
      <Line label="Member app">{m.email || 'Add an email to turn it on'}</Line>
      <h3>Recent workouts</h3>
      <WorkoutList workouts={workouts.filter(w => w.memberId === m.id)} limit={3} />
      <h3>History</h3>
      {m.communicationHistory.slice(0, 5).map(x => <div className="note" key={x.id}><strong>{x.type}</strong> <span className="muted">{formatDateWord(x.timestamp)}</span><div>{x.message}</div></div>)}
      {!m.communicationHistory.length && <Empty>Nothing yet.</Empty>}
      {currentRole === 'owner' && <button className="link danger" onClick={remove}>Delete this member</button>}
    </Modal>
  );
};
