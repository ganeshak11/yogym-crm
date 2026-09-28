import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './components/LoginPage';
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

const AppContent = () => {
  const { activeTab, isAuthenticated } = useApp();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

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
        return <Broadcasts />;
      case 'events_offers':
        return <EventsOffers />;
      case 'analytics':
        return <Analytics />;
      case 'staff':
        return <StaffAccess />;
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
      <AddMemberModal 
        isOpen={isAddMemberOpen} 
        onClose={() => setIsAddMemberOpen(false)} 
      />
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
      <AppContent />
    </AppProvider>
  );
}
