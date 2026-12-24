import React from 'react';
import { todayStr as studioToday, addDays, entryProblem } from '../lib/membership';
import { sessionLength } from '../lib/workouts';
import { WorkoutList } from './WorkoutList';
import { useApp, calculateDaysRemaining, computeLifecycleStatus, formatDateDMY } from '../context/AppContext';
import { 
  X, 
  MessageSquare, 
  RefreshCw, 
  PauseCircle, 
  PlayCircle,
  Check,
  Edit3,
  Flame,
  UserCheck
} from 'lucide-react';

export const MemberDetailDrawer = () => {
  const { 
    selectedMemberForDetail, 
    setSelectedMemberForDetail, 
    setSelectedMemberForRenew, 
    setSelectedMemberForChat, 
    setSelectedMemberForEdit,
    toggleFreezeSubscription,
    attendance,
    checkInMember,
    checkOutMember,
    workouts,
    systemConfig 
  } = useApp();

  if (!selectedMemberForDetail) return null;

  const member = selectedMemberForDetail;
  const daysLeft = calculateDaysRemaining(member.endDate);
  const status = computeLifecycleStatus(member);

  const todayStr = studioToday();
  const isCheckedInToday = attendance.some(a => a.memberId === member.id && a.date === todayStr);
  const memberAttendance = attendance.filter(a => a.memberId === member.id);
  const recentVisit = memberAttendance.find(a => a.date >= addDays(todayStr, -1));
  const currentStreak = recentVisit ? (recentVisit.streak || 1) : 0;
  const refusal = entryProblem(member);
  const todayVisit = memberAttendance.find(a => a.date === todayStr);

  return (
    <div className="drawer-backdrop" onClick={() => setSelectedMemberForDetail(null)}>
      <div 
        className="drawer animate-fade-in" 
        onClick={e => e.stopPropagation()}
        style={{
          width: '540px',
          maxWidth: '100%',
          background: '#FFFFFF',
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          overflowY: 'auto'
        }}
      >
        {/* Drawer Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div 
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: '#EFF6FF',
                color: '#1D4ED8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '800',
                fontSize: '18px'
              }}
            >
              {member.name.charAt(0)}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {member.name}
                </h2>
                <span 
                  className={`badge ${
                    status === 'Active' ? 'badge-blue' :
                    status === 'Expiring Soon' ? 'badge-blue' :
                    status === 'Expiring Today' ? 'badge-blue' :
                    status === 'Frozen' ? 'badge-slate' : 'badge-slate'
                  }`}
                >
                  {status}
                </span>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{member.id}</span>
                <span>•</span>
                <span>Enrolled in Mysuru • {formatDateDMY(member.joinedDate)}</span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setSelectedMemberForDetail(null)}
            style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '8px'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Primary Action Buttons (iPhone Glass Style) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
          <button 
            onClick={() => {
              setSelectedMemberForDetail(null);
              setSelectedMemberForRenew(member);
            }}
            className="btn btn-glass-primary btn-sm"
            style={{ padding: '10px 8px', fontSize: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            <RefreshCw size={14} />
            <span>Renew</span>
          </button>

          <button 
            onClick={() => {
              setSelectedMemberForDetail(null);
              setSelectedMemberForChat(member);
            }}
            className="btn btn-glass-wa btn-sm"
            style={{ padding: '10px 8px', fontSize: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            <MessageSquare size={14} />
            <span>WhatsApp</span>
          </button>

          <button 
            onClick={() => {
              setSelectedMemberForDetail(null);
              setSelectedMemberForEdit(member);
            }}
            className="btn btn-glass btn-sm"
            style={{ padding: '10px 8px', fontSize: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', borderColor: '#BFDBFE', background: '#F8FAFC' }}
          >
            <Edit3 size={14} color="var(--blue-primary)" />
            <span style={{ color: 'var(--text-primary)' }}>Edit</span>
          </button>

          <button 
            onClick={() => toggleFreezeSubscription(member.id)}
            className="btn btn-glass-subtle btn-sm"
            style={{ padding: '10px 8px', fontSize: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            {member.isFrozen ? <PlayCircle size={14} color="#2563EB" /> : <PauseCircle size={14} color="#64748B" />}
            <span style={{ color: '#0F172A' }}>{member.isFrozen ? 'Resume' : 'Freeze'}</span>
          </button>
        </div>

        {/* Attendance & Streak Status Card */}
        <div 
          style={{
            background: isCheckedInToday ? '#F0FDF4' : '#FFFBEB',
            border: `1.5px solid ${isCheckedInToday ? '#BBF7D0' : '#FDE68A'}`,
            borderRadius: '14px',
            padding: '16px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Flame size={16} color={currentStreak > 0 ? '#D97706' : '#94A3B8'} />
              <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: currentStreak > 0 ? '#B45309' : '#64748B', fontWeight: '800' }}>
                Attendance Streak: {currentStreak} Session{currentStreak !== 1 ? 's' : ''}
              </span>
            </div>
            <div style={{ fontSize: '13px', color: isCheckedInToday ? '#15803D' : '#92400E', fontWeight: '600', marginTop: '3px' }}>
              {isCheckedInToday 
                ? (todayVisit.checkedOutAt ? `✓ Trained today for ${sessionLength(todayVisit)}` : `✓ Inside for ${sessionLength(todayVisit)}`)
                : refusal || 'Awaiting check-in for today'}
            </div>
            {memberAttendance.length > 0 && (
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Total recorded sessions: {memberAttendance.length}
              </div>
            )}
          </div>

          {!isCheckedInToday ? (
            <button 
              disabled={Boolean(refusal)}
              onClick={() => checkInMember(member.id, member.batchTime, true)}
              className="btn btn-glass-primary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px', fontSize: '12px' }}
            >
              <UserCheck size={14} />
              <span>Check In Now</span>
            </button>
          ) : !todayVisit.checkedOutAt ? (
            <button onClick={() => checkOutMember(todayVisit)} className="btn btn-glass-primary btn-sm" style={{ padding: '7px 14px', fontSize: '12px' }}><span>Check Out</span></button>
          ) : (
            <span className="badge badge-blue" style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Check size={12} />
              <span>Present Today</span>
            </span>
          )}
        </div>

        {/* Subscription Lifespan Banner */}
        <div 
          style={{
            background: '#EFF6FF',
            border: '1.5px solid #BFDBFE',
            borderRadius: '14px',
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--blue-primary)', fontWeight: '800' }}>
              Enrolled Subscription
            </div>
            <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)', marginTop: '2px' }}>
              {member.program} ({member.planDuration})
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px' }}>
              Active from <strong>{formatDateDMY(member.startDate)}</strong> to <strong style={{ color: 'var(--blue-primary)' }}>{formatDateDMY(member.endDate)}</strong>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '26px', fontWeight: '800', color: daysLeft > 7 ? 'var(--blue-primary)' : daysLeft > 0 ? '#1D4ED8' : '#64748B', fontFamily: 'var(--font-heading)' }}>
              {daysLeft > 0 ? `${daysLeft}d` : daysLeft === 0 ? 'TODAY' : `${Math.abs(daysLeft)}d ago`}
            </div>
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
              {daysLeft > 0 ? 'Days Remaining' : 'Status: Concluded'}
            </div>
          </div>
        </div>

        {/* Member Details Matrix */}
        <div 
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '14px',
            padding: '20px',
            boxShadow: 'var(--shadow-xs)'
          }}
        >
          <h4 style={{ fontSize: '13.5px', fontWeight: '800', color: 'var(--blue-primary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' }}>
            Profile & Health Assessment
          </h4>

          <div className="grid grid-cols-2 gap-4" style={{ fontSize: '13.5px' }}>
            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '12px' }}>WhatsApp Phone</span>
              <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>+91 {member.phone}</strong>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '12px' }}>Emergency Contact</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{member.emergencyContact || 'Not specified'}</span>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '12px' }}>Assigned Coach</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{member.trainerAssigned}</span>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '12px' }}>Preferred Batch</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{member.batchTime}</span>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '12px' }}>Date of Birth (DD/MM/YYYY)</span>
              <span style={{ color: 'var(--text-primary)' }}>{formatDateDMY(member.dateOfBirth)}</span>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '12px' }}>Email</span>
              <span style={{ color: 'var(--text-primary)' }}>{member.email || 'N/A'}</span>
            </div>
          </div>

          {/* Fitness Goal */}
          <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #E2E8F0' }}>
            <span style={{ color: 'var(--blue-primary)', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Fitness Goal:
            </span>
            <p style={{ fontSize: '13.5px', color: 'var(--text-primary)', marginTop: '2px', fontWeight: '600' }}>
              {member.fitnessGoal || 'General Fitness, Strength & Mindfulness'}
            </p>
          </div>

          {/* Health Conditions */}
          <div style={{ marginTop: '12px' }}>
            <span style={{ color: '#DC2626', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Medical / Injury Notes:
            </span>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {member.healthConditions || 'None reported'}
            </p>
          </div>
        </div>

        {/* Workouts the member logged */}
        <div>
          <h4 style={{ fontSize: '13.5px', fontWeight: '800', color: 'var(--blue-primary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>Recent Workouts</h4>
          <WorkoutList workouts={workouts.filter(w => w.memberId === member.id)} />
        </div>

        {/* WhatsApp Communication Timeline */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <h4 style={{ fontSize: '13.5px', fontWeight: '800', color: 'var(--wa-green-dark)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MessageSquare size={15} />
              <span>WhatsApp Communication History</span>
            </h4>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Sender: +91 {systemConfig.businessPhone}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {member.communicationHistory && member.communicationHistory.length > 0 ? (
              member.communicationHistory.map(msg => (
                <div 
                  key={msg.id}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    fontSize: '13px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                      {msg.type}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {new Date(msg.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '12.5px', lineHeight: '1.45', marginBottom: '6px' }}>
                    {msg.message}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                    <span style={{ color: '#166534', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Check size={12} />
                      <span>Owner Notified (+91 {systemConfig.ownerPhone})</span>
                    </span>
                    <span className="badge badge-wa" style={{ padding: '2px 6px', fontSize: '10px' }}>
                      {msg.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)', fontSize: '13px' }}>
                No prior WhatsApp interactions logged for this member.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
