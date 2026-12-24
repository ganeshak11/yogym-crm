import React, { useState } from 'react';
import { todayStr as studioToday } from '../lib/membership';
import { isDemo } from '../lib/supabase';
import { useApp, computeLifecycleStatus } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Dumbbell, 
  Flame, 
  MessageSquare, 
  Menu, 
  X, 
  Timer, 
  Megaphone, 
  Trophy, 
  Activity, 
  ShieldAlert, 
  LogOut, 
  Database, 
  ChevronRight,
  UserSearch,
  Tag,
  Fingerprint
} from 'lucide-react';

export const MobileNav = () => {
  const { 
    activeTab, 
    setActiveTab, 
    currentUser, 
    logout, 
    members, 
    attendance,
    currentRole,
    runDailyExpiryScan,
    isSupabaseConfigured,
    setIsCloudModalOpen,
    showToast
  } = useApp();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const todayStr = studioToday();
  const todayCheckedInCount = (attendance || []).filter(a => a.date === todayStr).length;

  const expiringCount = members.filter(m => {
    const s = computeLifecycleStatus(m);
    return s === 'Expiring Soon' || s === 'Expiring Today';
  }).length;

  const handleSelectTab = (tabId, requiresOwner = false) => {
    if (requiresOwner && currentRole !== 'owner') {
      showToast("Access Restricted: Owner authorization required.", "Security Guard", "warning");
      return;
    }
    setActiveTab(tabId);
    setIsDrawerOpen(false);
  };

  return (
    <>
      {/* Fixed Mobile Bottom Bar (visible only on <= 768px via CSS) */}
      <nav className="mobile-bottom-nav">
        <button
          onClick={() => handleSelectTab('dashboard')}
          className={`mobile-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => handleSelectTab('members')}
          className={`mobile-nav-item ${activeTab === 'members' ? 'active' : ''}`}
        >
          <div style={{ position: 'relative' }}>
            <Dumbbell size={20} />
            <span className="mobile-nav-badge">{members.length}</span>
          </div>
          <span>Athletes</span>
        </button>

        {/* Center Prominent Attendance Quick Action */}
        <button
          onClick={() => handleSelectTab('attendance')}
          className="mobile-nav-center-btn"
          title="Daily Check-In Terminal"
        >
          <div className="mobile-nav-center-inner">
            <Flame size={22} color="#FFFFFF" />
            {todayCheckedInCount > 0 && (
              <span className="mobile-center-badge">{todayCheckedInCount}</span>
            )}
          </div>
          <span style={{ fontSize: '10px', fontWeight: '800', marginTop: '2px', color: activeTab === 'attendance' ? '#2563EB' : '#64748B' }}>
            Check-In
          </span>
        </button>

        <button
          onClick={() => handleSelectTab('whatsapp')}
          className={`mobile-nav-item ${activeTab === 'whatsapp' ? 'active' : ''}`}
        >
          <MessageSquare size={20} />
          <span>WhatsApp</span>
        </button>

        <button
          onClick={() => setIsDrawerOpen(true)}
          className={`mobile-nav-item ${isDrawerOpen ? 'active' : ''}`}
        >
          <Menu size={20} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Slide-Up Drawer Menu */}
      {isDrawerOpen && (
        <div 
          className="modal-backdrop" 
          onClick={() => setIsDrawerOpen(false)}
          style={{ zIndex: 10000, alignItems: 'flex-end', padding: 0 }}
        >
          <div 
            className="mobile-drawer-sheet animate-fade-in"
            onClick={e => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div 
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: currentRole === 'owner' ? '#1E293B' : '#EFF6FF',
                    color: currentRole === 'owner' ? '#60A5FA' : '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '800',
                    fontSize: '15px'
                  }}
                >
                  {currentUser?.name ? currentUser.name.charAt(0) : 'S'}
                </div>
                <div>
                  <div style={{ fontSize: '14.5px', fontWeight: '800', color: '#0F172A' }}>
                    {currentUser?.name || 'Master Som'}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                    {currentUser?.role || 'Owner'} • Mysuru Studio
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setIsDrawerOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#64748B', cursor: 'pointer', padding: '6px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Quick Actions in Drawer */}
            <div style={{ padding: '12px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: '#F8FAFC' }}>
              <button
                onClick={() => { runDailyExpiryScan(); setIsDrawerOpen(false); }}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #BFDBFE',
                  borderRadius: '10px',
                  padding: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#1D4ED8',
                  cursor: 'pointer'
                }}
              >
                <Flame size={16} color="#EA580C" />
                <span>Scan Expiries</span>
              </button>

              <button
                onClick={() => {
                  if (currentRole !== 'owner') {
                    showToast("Database configuration is restricted to Owner", "Admin Only", "warning");
                    return;
                  }
                  setIsCloudModalOpen(true);
                  setIsDrawerOpen(false);
                }}
                style={{
                  background: isSupabaseConfigured ? '#F0FDF4' : '#FFFBEB',
                  border: `1px solid ${isSupabaseConfigured ? '#BBF7D0' : '#FDE68A'}`,
                  borderRadius: '10px',
                  padding: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: isSupabaseConfigured ? '#15803D' : '#B45309',
                  cursor: 'pointer'
                }}
              >
                <Database size={16} color={isSupabaseConfigured ? '#16A34A' : '#D97706'} />
                <span>{isDemo ? 'Demo Data' : isSupabaseConfigured ? 'Supabase Live' : 'Local Mode'}</span>
              </button>
            </div>

            {/* Navigation List */}
            <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '55vh', overflowY: 'auto' }}>
              <button 
                onClick={() => handleSelectTab('subscriptions')}
                className={`mobile-drawer-link ${activeTab === 'subscriptions' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Timer size={18} color="#2563EB" />
                  <span>Subscription Lifecycle</span>
                </div>
                {expiringCount > 0 && <span className="mobile-badge-pill">{expiringCount} Due</span>}
              </button>

              <button 
                onClick={() => handleSelectTab('enquiries')}
                className={`mobile-drawer-link ${activeTab === 'enquiries' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <UserSearch size={18} color="#2563EB" />
                  <span>Enquiries</span>
                </div>
                <ChevronRight size={16} color="#94A3B8" />
              </button>

              <button 
                onClick={() => handleSelectTab('plans')}
                className={`mobile-drawer-link ${activeTab === 'plans' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Tag size={18} color="#2563EB" />
                  <span>Plans</span>
                </div>
                <ChevronRight size={16} color="#94A3B8" />
              </button>

              <button 
                onClick={() => handleSelectTab('door')}
                className={`mobile-drawer-link ${activeTab === 'door' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Fingerprint size={18} color="#2563EB" />
                  <span>Automatic Door (future)</span>
                </div>
                <ChevronRight size={16} color="#94A3B8" />
              </button>

              <button 
                onClick={() => handleSelectTab('broadcasts', true)}
                className={`mobile-drawer-link ${activeTab === 'broadcasts' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Megaphone size={18} color="#2563EB" />
                  <span>Mass Broadcasts</span>
                </div>
                <span className="mobile-badge-pill" style={{ background: '#EFF6FF', color: '#1D4ED8' }}>Owner</span>
              </button>

              <button 
                onClick={() => handleSelectTab('events_offers')}
                className={`mobile-drawer-link ${activeTab === 'events_offers' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Trophy size={18} color="#D97706" />
                  <span>Offers & Events</span>
                </div>
                <ChevronRight size={16} color="#94A3B8" />
              </button>

              <button 
                onClick={() => handleSelectTab('analytics', true)}
                className={`mobile-drawer-link ${activeTab === 'analytics' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Activity size={18} color="#2563EB" />
                  <span>Business Analytics</span>
                </div>
                <span className="mobile-badge-pill" style={{ background: '#EFF6FF', color: '#1D4ED8' }}>Owner</span>
              </button>

              <button 
                onClick={() => handleSelectTab('staff', true)}
                className={`mobile-drawer-link ${activeTab === 'staff' ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <ShieldAlert size={18} color="#64748B" />
                  <span>Staff & Roles (RBAC)</span>
                </div>
                <span className="mobile-badge-pill" style={{ background: '#EFF6FF', color: '#1D4ED8' }}>Owner</span>
              </button>
            </div>

            {/* Logout Footer */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid #E2E8F0', background: '#FAFAFA' }}>
              <button
                onClick={() => { logout(); setIsDrawerOpen(false); }}
                style={{
                  width: '100%',
                  background: '#FEE2E2',
                  border: '1px solid #FECACA',
                  borderRadius: '10px',
                  padding: '12px',
                  color: '#DC2626',
                  fontWeight: '700',
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <LogOut size={16} />
                <span>Log Out of CRM</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
