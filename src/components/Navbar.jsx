import React, { useState } from 'react';
import { useApp, computeLifecycleStatus } from '../context/AppContext';
import { 
  Bell, 
  Shield, 
  UserCheck, 
  Sparkles, 
  Plus, 
  Clock, 
  ChevronDown, 
  MapPin,
  Database
} from 'lucide-react';
import { CloudSyncModal } from './CloudSyncModal';

export const Navbar = ({ onOpenAddMember }) => {
  const { 
    systemConfig, 
    currentRole, 
    setCurrentRole, 
    members, 
    runDailyExpiryScan, 
    setActiveTab,
    isSupabaseConfigured,
    isCloudModalOpen,
    setIsCloudModalOpen
  } = useApp();

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  // Compute urgent expiring count (< 7 days)
  const expiringSoonCount = members.filter(m => {
    const status = computeLifecycleStatus(m);
    return status === 'Expiring Soon' || status === 'Expiring Today';
  }).length;

  return (
    <>
      <header 
        style={{
          background: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          padding: '14px 36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)'
        }}
      >
        {/* Brand & Studio Location */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img 
            src={systemConfig.logoUrl} 
            alt="Som YOGYM Logo" 
            style={{
              height: '46px',
              objectFit: 'contain',
              borderRadius: '6px'
            }} 
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--blue-primary)', fontWeight: '800' }}>
                CRM & Communication Engine
              </span>
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--blue-primary)' }}></span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600' }}>v2.4 Pro</span>
            </div>
            <span style={{ fontSize: '13.5px', color: 'var(--text-primary)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <MapPin size={13} color="var(--blue-primary)" />
              <span>Som YOGYM Studio • Mysuru</span>
            </span>
          </div>
        </div>

        {/* Official WhatsApp Gateway Numbers */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          {/* Business WhatsApp Sender */}
          <div 
            onClick={() => setActiveTab('whatsapp')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '7px 16px',
              borderRadius: '10px',
              background: '#F0FDF4',
              border: '1.5px solid #BBF7D0',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: 'var(--shadow-xs)'
            }}
            title="Official WhatsApp Business Sender for all member alerts in Mysuru"
          >
            <div className="pulse-indicator"></div>
            <div>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--wa-green-dark)', fontWeight: '800' }}>
                Gym WhatsApp Desk
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#166534', fontFamily: 'var(--font-mono)' }}>
                {systemConfig.formattedBusinessPhone}
              </div>
            </div>
          </div>

          {/* Owner WhatsApp Alert Receiver */}
          <div 
            onClick={() => setActiveTab('whatsapp')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '7px 16px',
              borderRadius: '10px',
              background: '#EFF6FF',
              border: '1.5px solid #BFDBFE',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: 'var(--shadow-xs)'
            }}
            title="Owner's WhatsApp number receiving real-time alerts"
          >
            <Bell size={16} color="var(--blue-primary)" />
            <div>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-primary)', fontWeight: '800' }}>
                Owner Alert Line (Master Som)
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#1E40AF', fontFamily: 'var(--font-mono)' }}>
                {systemConfig.formattedOwnerPhone}
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls, Cloud Badge & Role Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Cloud Database Sync Status Pill */}
          <button 
            onClick={() => setIsCloudModalOpen(true)}
            style={{
              background: isSupabaseConfigured ? 'rgba(240, 253, 244, 0.95)' : 'rgba(254, 243, 199, 0.95)',
              border: `1px solid ${isSupabaseConfigured ? '#86EFAC' : '#FCD34D'}`,
              borderRadius: '9999px',
              padding: '7px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              cursor: 'pointer',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
              transition: 'all 0.2s'
            }}
            title={isSupabaseConfigured ? "Supabase Cloud: Active (Click for details & sync)" : "Local Storage Mode (Click to connect Supabase)"}
          >
            <Database size={14} color={isSupabaseConfigured ? '#16A34A' : '#D97706'} />
            <span style={{ fontSize: '12px', fontWeight: '800', color: isSupabaseConfigured ? '#15803D' : '#B45309' }}>
              {isSupabaseConfigured ? 'Supabase Live' : 'Local Mode'}
            </span>
          </button>

          {/* Expiry Radar Pill */}
          <button 
            onClick={() => setActiveTab('subscriptions')}
            style={{
              background: expiringSoonCount > 0 ? 'rgba(239, 246, 255, 0.95)' : 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: `1px solid ${expiringSoonCount > 0 ? '#93C5FD' : '#E2E8F0'}`,
              borderRadius: '9999px',
              padding: '7px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)'
            }}
            title="View subscriptions expiring this week"
          >
            <Clock size={15} color="#2563EB" />
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A' }}>
              Radar: <strong style={{ color: '#1D4ED8' }}>{expiringSoonCount}</strong> Expiring
            </span>
          </button>

          {/* Daily Expiry Scanner Trigger */}
          <button 
            onClick={runDailyExpiryScan}
            className="btn btn-glass-subtle btn-sm"
            title="Scan members now and dispatch automated expiry notices via 7019292002"
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 18px' }}
          >
            <Sparkles size={14} color="#0F172A" />
            <span style={{ color: '#0F172A', fontWeight: '700' }}>Scan Expiries</span>
          </button>

          {/* Enroll Member Button */}
          <button 
            onClick={onOpenAddMember}
            className="btn btn-glass-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 18px' }}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span style={{ color: '#FFFFFF', fontWeight: '700' }}>New Member</span>
          </button>

          {/* Role Switcher (RBAC) */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              style={{
                background: currentRole === 'owner' ? '#0F172A' : 'rgba(255, 255, 255, 0.95)',
                color: currentRole === 'owner' ? '#FFFFFF' : '#0F172A',
                border: `1px solid ${currentRole === 'owner' ? '#2563EB' : '#E2E8F0'}`,
                borderRadius: '9999px',
                padding: '6px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                cursor: 'pointer',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)'
              }}
            >
              {currentRole === 'owner' ? (
                <Shield size={16} color="#60A5FA" />
              ) : (
                <UserCheck size={16} color="#2563EB" />
              )}
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '9.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: currentRole === 'owner' ? '#93C5FD' : '#64748B', fontWeight: '700' }}>
                  Mode
                </div>
                <div style={{ fontSize: '12px', fontWeight: '800', color: currentRole === 'owner' ? '#FFFFFF' : '#0F172A' }}>
                  {currentRole === 'owner' ? 'Owner Master' : 'Staff Desk'}
                </div>
              </div>
              <ChevronDown size={14} color={currentRole === 'owner' ? '#93C5FD' : '#64748B'} />
            </button>

            {roleDropdownOpen && (
              <div 
                style={{
                  position: 'absolute',
                  top: '115%',
                  right: 0,
                  width: '230px',
                  background: '#FFFFFF',
                  border: '1.5px solid #BFDBFE',
                  borderRadius: '12px',
                  padding: '8px',
                  boxShadow: 'var(--shadow-md)',
                  zIndex: 200
                }}
              >
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '6px 10px', borderBottom: '1px solid #E2E8F0', fontWeight: '700' }}>
                  SWITCH PERMISSION LEVEL
                </div>
                <button
                  onClick={() => { setCurrentRole('owner'); setRoleDropdownOpen(false); }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: currentRole === 'owner' ? '#EFF6FF' : 'transparent',
                    border: 'none',
                    color: currentRole === 'owner' ? '#1D4ED8' : 'var(--text-primary)',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '4px'
                  }}
                >
                  <Shield size={16} color="var(--blue-primary)" />
                  <div>
                    <div style={{ fontWeight: '800' }}>Master Som (Owner)</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Full Access & Analytics</div>
                  </div>
                </button>

                <button
                  onClick={() => { setCurrentRole('staff'); setRoleDropdownOpen(false); }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: currentRole === 'staff' ? '#EFF6FF' : 'transparent',
                    border: 'none',
                    color: currentRole === 'staff' ? '#1D4ED8' : 'var(--text-primary)',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '4px'
                  }}
                >
                  <UserCheck size={16} color="var(--text-muted)" />
                  <div>
                    <div style={{ fontWeight: '800' }}>Trainer / Front Desk</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Member Check-in & Renewal</div>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Cloud Sync Setup & Status Modal */}
      <CloudSyncModal 
        isOpen={isCloudModalOpen} 
        onClose={() => setIsCloudModalOpen(false)} 
      />
    </>
  );
};
