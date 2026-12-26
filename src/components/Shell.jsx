import React from 'react';
import { Home, Users, CalendarCheck, UserSearch, PartyPopper, BarChart3, ShieldCheck, Plus, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PAGES = [
  ['today', 'Today', Home], ['members', 'Members', Users], ['visits', 'Visits', CalendarCheck],
  ['enquiries', 'Enquiries', UserSearch], ['events', 'Events', PartyPopper],
  ['reports', 'Reports', BarChart3, true], ['staff', 'Staff', ShieldCheck, true]
];

export const Shell = ({ onAddMember, children }) => {
  const { activeTab, setActiveTab, currentRole, currentUser, logout } = useApp();
  return (
    <div className="shell">
      <header className="topbar">
        <img src="/yogym-logo.png" alt="Som YOGYM" />
        <div className="row">
          <button className="btn btn-glass-primary" onClick={onAddMember}><Plus size={16} />Add member</button>
          <span className="who">{currentUser.name}</span>
          <button className="icon-btn" aria-label="Sign out" title="Sign out" onClick={logout}><LogOut size={18} /></button>
        </div>
      </header>
      <nav aria-label="Main">
        {PAGES.filter(p => !p[3] || currentRole === 'owner').map(([id, label, Icon]) => (
          <button key={id} aria-current={activeTab === id ? 'page' : undefined} onClick={() => { setActiveTab(id); window.scrollTo(0, 0); }}><Icon size={19} />{label}</button>
        ))}
      </nav>
      <main>{children}</main>
    </div>
  );
};
