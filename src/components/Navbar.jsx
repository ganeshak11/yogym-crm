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
  Database,
  LogOut
} from 'lucide-react';
import { CloudSyncModal } from './CloudSyncModal';

export const Navbar = ({ onOpenAddMember }) => {
  const { 
    systemConfig, 
    currentRole, 
    setCurrentRole, 
    currentUser,
    logout,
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
      <header className="navbar-header">
        {/* Brand & Studio Location */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <img 
            src={systemConfig.logoUrl} 
            alt="Som YOGYM Logo" 
            className="navbar-brand-logo"
            style={{
              height: '38px',
              objectFit: 'contain',
              borderRadius: '6px',
              flexShrink: 0
            }} 
          />
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--blue-primary)', fontWeight: '800', whiteSpace: 'nowrap' }}>
                Som YOGYM
              </span>
              <span className="navbar-subtitle" style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--blue-primary)' }}></span>
              <span className="navbar-subtitle" style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: '600' }}>CRM v2.4</span>
            </div>
            <span className="navbar-subtitle" style={{ fontSize: '12.5px', color: 'var(--text-primary)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
              <MapPin size={12} color="var(--blue-primary)" />
              <span>Mysuru Studio</span>
            </span>
          </div>
        </div>

        {/* Official WhatsApp Gateway Numbers (Hidden on narrow mobile screens) */}
        <div className="navbar-gateways" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Business WhatsApp Sender */}
          <div 
            onClick={() => setActiveTab('whatsapp')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '10px',
              background: '#F0FDF4',
              border: '1.5px solid #BBF7D0',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: 'var(--shadow-xs)'
            }}
            title="Official WhatsApp Business Sender in Mysuru"
          >
            <div className="pulse-indicator"></div>
            <div>
              <div style={{ fontSize: '9.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--wa-green-dark)', fontWeight: '800' }}>
                Gym Desk
              </div>
              <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#166534', fontFamily: 'var(--font-mono)' }}>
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
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '10px',
              background: '#EFF6FF',
              border: '1.5px solid #BFDBFE',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: 'var(--shadow-xs)'
            }}
            title="Owner's WhatsApp alert receiver line"
          >
            <Bell size={15} color="var(--blue-primary)" />
            <div>
              <div style={{ fontSize: '9.5px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-primary)', fontWeight: '800' }}>
                Master Som Alert
              </div>
              <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#1E40AF', fontFamily: 'var(--font-mono)' }}>
                {systemConfig.formattedOwnerPhone}
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls, Cloud Badge & Role Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {/* Cloud Database Sync Status Pill */}
          <button 
            onClick={() => setIsCloudModalOpen(true)}
            className="navbar-cloud-pill"
            style={{
              background: isSupabaseConfigured ? 'rgba(240, 253, 244, 0.95)' : 'rgba(254, 243, 199, 0.95)',
              border: `1px solid ${isSupabaseConfigured ? '#86EFAC' : '#FCD34D'}`,
              borderRadius: '9999px',
              padding: '6px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)',
              transition: 'all 0.2s'
            }}
            title={isSupabaseConfigured ? "Supabase Cloud: Active (Click for details)" : "Local Storage Mode (Click to connect Supabase)"}
          >
            <Database size={13} color={isSupabaseConfigured ? '#16A34A' : '#D97706'} />
            <span className="navbar-cloud-text" style={{ fontSize: '11.5px', fontWeight: '800', color: isSupabaseConfigured ? '#15803D' : '#B45309' }}>
              {isSupabaseConfigured ? 'Supabase Live' : 'Local'}
            </span>
          </button>

          {/* Expiry Radar Pill (Desktop/Tablet) */}
          <button 
            onClick={() => setActiveTab('subscriptions')}
            className="navbar-radar-pill desktop-only"
            style={{
              background: expiringSoonCount > 0 ? 'rgba(239, 246, 255, 0.95)' : 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(12px)',
              border: `1px solid ${expiringSoonCount > 0 ? '#93C5FD' : '#E2E8F0'}`,
              borderRadius: '9999px',
              padding: '6px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)'
            }}
            title="View subscriptions expiring this week"
          >
            <Clock size={14} color="#2563EB" />
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#0F172A' }}>
              Radar: <strong style={{ color: '#1D4ED8' }}>{expiringSoonCount}</strong>
            </span>
          </button>

          {/* Daily Expiry Scanner Trigger (Desktop) */}
          <button 
            onClick={runDailyExpiryScan}
            className="btn btn-glass-subtle btn-sm navbar-scanner-btn desktop-only"
            title="Scan members now and dispatch automated expiry notices"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px' }}
          >
            <Sparkles size={13} color="#0F172A" />
            <span style={{ color: '#0F172A', fontWeight: '700', fontSize: '12px' }}>Scan Expiries</span>
          </button>

          {/* Enroll Member Button (Desktop) */}
          <button 
            onClick={onOpenAddMember}
            className="btn btn-glass-primary btn-sm navbar-enroll-btn desktop-only"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px' }}
          >
            <Plus size={15} strokeWidth={2.5} />
            <span style={{ color: '#FFFFFF', fontWeight: '700', fontSize: '12.5px' }}>Enroll</span>
          </button>

          {/* Role Switcher & User Profile Menu */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              style={{
                background: currentRole === 'owner' ? '#0F172A' : 'rgba(255, 255, 255, 0.95)',
                color: currentRole === 'owner' ? '#FFFFFF' : '#0F172A',
                border: `1px solid ${currentRole === 'owner' ? '#2563EB' : '#E2E8F0'}`,
                borderRadius: '9999px',
                padding: '5px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 2px 6px rgba(15, 23, 42, 0.05)'
              }}
            >
              {currentRole === 'owner' ? (
                <Shield size={15} color="#60A5FA" />
              ) : (
                <UserCheck size={15} color="#2563EB" />
              )}
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.06em', color: currentRole === 'owner' ? '#93C5FD' : '#64748B', fontWeight: '700' }}>
                  {currentUser?.name || (currentRole === 'owner' ? 'Som' : 'Staff')}
                </div>
                <div style={{ fontSize: '11px', fontWeight: '800', color: currentRole === 'owner' ? '#FFFFFF' : '#0F172A' }}>
                  {currentRole === 'owner' ? 'Owner' : 'Staff'}
                </div>
              </div>
              <ChevronDown size={13} color={currentRole === 'owner' ? '#93C5FD' : '#64748B'} />
            </button>

            {roleDropdownOpen && (
              <div 
                style={{
                  position: 'absolute',
                  top: '115%',
                  right: 0,
                  width: '240px',
                  background: '#FFFFFF',
                  border: '1.5px solid #BFDBFE',
                  borderRadius: '14px',
                  padding: '8px',
                  boxShadow: 'var(--shadow-md)',
                  zIndex: 200
                }}
              >
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '6px 10px', borderBottom: '1px solid #E2E8F0', fontWeight: '700' }}>
                  LOGGED IN USER: {currentUser?.name || 'Master Som'}
                </div>

                <div style={{ fontSize: '10px', color: '#94A3B8', padding: '6px 10px 2px', textTransform: 'uppercase', fontWeight: '700' }}>
                  SWITCH PERMISSIONS
                </div>

                <button
                  onClick={() => { setCurrentRole('owner'); setRoleDropdownOpen(false); }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: currentRole === 'owner' ? '#EFF6FF' : 'transparent',
                    border: 'none',
                    color: currentRole === 'owner' ? '#1D4ED8' : 'var(--text-primary)',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '2px'
                  }}
                >
                  <Shield size={15} color="var(--blue-primary)" />
                  <div>
                    <div style={{ fontWeight: '800' }}>Master Som (Owner)</div>
                    <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Full Access & Analytics</div>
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
                    padding: '8px 10px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '2px'
                  }}
                >
                  <UserCheck size={15} color="var(--text-muted)" />
                  <div>
                    <div style={{ fontWeight: '800' }}>Trainer / Front Desk</div>
                    <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>Member Check-in & Renewal</div>
                  </div>
                </button>

                {/* Logout Button */}
                <div style={{ borderTop: '1px solid #F1F5F9', marginTop: '6px', paddingTop: '6px' }}>
                  <button
                    onClick={() => { setRoleDropdownOpen(false); logout(); }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: '#FEF2F2',
                      border: 'none',
                      color: '#DC2626',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontWeight: '700'
                    }}
                  >
                    <LogOut size={15} color="#DC2626" />
                    <span>Log Out from Studio</span>
                  </button>
                </div>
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
