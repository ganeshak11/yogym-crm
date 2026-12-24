import React from 'react';
import { todayStr as studioToday } from '../lib/membership';
import { useApp, computeLifecycleStatus } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Dumbbell, 
  Timer, 
  Flame,
  MessageSquare, 
  Megaphone, 
  Trophy, 
  Activity, 
  ShieldAlert, 
  Database,
  Lock,
  UserSearch,
  Tag,
  Fingerprint
} from 'lucide-react';

export const Sidebar = () => {
  const { 
    activeTab, 
    setActiveTab, 
    members, 
    enquiries,
    attendance,
    currentRole, 
    systemConfig,
    showToast 
  } = useApp();

  const expiringCount = members.filter(m => {
    const s = computeLifecycleStatus(m);
    return s === 'Expiring Soon' || s === 'Expiring Today';
  }).length;

  const totalActive = members.filter(m => computeLifecycleStatus(m) === 'Active').length;

  const todayStr = studioToday();
  const todayCheckedInCount = (attendance || []).filter(a => a.date === todayStr).length;

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
      adminOnly: false
    },
    {
      id: 'members',
      label: 'Athletes & Members',
      icon: Dumbbell,
      badge: members.length,
      adminOnly: false
    },
    {
      id: 'attendance',
      label: 'Daily Check-In & Streak',
      icon: Flame,
      badge: todayCheckedInCount > 0 ? `${todayCheckedInCount} In` : null,
      badgeColor: '#16A34A',
      badgeBg: '#F0FDF4',
      adminOnly: false
    },
    {
      id: 'subscriptions',
      label: 'Subscription Lifecycle',
      icon: Timer,
      badge: expiringCount > 0 ? `${expiringCount} Due` : null,
      badgeColor: '#1D4ED8',
      badgeBg: '#EFF6FF',
      adminOnly: false
    },
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: UserSearch,
      badge: enquiries.filter(e => e.stage === 'New').length ? `${enquiries.filter(e => e.stage === 'New').length} New` : null,
      adminOnly: false
    },
    {
      id: 'plans',
      label: 'Plans',
      icon: Tag,
      badge: null,
      adminOnly: false
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp CRM & Alerts',
      icon: MessageSquare,
      badge: 'Live',
      badgeColor: '#15803D',
      badgeBg: '#F0FDF4',
      adminOnly: false
    },
    {
      id: 'broadcasts',
      label: 'Mass Broadcasts',
      icon: Megaphone,
      badge: 'Owner',
      badgeColor: '#1D4ED8',
      badgeBg: '#EFF6FF',
      adminOnly: true
    },
    {
      id: 'events_offers',
      label: 'Offers & Events',
      icon: Trophy,
      badge: 'Active',
      adminOnly: false
    },
    {
      id: 'analytics',
      label: 'Business Analytics',
      icon: Activity,
      badge: 'Owner',
      badgeColor: '#1D4ED8',
      badgeBg: '#EFF6FF',
      adminOnly: true
    },
    {
      id: 'staff',
      label: 'Staff & Roles (RBAC)',
      icon: ShieldAlert,
      badge: 'Owner',
      badgeColor: '#1D4ED8',
      badgeBg: '#EFF6FF',
      adminOnly: true
    },
    {
      id: 'door',
      label: 'Automatic Door',
      icon: Fingerprint,
      badge: 'Future',
      adminOnly: false
    }
  ];

  return (
    <aside
      className="desktop-sidebar"
      style={{
        width: '272px',
        background: '#FFFFFF',
        borderRight: '1px solid #E2E8F0',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        height: '100%',
        minHeight: 'calc(100vh - 68px)',
        boxShadow: '2px 0 12px rgba(15, 23, 42, 0.03)',
        position: 'relative',
        zIndex: 10
      }}
    >
      <div style={{ padding: '22px 18px 12px' }}>
        {/* Active Membership Banner Card (iOS Frosted Glass Widget) */}
        <div 
          style={{
            background: 'rgba(239, 246, 255, 0.85)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid #BFDBFE',
            borderRadius: '16px',
            padding: '14px 16px',
            marginBottom: '20px',
            boxShadow: '0 4px 14px rgba(37, 99, 235, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#1D4ED8', fontWeight: '800' }}>
              Mysuru Active Roster
            </span>
            <span 
              style={{ 
                fontSize: '11px', 
                padding: '3px 9px', 
                borderRadius: '999px',
                background: '#2563EB',
                color: '#FFFFFF',
                fontWeight: '700',
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.3)'
              }}
            >
              {totalActive} Active
            </span>
          </div>
          <div style={{ fontSize: '12.5px', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}>
            <Activity size={14} color="#2563EB" />
            <span>Gym, Yoga & Hybrid Studio</span>
          </div>
        </div>

        {/* Navigation Items (Apple iOS Frosted Glass Buttons) */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            const isRestricted = item.adminOnly && currentRole !== 'owner';

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (isRestricted) {
                    showToast(`Access Restricted: "${item.label}" requires Owner authorization.`, "Security Guard", "warning");
                    return;
                  }
                  setActiveTab(item.id);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '11px 16px',
                  borderRadius: '14px',
                  border: isActive 
                    ? '1px solid rgba(255, 255, 255, 0.4)' 
                    : '1px solid rgba(226, 232, 240, 0.9)',
                  background: isActive 
                    ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' 
                    : 'rgba(248, 250, 252, 0.75)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  color: isActive ? '#FFFFFF' : '#0F172A',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  textAlign: 'left',
                  opacity: isRestricted ? 0.6 : 1,
                  boxShadow: isActive 
                    ? '0 6px 18px rgba(37, 99, 235, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.35)' 
                    : '0 2px 5px rgba(15, 23, 42, 0.02), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(239, 246, 255, 0.95)';
                    e.currentTarget.style.borderColor = '#BFDBFE';
                    e.currentTarget.style.color = '#1D4ED8';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.1)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(248, 250, 252, 0.75)';
                    e.currentTarget.style.borderColor = 'rgba(226, 232, 240, 0.9)';
                    e.currentTarget.style.color = '#0F172A';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 5px rgba(15, 23, 42, 0.02), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Icon 
                    size={18} 
                    color={isActive ? '#FFFFFF' : '#2563EB'} 
                    strokeWidth={isActive ? 2.4 : 2}
                  />
                  <span style={{ fontSize: '13.5px', fontWeight: isActive ? '700' : '600', letterSpacing: '-0.01em' }}>
                    {item.label}
                  </span>
                </div>

                {isRestricted ? (
                  <Lock size={13} color={isActive ? '#FFFFFF' : '#94A3B8'} />
                ) : item.badge ? (
                  <span 
                    style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: isActive ? '#FFFFFF' : (item.badgeBg || '#EFF6FF'),
                      color: isActive ? '#1D4ED8' : (item.badgeColor || '#2563EB'),
                      border: `1px solid ${isActive ? '#FFFFFF' : '#BFDBFE'}`,
                      boxShadow: isActive ? '0 2px 6px rgba(0,0,0,0.1)' : 'none'
                    }}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Information Card (Glass Styled) */}
      <div style={{ padding: '18px', borderTop: '1px solid #E2E8F0' }}>
        <div 
          style={{
            background: 'rgba(248, 250, 252, 0.85)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            border: '1px solid #E2E8F0',
            borderRadius: '14px',
            padding: '13px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '7px',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="pulse-indicator"></div>
            <span style={{ fontSize: '12px', fontWeight: '800', color: '#0F172A' }}>
              WhatsApp Engine Online
            </span>
          </div>
          <div style={{ fontSize: '11.5px', color: '#475569' }}>
            Desk: <strong style={{ color: '#15803D', fontFamily: 'var(--font-mono)' }}>+91 {systemConfig.businessPhone}</strong>
          </div>
          <div style={{ fontSize: '11.5px', color: '#475569' }}>
            Owner: <strong style={{ color: '#1D4ED8', fontFamily: 'var(--font-mono)' }}>+91 {systemConfig.ownerPhone}</strong>
          </div>
          <div style={{ fontSize: '11px', color: '#64748B', borderTop: '1px solid #E2E8F0', paddingTop: '7px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Database size={12} color="#2563EB" />
            <span>Database Single Source of Truth</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
