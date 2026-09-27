import React, { useState } from 'react';
import { useApp, computeLifecycleStatus, formatDateDMY } from '../context/AppContext';
import { 
  Radio, 
  Send, 
  Users, 
  CheckCheck, 
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const Broadcasts = () => {
  const { 
    members, 
    systemConfig, 
    dispatchBroadcast, 
    showToast 
  } = useApp();

  const [targetAudience, setTargetAudience] = useState('active');
  const [campaignTitle, setCampaignTitle] = useState('International Yoga & Strength Weekend');
  const [messageBody, setMessageBody] = useState(
    `*Som YOGYM Special Announcement*\n\nDear {{name}},\n\nGet ready to elevate your fitness! This weekend at Som YOGYM, we are hosting special masterclasses:\n\n- Sunrise Yin Yoga & Sound Healing: 06:30 AM\n- Heavy Bench Press Workshop: 10:00 AM\n\nComplimentary for all active members. Maintain your discipline!\n\nLocation: Som YOGYM Studio, 80ft Road, Mysuru\nWhatsApp Desk: +91 70192 92002`
  );

  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);

  // Calculate recipients count dynamically
  const targetMembers = members.filter(m => {
    const status = computeLifecycleStatus(m);
    if (targetAudience === 'all') return true;
    if (targetAudience === 'active') return status === 'Active';
    if (targetAudience === 'expiring_soon') return status === 'Expiring Soon' || status === 'Expiring Today';
    if (targetAudience === 'expired') return status === 'Expired' || status === 'Grace Period';
    if (targetAudience === 'gym') return m.program === 'Gym';
    if (targetAudience === 'yoga') return m.program === 'Yoga';
    if (targetAudience === 'hybrid') return m.program === 'Hybrid';
    return true;
  });

  const sampleMember = targetMembers[0] || members[0];
  const previewText = sampleMember 
    ? messageBody
        .replace(/{{name}}/g, sampleMember.name)
        .replace(/{{program}}/g, sampleMember.program)
        .replace(/{{end_date}}/g, formatDateDMY(sampleMember.endDate))
    : messageBody;

  const handleStartBroadcast = () => {
    if (targetMembers.length === 0) {
      showToast("No members match the selected audience criteria", "Empty Audience", "warning");
      return;
    }

    setIsSending(true);
    setSendProgress(0);

    let current = 0;
    const total = targetMembers.length;
    const interval = setInterval(() => {
      current++;
      setSendProgress(Math.round((current / total) * 100));
      if (current >= total) {
        clearInterval(interval);
        dispatchBroadcast(targetAudience, messageBody, campaignTitle);
        setIsSending(false);

        // Confetti celebration
        try {
          confetti({
            particleCount: 75,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#2563EB', '#25D366', '#FFFFFF']
          });
        } catch {}
      }
    }, 100);
  };

  const presetCampaigns = [
    {
      title: "Festive Pre-Season Renewal Privilege",
      audience: "expiring_soon",
      text: "*EXCLUSIVE MEMBER PRIVILEGE*\n\nDear {{name}},\n\nRenew your Som YOGYM {{program}} pass before your end date ({{end_date}}) and receive 15 Extra Complimentary Days added to your account!\n\nKeep your fitness streak unbroken. Reply RENEW to lock in your extension with Master Som in Mysuru.\n\nDesk: +91 70192 92002"
    },
    {
      title: "Workout Buddy Guest Passes Week",
      audience: "active",
      text: "*BRING A WORKOUT BUDDY TO SOM YOGYM*\n\nHey {{name}}!\n\nFitness is better together. As an active member, you are invited to bring a friend, family member, or colleague for 3 complimentary guest passes this week at our Mysuru studio.\n\nShow them why Som YOGYM is The Bench Of Fitness! Reply BUDDY to activate passes."
    },
    {
      title: "Win-Back & Reactivation Invitation",
      audience: "expired",
      text: "Namaste {{name}}!\n\nWe miss seeing your energy at Som YOGYM, Mysuru. Your fitness goal is waiting for you! Re-join your {{program}} batch this week with zero re-admission fee and immediate locker booking.\n\nReply START or visit our reception desk today!"
    }
  ];

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Page Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Radio size={26} color="var(--wa-green-dark)" />
            <span>Mass WhatsApp Broadcast Campaigns</span>
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '3px' }}>
            Broadcast offers, events, and gym announcements to targeted members across Mysuru from +91 {systemConfig.businessPhone}.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span 
            style={{ 
              fontSize: '12.5px', 
              padding: '6px 16px', 
              borderRadius: '9999px',
              background: '#F0FDF4',
              color: '#166534',
              border: '1px solid #BBF7D0',
              fontWeight: '700'
            }}
          >
            Sender: +91 {systemConfig.businessPhone}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left 2 Columns: Broadcast Composer */}
        <div style={{ gridColumn: 'span 2' }}>
          <div className="card" style={{ marginBottom: '20px', padding: '28px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '18px' }}>
              Step 1: Choose Target Audience Segment
            </h3>

            <div className="grid grid-cols-3 gap-3" style={{ marginBottom: '24px' }}>
              {[
                { id: 'active', label: 'All Active Members', desc: 'Current active trainees' },
                { id: 'expiring_soon', label: 'Expiring in 7 Days', desc: 'Urgent renewal targets' },
                { id: 'expired', label: 'Expired / Grace Period', desc: 'Win-back campaigns' },
                { id: 'gym', label: 'Gym Members Only', desc: 'Iron floor & weights' },
                { id: 'yoga', label: 'Yoga Seekers Only', desc: 'Ashtanga & Shala' },
                { id: 'all', label: 'All Registered Members', desc: 'Entire customer database' }
              ].map(aud => {
                const isSelected = targetAudience === aud.id;
                return (
                  <button
                    key={aud.id}
                    type="button"
                    onClick={() => setTargetAudience(aud.id)}
                    style={{
                      background: isSelected ? '#EFF6FF' : '#FFFFFF',
                      border: isSelected ? '2px solid var(--blue-primary)' : '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '14px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      boxShadow: 'var(--shadow-xs)'
                    }}
                  >
                    <div style={{ fontSize: '14px', fontWeight: '700', color: isSelected ? '#1D4ED8' : 'var(--text-primary)' }}>
                      {aud.label}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
                      {aud.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Recipient Counter Banner */}
            <div 
              style={{
                background: '#EFF6FF',
                border: '1.5px solid #BFDBFE',
                borderRadius: '12px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '24px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Users size={20} color="var(--blue-primary)" />
                <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                  Targeted Recipients: <strong style={{ color: 'var(--blue-primary)', fontSize: '17px' }}>{targetMembers.length} Members</strong>
                </span>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Zero SMS cost • Native WhatsApp Business Cloud API
              </span>
            </div>

            {/* Presets */}
            <div style={{ marginBottom: '22px' }}>
              <span style={{ fontSize: '12px', color: 'var(--blue-primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '10px' }}>
                Quick Preset Campaigns:
              </span>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {presetCampaigns.map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setCampaignTitle(preset.title);
                      setTargetAudience(preset.audience);
                      setMessageBody(preset.text);
                    }}
                    className="btn btn-glass-subtle btn-sm"
                    style={{ fontSize: '12.5px', padding: '6px 14px' }}
                  >
                    <span style={{ color: '#0F172A', fontWeight: '600' }}>{preset.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Campaign Title */}
            <div className="form-group">
              <label className="form-label">Campaign Reference Title</label>
              <input 
                type="text"
                className="form-input"
                value={campaignTitle}
                onChange={e => setCampaignTitle(e.target.value)}
              />
            </div>

            {/* Message Body */}
            <div className="form-group">
              <label className="form-label">WhatsApp Broadcast Message (Supports *bold*, variables)</label>
              <textarea 
                rows={7}
                className="form-textarea"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '13.5px', lineHeight: '1.5' }}
                value={messageBody}
                onChange={e => setMessageBody(e.target.value)}
              />
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                Available dynamic tags: <code style={{ color: 'var(--blue-primary)', background: '#EFF6FF', padding: '2px 6px', borderRadius: '4px' }}>{"{{name}}"}</code>, <code style={{ color: 'var(--blue-primary)', background: '#EFF6FF', padding: '2px 6px', borderRadius: '4px' }}>{"{{program}}"}</code>, <code style={{ color: 'var(--blue-primary)', background: '#EFF6FF', padding: '2px 6px', borderRadius: '4px' }}>{"{{end_date}}"}</code> (Formatted as DD/MM/YYYY)
              </div>
            </div>

            {/* Sending Progress Bar */}
            {isSending && (
              <div style={{ margin: '20px 0', background: '#F8FAFC', padding: '16px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700', marginBottom: '8px', color: 'var(--text-primary)' }}>
                  <span>Dispatching WhatsApp Broadcast...</span>
                  <span style={{ color: 'var(--blue-primary)' }}>{sendProgress}%</span>
                </div>
                <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div 
                    style={{ 
                      width: `${sendProgress}%`, 
                      height: '100%', 
                      background: 'var(--blue-primary)', 
                      transition: 'width 0.1s ease' 
                    }} 
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button 
                type="button"
                onClick={handleStartBroadcast}
                disabled={isSending || targetMembers.length === 0}
                className="btn btn-glass-wa btn-lg"
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 28px' }}
              >
                <Send size={18} />
                <span style={{ color: '#FFFFFF', fontWeight: '700' }}>{isSending ? `Sending (${sendProgress}%)...` : `Broadcast to ${targetMembers.length} Members Now`}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live Smartphone Preview */}
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--blue-primary)', fontWeight: '800', marginBottom: '12px' }}>
              Live WhatsApp Recipient Preview
            </span>

            <div className="phone-mockup">
              {/* Phone Header Bar */}
              <div className="wa-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img 
                    src={systemConfig.logoUrl} 
                    alt="Som YOGYM" 
                    style={{ width: '34px', height: '34px', objectFit: 'contain', background: '#FFFFFF', borderRadius: '50%', padding: '2px' }} 
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '13.5px', fontWeight: '700', color: '#E9EDEF' }}>
                        Som YOGYM
                      </span>
                      <ShieldCheck size={14} color="var(--wa-green)" />
                    </div>
                    <div style={{ fontSize: '11px', color: '#8696A0' }}>
                      +91 {systemConfig.businessPhone} • Mysuru
                    </div>
                  </div>
                </div>
              </div>

              {/* Phone Screen Chat Bubble */}
              <div className="phone-screen" style={{ padding: '18px' }}>
                <div style={{ alignSelf: 'center', background: '#182229', padding: '5px 12px', borderRadius: '6px', fontSize: '11px', color: '#8696A0', marginBottom: '16px' }}>
                  TODAY
                </div>

                <div className="wa-bubble-sent" style={{ width: '92%', maxWidth: '92%' }}>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.45', fontSize: '13px' }}>
                    {previewText}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', marginTop: '6px', fontSize: '10.5px', color: '#8696A0' }}>
                    <span>Just now</span>
                    <CheckCheck size={14} color="#53BDEB" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
