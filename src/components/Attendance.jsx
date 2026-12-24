import React, { useState, useMemo } from 'react';
import { todayStr as studioToday, addDays } from '../lib/membership';
import { useApp, computeLifecycleStatus } from '../context/AppContext';
import { 
  CalendarCheck, 
  Search, 
  Flame, 
  Clock, 
  Check, 
  UserCheck, 
  MessageSquare, 
  Trash2, 
  Zap,
  Filter,
  LogOut
} from 'lucide-react';
import { sessionLength, checkInsByHour } from '../lib/workouts';
import { BusyHoursChart } from './Charts';
import { CardTitle } from './PageHeader';

export const Attendance = () => {
  const { 
    members, 
    attendance, 
    checkInMember, 
    removeCheckIn, 
    checkOutMember,
    sendDirectWhatsAppMessage, 
    formatDateDMY
  } = useApp();

  const [searchMember, setSearchMember] = useState('');
  const [selectedBatchFilter, setSelectedBatchFilter] = useState('ALL'); // 'ALL' | 'Morning' | 'Evening'
  const [activeTab, setActiveTab] = useState('today'); // 'today' | 'unmarked' | 'all_history'
  const [autoSendWhatsApp, setAutoSendWhatsApp] = useState(true);

  const todayStr = studioToday();

  // Today's attendance records
  const todayAttendance = useMemo(() => {
    return attendance.filter(a => a.date === todayStr);
  }, [attendance, todayStr]);

  const insideNow = todayAttendance.filter(a => !a.checkedOutAt);
  const hours = useMemo(() => checkInsByHour(attendance.filter(a => a.date >= addDays(todayStr, -30))), [attendance, todayStr]);

  // Checked-in member IDs today
  const checkedInIdsToday = useMemo(() => {
    return new Set(todayAttendance.map(a => a.memberId));
  }, [todayAttendance]);

  // Active members who haven't checked in yet today
  const unmarkedMembers = useMemo(() => {
    return members.filter(m => {
      const status = computeLifecycleStatus(m);
      const isEligible = status === 'Active' || status === 'Expiring Soon' || status === 'Expiring Today' || status === 'Grace Period';
      return isEligible && !checkedInIdsToday.has(m.id);
    });
  }, [members, checkedInIdsToday]);

  // Filtered members for quick search & check-in
  const searchResults = useMemo(() => {
    if (!searchMember.trim()) return [];
    const q = searchMember.toLowerCase().trim();
    return members.filter(m => 
      m.name.toLowerCase().includes(q) || 
      m.phone.includes(q) || 
      m.id.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [members, searchMember]);

  // Filtered records for the main table
  const displayedRecords = useMemo(() => {
    let list = activeTab === 'today' ? todayAttendance : activeTab === 'inside' ? todayAttendance.filter(a => !a.checkedOutAt) : attendance;
    if (selectedBatchFilter !== 'ALL') {
      list = list.filter(a => a.batchTime && a.batchTime.toLowerCase().includes(selectedBatchFilter.toLowerCase()));
    }
    return list;
  }, [activeTab, todayAttendance, attendance, selectedBatchFilter]);

  // Top Streaks
  const topStreakRecords = useMemo(() => {
    const map = new Map();
    attendance.forEach(a => {
      if (!map.has(a.memberId) || map.get(a.memberId).streak < a.streak) {
        map.set(a.memberId, a);
      }
    });
    return Array.from(map.values())
      .sort((a, b) => b.streak - a.streak)
      .slice(0, 4);
  }, [attendance]);

  const morningCount = todayAttendance.filter(a => a.batchTime?.toLowerCase().includes('morning') || a.batchTime?.toLowerCase().includes('sunrise')).length;
  const eveningCount = todayAttendance.filter(a => a.batchTime?.toLowerCase().includes('evening')).length;

  const handleQuickCheckIn = (member) => {
    checkInMember(member.id, null, autoSendWhatsApp);
    setSearchMember('');
  };

  const handleSendKudos = (record) => {
    const text = `🔥 Fantastic session today at Som YOGYM, ${record.memberName}! Your workout streak is on fire (${record.streak} sessions). Consistency builds greatness! See you tomorrow! - Master Som`;
    sendDirectWhatsAppMessage(record.memberId, text, "Workout Streak Kudos");
  };

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CalendarCheck size={26} color="var(--blue-primary)" />
            <span>Daily Attendance & Check-In Desk</span>
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '3px' }}>
            Track daily member workouts, monitor attendance streaks, and dispatch automated WhatsApp workout kudos.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '8px 16px', borderRadius: '12px', fontSize: '13px' }}>
          <Clock size={16} color="var(--blue-primary)" />
          <span style={{ color: 'var(--text-secondary)' }}>Today:</span>
          <strong style={{ color: 'var(--text-primary)' }}>{formatDateDMY(todayStr)}</strong>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '24px' }}>
        <div className="card">
          <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-primary)', fontWeight: '700' }}>
            Today's Check-Ins
          </span>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', margin: '4px 0' }}>
            {todayAttendance.length}
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            {insideNow.length} inside right now
          </div>
        </div>

        <div className="card">
          <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#16A34A', fontWeight: '700' }}>
            Morning Batches
          </span>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#16A34A', margin: '4px 0' }}>
            {morningCount}
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            05:30 AM - 09:30 AM sessions
          </div>
        </div>

        <div className="card">
          <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#8B5CF6', fontWeight: '700' }}>
            Evening Batches
          </span>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#8B5CF6', margin: '4px 0' }}>
            {eveningCount}
          </div>
          <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            05:30 PM - 08:45 PM sessions
          </div>
        </div>

        <div className="card" style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)', borderColor: '#FDE68A' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Flame size={16} color="#D97706" />
            <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#B45309', fontWeight: '800' }}>
              Top Active Streak
            </span>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#B45309', margin: '4px 0' }}>
            {topStreakRecords[0]?.streak || 0} <span style={{ fontSize: '16px' }}>Days</span>
          </div>
          <div style={{ fontSize: '12.5px', color: '#92400E', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {topStreakRecords[0]?.memberName || 'None'}
          </div>
        </div>
      </div>

      {/* QUICK CHECK-IN SCANNER BAR */}
      <div 
        className="card" 
        style={{ 
          marginBottom: '26px', 
          padding: '22px 24px', 
          background: '#FFFFFF',
          border: '1.5px solid var(--blue-primary)',
          boxShadow: '0 4px 18px rgba(37, 99, 235, 0.08)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={20} color="var(--blue-primary)" />
            <h3 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--text-primary)' }}>
              Instant Member Check-In Terminal
            </h3>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: 'var(--text-secondary)' }}>
            <input 
              type="checkbox" 
              checked={autoSendWhatsApp} 
              onChange={e => setAutoSendWhatsApp(e.target.checked)}
              style={{ width: '16px', height: '16px', accentColor: 'var(--blue-primary)' }}
            />
            <span>Send automated workout encouragement to member via WhatsApp</span>
          </label>
        </div>

        <div style={{ position: 'relative' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px' }} />
            <input 
              type="text" 
              placeholder="Search member by Name, Phone (+91), or Member ID to check in immediately..."
              value={searchMember}
              onChange={e => setSearchMember(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '44px', fontSize: '14.5px', height: '48px' }}
            />
          </div>

          {/* Quick Search Dropdown */}
          {searchResults.length > 0 && (
            <div 
              style={{ 
                position: 'absolute', 
                top: '54px', 
                left: 0, 
                right: 0, 
                background: '#FFFFFF', 
                borderRadius: '12px', 
                boxShadow: '0 12px 30px rgba(15, 23, 42, 0.15)', 
                border: '1px solid #E2E8F0', 
                zIndex: 30,
                overflow: 'hidden'
              }}
            >
              {searchResults.map(m => {
                const isCheckedIn = checkedInIdsToday.has(m.id);
                return (
                  <div 
                    key={m.id}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      padding: '12px 18px', 
                      borderBottom: '1px solid #F1F5F9',
                      background: isCheckedIn ? '#F8FAFC' : '#FFFFFF'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div 
                        style={{ 
                          width: '36px', 
                          height: '36px', 
                          borderRadius: '8px', 
                          background: m.program === 'Gym' ? '#EFF6FF' : m.program === 'Yoga' ? '#F0FDF4' : '#FAF5FF',
                          color: m.program === 'Gym' ? '#1D4ED8' : m.program === 'Yoga' ? '#15803D' : '#7E22CE',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: '800',
                          fontSize: '14px'
                        }}
                      >
                        {m.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text-primary)' }}>
                          {m.name} <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>({m.id})</span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {m.program} • {m.batchTime} • Coach: {m.trainerAssigned}
                        </div>
                      </div>
                    </div>

                    <div>
                      {isCheckedIn ? (
                        <span className="badge badge-blue" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Check size={13} />
                          <span>Checked In Today</span>
                        </span>
                      ) : (
                        <button 
                          onClick={() => handleQuickCheckIn(m)}
                          className="btn btn-glass-primary btn-sm"
                          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px' }}
                        >
                          <UserCheck size={14} />
                          <span>Check In Now</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Roster & Tabs */}
      <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
        <CardTitle>Busy hours, last 30 days</CardTitle>
        <BusyHoursChart hours={hours} />
      </div>

      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '14px', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px' }}>
          {/* Sub-Tabs (Horizontal Scroll on Mobile) */}
          <div className="horizontal-scroll-tabs" style={{ gap: '8px', minWidth: 0, flex: '1 1 auto' }}>
            <button 
              onClick={() => setActiveTab('today')}
              className={`btn ${activeTab === 'today' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
              style={{ padding: '7px 14px', whiteSpace: 'nowrap' }}
            >
              <span>Today's Check-Ins ({todayAttendance.length})</span>
            </button>
            <button 
              onClick={() => setActiveTab('inside')}
              className={`btn ${activeTab === 'inside' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
              style={{ padding: '7px 14px', whiteSpace: 'nowrap' }}
            >
              <span>Inside Now ({insideNow.length})</span>
            </button>
            <button 
              onClick={() => setActiveTab('unmarked')}
              className={`btn ${activeTab === 'unmarked' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
              style={{ padding: '7px 14px', whiteSpace: 'nowrap' }}
            >
              <span>Awaiting Check-In ({unmarkedMembers.length})</span>
            </button>
            <button 
              onClick={() => setActiveTab('all_history')}
              className={`btn ${activeTab === 'all_history' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
              style={{ padding: '7px 14px', whiteSpace: 'nowrap' }}
            >
              <span>All History ({attendance.length})</span>
            </button>
          </div>

          {/* Batch Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <Filter size={15} color="var(--text-muted)" />
            <select 
              value={selectedBatchFilter}
              onChange={e => setSelectedBatchFilter(e.target.value)}
              className="input-field"
              style={{ width: '180px', height: '36px', fontSize: '12.5px', padding: '0 10px' }}
            >
              <option value="ALL">All Batch Shifts</option>
              <option value="Morning">Morning Batches</option>
              <option value="Evening">Evening Batches</option>
            </select>
          </div>
        </div>

        {/* Tab Content: Today or All History */}
        {activeTab !== 'unmarked' && (
          <div>
            {displayedRecords.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                <CalendarCheck size={40} style={{ opacity: 0.3, margin: '0 auto 12px' }} />
                <p style={{ fontSize: '15px', fontWeight: '600' }}>No check-in records found for this filter</p>
                <p style={{ fontSize: '13px' }}>Use the search terminal above to check in a member.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="table-custom">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Program</th>
                      <th>Batch Schedule</th>
                      <th>Date & Time</th>
                      <th>Session</th>
                      <th>Streak</th>
                      <th>Assigned Trainer</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedRecords.map(r => (
                      <tr key={r.id}>
                        <td>
                          <div>
                            <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{r.memberName}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                              +91 {r.phone} • {r.memberId}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span 
                            className={`badge ${
                              r.program === 'Gym' ? 'badge-blue' :
                              r.program === 'Yoga' ? 'badge-blue' : 'badge-gold'
                            }`}
                          >
                            {r.program}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            {r.batchTime || '-'}
                          </span>
                        </td>
                        <td>
                          <div>
                            <div style={{ fontWeight: '700', fontSize: '13px', color: 'var(--text-primary)' }}>
                              {r.checkInTime}
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                              {formatDateDMY(r.date)}
                            </div>
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap', fontSize: '13px' }}>
                          {r.checkedOutAt ? sessionLength(r) : r.date === todayStr ? <span className="badge badge-wa">Inside, {sessionLength(r)}</span> : 'No check-out'}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Flame size={15} color="#D97706" />
                            <strong style={{ color: '#B45309', fontSize: '13px' }}>
                              {r.streak || 1} day{r.streak > 1 ? 's' : ''}
                            </strong>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            {r.trainer || 'Master Som'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                            {r.date === todayStr && !r.checkedOutAt && (
                              <button onClick={() => checkOutMember(r)} className="btn btn-glass-primary btn-sm" style={{ padding: '6px 10px', fontSize: '12px', whiteSpace: 'nowrap' }}>
                                <LogOut size={13} />
                                <span>Check Out</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleSendKudos(r)}
                              title="Send Workout Kudos via WhatsApp"
                              className="btn btn-glass-wa btn-sm"
                              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 10px', fontSize: '12px' }}
                            >
                              <MessageSquare size={13} />
                              <span>Kudos</span>
                            </button>
                            {r.date === todayStr && <button
                              onClick={() => removeCheckIn(r.id)}
                              title="Undo Check-In"
                              className="btn btn-glass btn-sm"
                              style={{ padding: '6px 8px', color: '#EF4444' }}
                            >
                              <Trash2 size={13} />
                            </button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Unmarked Active Members Awaiting Check-In */}
        {activeTab === 'unmarked' && (
          <div>
            <div style={{ marginBottom: '14px', fontSize: '13px', color: 'var(--text-muted)' }}>
              Active and grace-period members scheduled for today who haven't checked in yet. Click <strong>Check In</strong> when they arrive.
            </div>

            {unmarkedMembers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                <CalendarCheck size={40} style={{ opacity: 0.3, margin: '0 auto 12px' }} />
                <p style={{ fontSize: '15px', fontWeight: '600' }}>No unmarked members scheduled for today</p>
                <p style={{ fontSize: '13px' }}>All scheduled members have checked in or no active members enrolled yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {unmarkedMembers.map(m => (
                  <div 
                    key={m.id}
                    className="card"
                    style={{ 
                      padding: '16px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      justifyContent: 'space-between',
                      gap: '12px',
                      border: '1px solid #E2E8F0'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span className="badge badge-blue" style={{ fontSize: '11px' }}>
                          {m.program}
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
                          {m.id}
                        </span>
                      </div>

                      <h4 style={{ fontSize: '15.5px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '4px' }}>
                        {m.name}
                      </h4>

                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        Schedule: <strong>{m.batchTime}</strong>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Coach: {m.trainerAssigned}
                      </div>
                    </div>

                    <button 
                      onClick={() => handleQuickCheckIn(m)}
                      className="btn btn-glass-primary btn-sm"
                      style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '8px 12px' }}
                    >
                      <Check size={14} />
                      <span>Check In ({m.name.split(' ')[0]})</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
