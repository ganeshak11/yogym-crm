import React, { useState } from 'react';
import { todayStr as studioToday, endDateAfterFreeze, renewMember } from '../lib/membership';
import { useApp, calculateDaysRemaining, formatDateDMY } from '../context/AppContext';
import { X, RefreshCw, Calendar, CheckCircle2, MessageSquare, Bell } from 'lucide-react';
import confetti from 'canvas-confetti';

export const RenewModal = () => {
  const { 
    selectedMemberForRenew, 
    setSelectedMemberForRenew, 
    renewSubscription,
    systemConfig 
  } = useApp();

  const [duration, setDuration] = useState('3 Months');
  const [customStart, setCustomStart] = useState('');

  if (!selectedMemberForRenew) return null;

  const member = selectedMemberForRenew;
  // Days spent frozen are given back before the renewal is added.
  const daysLeft = calculateDaysRemaining(endDateAfterFreeze(member));
  const newEndDate = renewMember(member, duration, customStart || null).endDate;

  const handleConfirmRenew = async () => {
    if (!await renewSubscription(member.id, duration, customStart || null)) return;
    
    // Confetti celebration
    try {
      confetti({
        particleCount: 65,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#2563EB', '#25D366', '#FFFFFF']
      });
    } catch {
      // ignore
    }

    setSelectedMemberForRenew(null);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog animate-fade-in" style={{ maxWidth: '600px', padding: 0 }}>
        {/* Header */}
        <div 
          style={{
            padding: '22px 28px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#F8FAFC'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div 
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #BFDBFE'
              }}
            >
              <RefreshCw size={20} color="var(--blue-primary)" />
            </div>
            <div>
              <h3 style={{ fontSize: '19px', fontWeight: '800', color: 'var(--text-primary)' }}>
                Renew Subscription (Mysuru Studio)
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--blue-primary)', fontWeight: '700' }}>
                {member.name} • {member.program}
              </p>
            </div>
          </div>

          <button 
            onClick={() => setSelectedMemberForRenew(null)}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div style={{ padding: '28px' }}>
          {/* Current Membership Status Card */}
          <div 
            style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '16px 18px',
              marginBottom: '22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: '700' }}>
                Current Subscription
              </div>
              <div style={{ fontSize: '16px', fontWeight: '800', color: 'var(--text-primary)', marginTop: '2px' }}>
                {member.program} ({member.planDuration})
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Expires: <strong style={{ color: 'var(--blue-primary)' }}>{formatDateDMY(member.endDate)}</strong>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span 
                className="badge badge-blue"
                style={{ fontSize: '12.5px', padding: '5px 12px' }}
              >
                {daysLeft > 0 ? `${daysLeft} Days Remaining` : daysLeft === 0 ? 'Expires Today' : `Expired ${Math.abs(daysLeft)} Days Ago`}
              </span>
            </div>
          </div>

          {/* Resumption date for expired members */}
          {daysLeft <= 0 && (
            <div style={{ marginBottom: '18px', background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '12px 16px', borderRadius: '10px' }}>
              <label style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>
                Effective Resumption Start Date:
              </label>
              <input 
                type="date"
                value={customStart || studioToday()}
                onChange={e => setCustomStart(e.target.value)}
                className="input-field"
                style={{ fontSize: '13px', background: '#FFFFFF' }}
              />
            </div>
          )}

          {/* Select Renewal Duration */}
          <div style={{ marginBottom: '22px' }}>
            <label className="form-label" style={{ marginBottom: '10px', display: 'block' }}>
              Select Renewal Extension
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['1 Month', '3 Months', '6 Months', '12 Months'].map(d => {
                const isSelected = duration === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    style={{
                      padding: '12px 10px',
                      borderRadius: '10px',
                      border: isSelected ? '2px solid var(--blue-primary)' : '1px solid #E2E8F0',
                      background: isSelected ? '#EFF6FF' : '#FFFFFF',
                      color: isSelected ? '#1D4ED8' : 'var(--text-primary)',
                      fontWeight: isSelected ? '800' : '600',
                      fontSize: '13.5px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      textAlign: 'center'
                    }}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          {/* New End Date Display */}
          <div 
            style={{
              background: '#FFFFFF',
              border: '2px solid var(--blue-primary)',
              borderRadius: '12px',
              padding: '16px 20px',
              marginBottom: '22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Calendar size={20} color="var(--blue-primary)" />
              <div>
                <div style={{ fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-primary)', fontWeight: '800' }}>
                  Calculated New End Date (DD/MM/YYYY)
                </div>
                <div style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
                  {formatDateDMY(newEndDate)}
                </div>
              </div>
            </div>

            <span className="badge badge-blue" style={{ fontSize: '12.5px', padding: '5px 12px' }}>
              + {duration} Extension
            </span>
          </div>

          {/* Automated WhatsApp Notifications Preview */}
          <div 
            style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '24px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MessageSquare size={15} color="var(--wa-green-dark)" />
                <span style={{ fontSize: '12.5px', fontWeight: '800', color: 'var(--wa-green-dark)' }}>
                  Automated Outbound WhatsApp (From +91 {systemConfig.businessPhone})
                </span>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Trigger: Instant On Click</span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic', background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '10px 14px', borderRadius: '8px', lineHeight: '1.45' }}>
              "Thank you {member.name}! Your Som YOGYM {member.program} subscription has been renewed for {duration}. New End Date: {formatDateDMY(newEndDate)}. Stay disciplined! Desk: +91 {systemConfig.businessPhone}"
            </p>
            <div style={{ marginTop: '10px', fontSize: '12px', color: 'var(--blue-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Bell size={13} color="var(--blue-primary)" />
              <span>Owner alert simultaneously sent to <strong>+91 {systemConfig.ownerPhone}</strong></span>
            </div>
          </div>

          {/* Footer Buttons with iPhone Glass Style */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '14px' }}>
            <button 
              type="button" 
              onClick={() => setSelectedMemberForRenew(null)} 
              className="btn btn-glass btn-sm"
              style={{ padding: '9px 20px', border: '1px solid #CBD5E1' }}
            >
              <span style={{ color: '#0F172A', fontWeight: '700' }}>Cancel</span>
            </button>
            <button 
              type="button" 
              onClick={handleConfirmRenew} 
              className="btn btn-glass-primary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 22px' }}
            >
              <CheckCircle2 size={17} />
              <span style={{ color: '#FFFFFF', fontWeight: '700' }}>Confirm Renewal & Dispatch Alerts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
