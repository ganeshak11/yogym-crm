import React, { useState } from 'react';
import { useApp, calculateDaysRemaining, formatDateDMY } from '../context/AppContext';
import { 
  CalendarClock, 
  Send, 
  RefreshCw, 
  Calendar,
  Phone
} from 'lucide-react';

export const Subscriptions = () => {
  const { 
    members, 
    setSelectedMemberForDetail, 
    setSelectedMemberForChat, 
    setSelectedMemberForRenew,
    sendDirectWhatsAppMessage,
    systemConfig,
    showToast 
  } = useApp();

  const [activeStage, setActiveStage] = useState('ALL');

  // Categorize members by lifecycle stages
  const categorized = {
    expiringToday: [],
    expiring3Days: [],
    expiring7Days: [],
    active: [],
    gracePeriod: [],
    expired: [],
    frozen: []
  };

  members.forEach(m => {
    if (m.isFrozen) {
      categorized.frozen.push(m);
      return;
    }
    const days = calculateDaysRemaining(m.endDate);
    if (days === 0) {
      categorized.expiringToday.push(m);
    } else if (days > 0 && days <= 3) {
      categorized.expiring3Days.push(m);
    } else if (days > 3 && days <= 7) {
      categorized.expiring7Days.push(m);
    } else if (days > 7) {
      categorized.active.push(m);
    } else if (days < 0 && days >= -3) {
      categorized.gracePeriod.push(m);
    } else {
      categorized.expired.push(m);
    }
  });

  // Batch trigger for specific category
  const handleBatchAlert = (memberList, alertCategory) => {
    if (memberList.length === 0) {
      showToast("No members in this stage to alert", "Empty Stage", "info");
      return;
    }

    memberList.forEach(m => {
      let text = '';
      if (alertCategory === '7-Day') {
        text = `Namaste ${m.name}! Your Som YOGYM ${m.program} pass in Mysuru will complete in 7 days on ${formatDateDMY(m.endDate)}. Renew this week to retain your workout slot and coach schedule! Desk: +91 ${systemConfig.businessPhone}`;
      } else if (alertCategory === '3-Day') {
        text = `Urgent: Only 3 days left on your Som YOGYM subscription (${formatDateDMY(m.endDate)}). Don't lose your fitness streak! Reply to renew with Master Som.`;
      } else if (alertCategory === 'Grace') {
        text = `Pranam ${m.name}! Your Som YOGYM plan ended on ${formatDateDMY(m.endDate)}. We have held your usual mat slot in our 3-Day Grace Window. Hope to see you today!`;
      }
      sendDirectWhatsAppMessage(m.id, text, `Automated ${alertCategory} Expiry Notice`);
    });

    showToast(`Dispatched ${memberList.length} ${alertCategory} WhatsApp alerts via +91 ${systemConfig.businessPhone}!`, "Batch Alerts Dispatched", "blue");
  };

  const stages = [
    { id: 'expiringToday', title: 'Expiring Today', count: categorized.expiringToday.length, color: '#1D4ED8', members: categorized.expiringToday, badge: 'Urgent' },
    { id: 'expiring3Days', title: 'Expiring in 1-3 Days', count: categorized.expiring3Days.length, color: '#2563EB', members: categorized.expiring3Days, badge: 'Critical' },
    { id: 'expiring7Days', title: 'Expiring in 4-7 Days', count: categorized.expiring7Days.length, color: '#3B82F6', members: categorized.expiring7Days, badge: 'Warning' },
    { id: 'gracePeriod', title: 'Grace Period (1-3 Days Past)', count: categorized.gracePeriod.length, color: '#60A5FA', members: categorized.gracePeriod, badge: 'Win-back' },
    { id: 'active', title: 'Healthy Active (> 7 Days)', count: categorized.active.length, color: '#1E40AF', members: categorized.active, badge: 'Normal' },
    { id: 'expired', title: 'Expired (> 3 Days Past)', count: categorized.expired.length, color: '#64748B', members: categorized.expired, badge: 'Inactive' },
    { id: 'frozen', title: 'Frozen / On Hold', count: categorized.frozen.length, color: '#94A3B8', members: categorized.frozen, badge: 'Paused' }
  ];

  const displayedStages = activeStage === 'ALL' ? stages : stages.filter(s => s.id === activeStage);

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CalendarClock size={26} color="var(--blue-primary)" />
            <span>Subscription Lifecycle & Expiry Board</span>
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '3px' }}>
            Monitor member tenures across all stages: active health, 7-day warnings, and grace periods at Som YOGYM, Mysuru.
          </p>
        </div>

        {/* Global Batch Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => handleBatchAlert(categorized.expiring3Days, '3-Day')}
            className="btn btn-glass-primary btn-sm"
            disabled={categorized.expiring3Days.length === 0}
            title="Dispatch urgent 3-day warnings via 7019292002"
          >
            <Send size={14} />
            <span>Alert 3-Day Due ({categorized.expiring3Days.length})</span>
          </button>

          <button 
            onClick={() => handleBatchAlert(categorized.expiring7Days, '7-Day')}
            className="btn btn-glass-wa btn-sm"
            disabled={categorized.expiring7Days.length === 0}
            title="Dispatch 7-day reminders via 7019292002"
          >
            <Send size={14} />
            <span>Alert 7-Day Due ({categorized.expiring7Days.length})</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs by Lifecycle Stage (Horizontal Scroll on Mobile) */}
      <div 
        className="horizontal-scroll-tabs"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          paddingBottom: '12px',
          marginBottom: '24px'
        }}
      >
        <button
          onClick={() => setActiveStage('ALL')}
          style={{
            padding: '9px 18px',
            borderRadius: '10px',
            border: activeStage === 'ALL' ? '1.5px solid var(--blue-primary)' : '1px solid #E2E8F0',
            background: activeStage === 'ALL' ? '#EFF6FF' : '#FFFFFF',
            color: activeStage === 'ALL' ? '#1D4ED8' : 'var(--text-secondary)',
            fontSize: '13.5px',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-xs)'
          }}
        >
          All Stages ({members.length})
        </button>

        {stages.map(st => (
          <button
            key={st.id}
            onClick={() => setActiveStage(st.id)}
            style={{
              padding: '9px 16px',
              borderRadius: '10px',
              border: activeStage === st.id ? `2px solid ${st.color}` : '1px solid #E2E8F0',
              background: activeStage === st.id ? '#EFF6FF' : '#FFFFFF',
              color: activeStage === st.id ? '#1E40AF' : 'var(--text-primary)',
              fontSize: '13px',
              fontWeight: activeStage === st.id ? '700' : '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: 'var(--shadow-xs)'
            }}
          >
            <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: st.color }}></span>
            <span>{st.title}</span>
            <strong style={{ color: st.color }}>({st.count})</strong>
          </button>
        ))}
      </div>

      {/* Stage Grid Columns */}
      <div className="grid grid-cols-1 gap-6">
        {displayedStages.map(stage => (
          <div key={stage.id} className="card" style={{ borderLeft: `4px solid ${stage.color}`, padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: stage.color }}></span>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {stage.title}
                </h3>
                <span 
                  style={{
                    fontSize: '12px',
                    fontWeight: '700',
                    padding: '3px 10px',
                    borderRadius: '12px',
                    background: '#EFF6FF',
                    color: stage.color,
                    border: `1px solid ${stage.color}33`
                  }}
                >
                  {stage.count} Members
                </span>
              </div>

              {stage.members.length > 0 && ['expiringToday', 'expiring3Days', 'expiring7Days', 'gracePeriod'].includes(stage.id) && (
                <button
                  onClick={() => handleBatchAlert(stage.members, stage.id.includes('3') ? '3-Day' : stage.id.includes('7') ? '7-Day' : 'Grace')}
                  className="btn btn-outline btn-sm"
                  style={{ fontSize: '12.5px' }}
                >
                  <Send size={13} />
                  <span>Dispatch WhatsApp To All {stage.members.length}</span>
                </button>
              )}
            </div>

            {stage.members.length > 0 ? (
              <div className="grid grid-cols-3 gap-4">
                {stage.members.map(m => {
                  const days = calculateDaysRemaining(m.endDate);
                  return (
                    <div 
                      key={m.id}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        padding: '18px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '14px',
                        boxShadow: 'var(--shadow-xs)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span 
                            onClick={() => setSelectedMemberForDetail(m)}
                            style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)', cursor: 'pointer' }}
                          >
                            {m.name}
                          </span>
                          <span className="badge badge-blue">
                            {m.program}
                          </span>
                        </div>

                        <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Phone size={13} color="var(--blue-primary)" />
                            <span style={{ fontFamily: 'var(--font-mono)' }}>+91 {m.phone}</span>
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Calendar size={13} color="var(--text-muted)" />
                            <span>Active: <strong>{formatDateDMY(m.startDate)}</strong> → <strong style={{ color: 'var(--blue-primary)' }}>{formatDateDMY(m.endDate)}</strong></span>
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '12px' }}>
                        <span 
                          style={{
                            fontSize: '12px',
                            fontWeight: '700',
                            color: stage.color
                          }}
                        >
                          {days > 0 ? `${days} Days Left` : days === 0 ? 'Due Today' : `${Math.abs(days)} Days Ago`}
                        </span>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            onClick={() => setSelectedMemberForChat(m)}
                            className="btn btn-glass-wa btn-sm"
                            style={{ padding: '6px 10px' }}
                            title="Chat via WhatsApp"
                          >
                            <Send size={13} />
                          </button>

                          <button
                            onClick={() => setSelectedMemberForRenew(m)}
                            className="btn btn-glass-subtle btn-sm"
                            style={{ padding: '6px 10px' }}
                            title="Renew Plan"
                          >
                            <RefreshCw size={13} color="#0F172A" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                No members currently in this stage.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
