import React from 'react';
import { todayStr as studioToday } from '../lib/membership';
import { useApp, calculateDaysRemaining, computeLifecycleStatus, formatDateDMY } from '../context/AppContext';
import { 
  Dumbbell, 
  Flame, 
  Timer, 
  Trophy, 
  Target, 
  Megaphone, 
  Zap, 
  ChevronRight, 
  Send, 
  Check, 
  MapPin, 
  MessageSquare
} from 'lucide-react';

export const Dashboard = ({ onOpenAddMember }) => {
  const { 
    members, 
    attendance,
    systemConfig, 
    currentRole, 
    setActiveTab, 
    setSelectedMemberForDetail,
    setSelectedMemberForChat,
    setSelectedMemberForRenew,
    runDailyExpiryScan
  } = useApp();

  const todayStr = studioToday();
  const todayAttendance = (attendance || []).filter(a => a.date === todayStr);

  // Metrics computation (STRICTLY SUBSCRIPTION & MEMBER COUNTS, ZERO PAYMENTS!)
  const totalMembers = members.length;
  const activeMembers = members.filter(m => computeLifecycleStatus(m) === 'Active');
  const gymActive = activeMembers.filter(m => m.program === 'Gym').length;
  const yogaActive = activeMembers.filter(m => m.program === 'Yoga').length;
  const hybridActive = activeMembers.filter(m => m.program === 'Hybrid').length;

  const expiringSoonList = members.filter(m => {
    const s = computeLifecycleStatus(m);
    return s === 'Expiring Soon' || s === 'Expiring Today';
  });

  const expiredList = members.filter(m => {
    const s = computeLifecycleStatus(m);
    return s === 'Expired' || s === 'Grace Period';
  });

  // Calculate Renewal / Retention rate
  const renewalRate = Math.round((activeMembers.length / (totalMembers || 1)) * 100);

  // Collect recent WhatsApp activities from all members
  const allMessages = [];
  members.forEach(m => {
    if (m.communicationHistory) {
      m.communicationHistory.forEach(msg => {
        allMessages.push({
          ...msg,
          memberId: m.id,
          memberName: m.name,
          program: m.program
        });
      });
    }
  });
  allMessages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const recentActivities = allMessages.slice(0, 6);

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Brand Hero Welcome Banner (Blue & White Core) */}
      <div 
        className="card-hero" 
        style={{
          marginBottom: '24px'
        }}
      >
        <div className="dashboard-hero-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
            <img 
              src={systemConfig.logoUrl} 
              alt="Som YOGYM" 
              className="dashboard-hero-logo"
              style={{
                height: '60px',
                objectFit: 'contain',
                background: '#FFFFFF',
                padding: '6px 12px',
                borderRadius: '10px',
                boxShadow: '0 4px 14px rgba(15, 23, 42, 0.15)',
                flexShrink: 0
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                <span 
                  style={{ 
                    background: 'rgba(255, 255, 255, 0.2)', 
                    color: '#FFFFFF', 
                    padding: '3px 10px', 
                    borderRadius: '999px',
                    fontSize: '11.5px',
                    fontWeight: '700'
                  }}
                >
                  {currentRole === 'owner' ? 'Owner Portal: Master Som' : 'Staff Terminal: Active'}
                </span>
                <span style={{ fontSize: '12px', color: '#DBEAFE', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={12} color="#93C5FD" />
                  <span>Mysuru Flagship</span>
                </span>
              </div>
              <h1 className="dashboard-hero-title" style={{ fontSize: '24px', fontWeight: '800', margin: '4px 0', color: '#FFFFFF', letterSpacing: '-0.01em', wordBreak: 'break-word' }}>
                Som YOGYM CRM & Communication Engine
              </h1>
              <p style={{ fontSize: '13.5px', color: '#E0E7FF', lineHeight: '1.45', margin: 0 }}>
                Subscription tracking, automated expiry notifications via WhatsApp, and studio analytics.
              </p>
            </div>
          </div>

          <div className="dashboard-hero-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button 
              onClick={onOpenAddMember}
              className="btn btn-glass btn-lg btn-enroll"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                padding: '10px 18px',
                background: '#FFFFFF',
                color: 'var(--blue-primary)',
                fontWeight: '800',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.12)'
              }}
            >
              <Dumbbell size={17} strokeWidth={2.5} color="var(--blue-primary)" />
              <span style={{ color: 'var(--blue-primary)' }}>Enroll Athlete</span>
            </button>

            <button 
              onClick={runDailyExpiryScan}
              className="btn btn-glass btn-lg"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                padding: '10px 18px',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.15)'
              }}
            >
              <Flame size={16} color="#0F172A" />
              <span style={{ color: '#0F172A', fontWeight: '700' }}>Scan Expiries</span>
            </button>
            
            <button 
              onClick={() => setActiveTab('broadcasts')}
              className="btn btn-glass-wa btn-lg"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                padding: '10px 18px',
                boxShadow: '0 6px 20px rgba(37, 211, 102, 0.35)'
              }}
            >
              <Megaphone size={16} />
              <span style={{ color: '#FFFFFF', fontWeight: '700' }}>Broadcast</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid with Fitness & Gym Icons */}
      <div className="grid grid-cols-5 gap-4" style={{ marginBottom: '32px' }}>
        {/* Card 1: Total Active Members with Dumbbell */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: '700' }}>
              Active Athletes
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Dumbbell size={18} color="var(--blue-primary)" />
            </div>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
            {activeMembers.length}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '14px', flexWrap: 'wrap' }}>
            <span className="badge badge-blue" style={{ fontSize: '10.5px' }}>Gym: {gymActive}</span>
            <span className="badge badge-blue" style={{ fontSize: '10.5px' }}>Yoga: {yogaActive}</span>
            <span className="badge badge-blue" style={{ fontSize: '10.5px' }}>Combo: {hybridActive}</span>
          </div>
        </div>

        {/* Card 2: Today's Attendance Check-Ins with Workout Flame */}
        <div 
          className="card" 
          onClick={() => setActiveTab('attendance')}
          style={{ cursor: 'pointer', transition: 'all 0.2s ease', borderColor: '#BBF7D0', background: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#15803D', fontWeight: '800' }}>
              Today's Attendance
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame size={18} color="#15803D" />
            </div>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: '#15803D', fontFamily: 'var(--font-heading)' }}>
            {todayAttendance.length}
          </div>
          <div style={{ marginTop: '14px', fontSize: '12px', color: '#166534', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Flame size={13} color="#D97706" />
            <span>Click to open check-in desk →</span>
          </div>
        </div>

        {/* Card 3: Expiring in 7 Days with Timer */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: '700' }}>
              Expiring in 7 Days
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Timer size={18} color="var(--blue-primary)" />
            </div>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: expiringSoonList.length > 0 ? '#1D4ED8' : 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
            {expiringSoonList.length}
          </div>
          <div style={{ marginTop: '14px', fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="pulse-indicator"></span>
            <span>Run the scan to log reminders</span>
          </div>
        </div>

        {/* Card 4: Expired / Grace Period with Target */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: '700' }}>
              Expired / Grace
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Target size={18} color="#64748B" />
            </div>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
            {expiredList.length}
          </div>
          <div style={{ marginTop: '14px', fontSize: '12px', color: 'var(--text-muted)' }}>
            Win-back eligible
          </div>
        </div>

        {/* Card 5: Retention Health Rate with Trophy */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: '700' }}>
              Active Share
            </span>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={18} color="var(--blue-primary)" />
            </div>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--blue-primary)', fontFamily: 'var(--font-heading)' }}>
            {renewalRate}%
          </div>
          <div style={{ marginTop: '14px', fontSize: '12px', color: '#166534', fontWeight: '600' }}>
            of all members have over a week left
          </div>
        </div>
      </div>

      {/* Main Grid: Urgent Expiry Radar + WhatsApp Notification Stream */}
      <div className="grid grid-cols-3 gap-6" style={{ marginBottom: '32px' }}>
        {/* Left Column (2 cols): Urgent Expiry Radar */}
        <div className="dashboard-radar-col">
          <div className="card" style={{ height: '100%', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Timer size={20} color="var(--blue-primary)" />
                  <span>Immediate Expiry Radar (Action Required)</span>
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  Members whose Gym or Yoga plans expire within 7 days
                </p>
              </div>

              <button 
                onClick={() => setActiveTab('subscriptions')}
                className="btn btn-outline btn-sm"
              >
                <span>Full Board</span>
                <ChevronRight size={15} />
              </button>
            </div>

            {expiringSoonList.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {expiringSoonList.slice(0, 5).map(m => {
                  const days = calculateDaysRemaining(m.endDate);
                  return (
                    <div 
                      key={m.id}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        padding: '14px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                        boxShadow: 'var(--shadow-xs)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <div 
                          style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '10px',
                            background: '#EFF6FF',
                            color: '#1D4ED8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: '800',
                            fontSize: '16px',
                            flexShrink: 0
                          }}
                        >
                          {m.name.charAt(0)}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span 
                              onClick={() => setSelectedMemberForDetail(m)}
                              style={{ fontWeight: '700', fontSize: '14.5px', color: 'var(--text-primary)', cursor: 'pointer' }}
                            >
                              {m.name}
                            </span>
                            <span className="badge badge-blue">
                              {m.program}
                            </span>
                          </div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px', flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: 'var(--font-mono)' }}>+91 {m.phone}</span>
                            <span>•</span>
                            <span>Expires: <strong style={{ color: 'var(--text-primary)' }}>{formatDateDMY(m.endDate)}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span 
                          style={{ 
                            fontSize: '12px', 
                            fontWeight: '700',
                            padding: '4px 10px',
                            borderRadius: '999px',
                            background: '#EFF6FF',
                            color: '#1D4ED8',
                            border: '1px solid #BFDBFE'
                          }}
                        >
                          {days === 0 ? 'Today' : `${days} Days Left`}
                        </span>

                        <button
                          onClick={() => setSelectedMemberForChat(m)}
                          className="btn btn-glass-wa btn-sm"
                          title="Open WhatsApp chat"
                        >
                          <Send size={13} />
                          <span>Alert</span>
                        </button>

                        <button
                          onClick={() => setSelectedMemberForRenew(m)}
                          className="btn btn-glass-subtle btn-sm"
                          title="1-Click Renew Subscription"
                        >
                          <Zap size={13} color="#0F172A" />
                          <span style={{ color: '#0F172A' }}>Renew</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                <Trophy size={36} color="var(--blue-primary)" style={{ margin: '0 auto 12px' }} />
                <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>No Subscriptions Expiring Soon</p>
                <p style={{ fontSize: '13px' }}>All active gym and yoga memberships in Mysuru are in peak status.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 col): Real-time WhatsApp Notification Stream */}
        <div>
          <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '26px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={18} color="var(--wa-green)" />
                  <span>WhatsApp Activity</span>
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--wa-green-dark)', marginTop: '2px', fontWeight: '600' }}>
                  Sender Desk: +91 {systemConfig.businessPhone}
                </p>
              </div>

              <button 
                onClick={() => setActiveTab('whatsapp')}
                className="btn btn-outline btn-sm"
              >
                <span>Live View</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, overflowY: 'auto', maxHeight: '380px' }}>
              {recentActivities.length > 0 ? (
                recentActivities.map(msg => (
                  <div 
                    key={msg.id}
                    style={{
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      padding: '12px 14px',
                      fontSize: '13px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <strong style={{ color: 'var(--text-primary)' }}>
                        {msg.memberName}
                      </strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: '1.45', marginBottom: '6px' }}>
                      {msg.message.length > 85 ? `${msg.message.substring(0, 85)}...` : msg.message}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px' }}>
                      <span style={{ color: '#166534', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={12} />
                        <span>{msg.type}</span>
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        To: {msg.recipient}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No messages logged yet today.
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', marginTop: '16px', fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Owner Alert line:</span>
              <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--blue-primary)' }}>+91 {systemConfig.ownerPhone}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Program Distribution Proportion Bar (Blue Palette) */}
      <div className="card" style={{ padding: '28px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Dumbbell size={18} color="var(--blue-primary)" />
          <span>Active Membership Discipline Breakdown (Mysuru Studio)</span>
        </h4>

        {/* Multi-segment progress bar */}
        <div style={{ height: '14px', borderRadius: '8px', background: '#F1F5F9', overflow: 'hidden', display: 'flex', marginBottom: '18px' }}>
          <div 
            style={{ 
              width: `${(gymActive / (activeMembers.length || 1)) * 100}%`, 
              background: '#1E40AF' 
            }} 
            title={`Gym: ${gymActive} Members`}
          />
          <div 
            style={{ 
              width: `${(yogaActive / (activeMembers.length || 1)) * 100}%`, 
              background: '#2563EB' 
            }} 
            title={`Yoga: ${yogaActive} Members`}
          />
          <div 
            style={{ 
              width: `${(hybridActive / (activeMembers.length || 1)) * 100}%`, 
              background: '#60A5FA' 
            }} 
            title={`Hybrid Combo: ${hybridActive} Members`}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px', fontSize: '13.5px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '4px', background: '#1E40AF' }}></span>
            <span>Gym Members: <strong style={{ color: 'var(--text-primary)' }}>{gymActive}</strong> ({Math.round((gymActive / (activeMembers.length || 1)) * 100)}%)</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '4px', background: '#2563EB' }}></span>
            <span>Yoga Seekers: <strong style={{ color: 'var(--text-primary)' }}>{yogaActive}</strong> ({Math.round((yogaActive / (activeMembers.length || 1)) * 100)}%)</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '4px', background: '#60A5FA' }}></span>
            <span>Hybrid (Dual Pass): <strong style={{ color: 'var(--text-primary)' }}>{hybridActive}</strong> ({Math.round((hybridActive / (activeMembers.length || 1)) * 100)}%)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
