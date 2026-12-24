import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './components/LoginPage';
import { SetPasswordPanel } from './components/PasswordResetModal';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { Dashboard } from './components/Dashboard';
import { Members } from './components/Members';
import { Subscriptions } from './components/Subscriptions';
import { WhatsAppCRM } from './components/WhatsAppCRM';
import { Broadcasts } from './components/Broadcasts';
import { EventsOffers } from './components/EventsOffers';
import { Analytics } from './components/Analytics';
import { StaffAccess } from './components/StaffAccess';
import { Attendance } from './components/Attendance';
import { AddMemberModal } from './components/AddMemberModal';
import { EditMemberModal } from './components/EditMemberModal';
import { RenewModal } from './components/RenewModal';
import { WhatsAppChatModal } from './components/WhatsAppChatModal';
import { MemberDetailDrawer } from './components/MemberDetailDrawer';
import { Toast } from './components/Toast';
import { Enquiries } from './components/Enquiries';
import { Plans } from './components/Plans';
import { Door } from './components/Door';
import { MemberApp } from './components/MemberApp';
import { DemoBar } from './components/DemoBar';
import { isDemo } from './lib/supabase';
import { Lock } from 'lucide-react';

const AccessRestrictedFallback = ({ moduleName }) => (
  <div className="page-wrapper animate-fade-in" style={{ padding: '48px 20px', textAlign: 'center' }}>
    <div 
      style={{ 
        maxWidth: '480px', 
        margin: '40px auto', 
        background: '#FFFFFF', 
        padding: '36px', 
        borderRadius: '20px', 
        border: '1px solid #E2E8F0', 
        boxShadow: '0 4px 20px rgba(15, 23, 42, 0.05)' 
      }}
    >
      <div 
        style={{ 
          width: '56px', 
          height: '56px', 
          borderRadius: '16px', 
          background: '#FEF2F2', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          margin: '0 auto 16px' 
        }}
      >
        <Lock size={28} color="#EF4444" />
      </div>
      <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0F172A', marginBottom: '8px' }}>
        Access Restricted
      </h2>
      <p style={{ fontSize: '13.5px', color: '#64748B', lineHeight: '1.5', marginBottom: '16px' }}>
        The <strong>{moduleName}</strong> module is classified for Owner / Super Administrator access only. Your current staff session does not have clearance.
      </p>
      <div style={{ fontSize: '12px', color: '#94A3B8' }}>
        Role Clearance: <strong style={{ color: '#0F172A' }}>Operational Floor Staff</strong>
      </div>
    </div>
  </div>
);

const AppContent = () => {
  const { activeTab, authReady, mustSetPassword, setMustSetPassword, isAuthenticated, currentRole, memberApp, enquiryToJoin, setEnquiryToJoin } = useApp();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  if (!authReady) return <p role="status" style={{ padding: '40px', textAlign: 'center' }}>Loading...</p>;
  if (mustSetPassword) return <SetPasswordPanel onDone={() => setMustSetPassword(false)} />;

  if (memberApp) return <><MemberApp key={memberApp.member.id} /><Toast /></>;

  // Auth Guard: Show Login Page if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <Toast />
      </>
    );
  }

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onOpenAddMember={() => setIsAddMemberOpen(true)} />;
      case 'members':
        return <Members onOpenAddMember={() => setIsAddMemberOpen(true)} />;
      case 'attendance':
        return <Attendance />;
      case 'subscriptions':
        return <Subscriptions />;
      case 'whatsapp':
        return <WhatsAppCRM />;
      case 'broadcasts':
        return currentRole === 'owner' ? <Broadcasts /> : <AccessRestrictedFallback moduleName="Mass WhatsApp Broadcasts" />;
      case 'enquiries':
        return <Enquiries />;
      case 'plans':
        return <Plans />;
      case 'door':
        return <Door />;
      case 'events_offers':
        return <EventsOffers />;
      case 'analytics':
        return currentRole === 'owner' ? <Analytics /> : <AccessRestrictedFallback moduleName="Business Analytics" />;
      case 'staff':
        return currentRole === 'owner' ? <StaffAccess /> : <AccessRestrictedFallback moduleName="Staff & Roles (RBAC)" />;
      default:
        return <Dashboard onOpenAddMember={() => setIsAddMemberOpen(true)} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)' }}>
      {/* Full-Width Top Navbar */}
      <Navbar onOpenAddMember={() => setIsAddMemberOpen(true)} />

      {/* Main Layout Area: Desktop Sidebar on Left + Content on Right */}
      <div className="layout-body" style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 68px)' }}>
        {/* Desktop Sidebar (hidden on <= 768px via CSS) */}
        <Sidebar />

        {/* Main Workspace Canvas */}
        <div className="main-content" style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
          <main style={{ flex: 1 }}>
            {renderActiveScreen()}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation (active only on screens <= 768px) */}
      <MobileNav />

      {/* Global Modals & Drawers */}
      {(isAddMemberOpen || enquiryToJoin) && (
        <AddMemberModal enquiry={enquiryToJoin} onClose={() => { setIsAddMemberOpen(false); setEnquiryToJoin(null); }} />
      )}
      <EditMemberModal />
      <RenewModal />
      <WhatsAppChatModal />
      <MemberDetailDrawer />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      {isDemo && <DemoBar />}
      <AppContent />
    </AppProvider>
  );
}
