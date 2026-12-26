import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { isDemo } from './lib/supabase';
import { LoginPage } from './components/LoginPage';
import { SetPasswordPanel } from './components/PasswordResetModal';
import { Shell } from './components/Shell';
import { Today } from './components/Today';
import { Members } from './components/Members';
import { Visits } from './components/Visits';
import { Enquiries } from './components/Enquiries';
import { Events } from './components/Events';
import { Reports } from './components/Reports';
import { Staff } from './components/Staff';
import { MemberForm } from './components/MemberForm';
import { MemberPanel } from './components/MemberPanel';
import { RenewModal } from './components/RenewModal';
import { MessageModal } from './components/MessageModal';
import { MemberApp } from './components/MemberApp';
import { DemoBar } from './components/DemoBar';
import { Toast } from './components/Toast';

const PAGES = { today: Today, members: Members, visits: Visits, enquiries: Enquiries, events: Events };
const OWNER_PAGES = { reports: Reports, staff: Staff };

const Content = () => {
  const { activeTab, authReady, mustSetPassword, setMustSetPassword, isAuthenticated, currentRole, memberApp, enquiryToJoin, setEnquiryToJoin, selectedMemberForEdit, setSelectedMemberForEdit } = useApp();
  const [adding, setAdding] = useState(false);
  if (!authReady) return <p role="status" className="loading">Loading...</p>;
  if (mustSetPassword) return <SetPasswordPanel onDone={() => setMustSetPassword(false)} />;
  if (memberApp) return <MemberApp key={memberApp.member.id} />;
  if (!isAuthenticated) return <LoginPage />;

  const Page = PAGES[activeTab] || (currentRole === 'owner' && OWNER_PAGES[activeTab]) || Today;
  return (
    <Shell onAddMember={() => setAdding(true)}>
      <Page />
      <MemberPanel />
      {(adding || enquiryToJoin) && <MemberForm enquiry={enquiryToJoin} onClose={() => { setAdding(false); setEnquiryToJoin(null); }} />}
      {selectedMemberForEdit && <MemberForm key={selectedMemberForEdit.id} member={selectedMemberForEdit} onClose={() => setSelectedMemberForEdit(null)} />}
      <RenewModal />
      <MessageModal />
    </Shell>
  );
};

export default function App() {
  return <AppProvider>{isDemo && <DemoBar />}<Content /><Toast /></AppProvider>;
}
