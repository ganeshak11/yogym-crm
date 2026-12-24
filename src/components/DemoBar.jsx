import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';

export const DemoBar = () => {
  const { currentUser, memberApp } = useApp();
  const members = supabase.demo.members().filter(m => m.email);
  const [email, setEmail] = useState(members[0]?.email);
  const viewing = memberApp ? 'member' : currentUser?.roleType;
  return (
    <div className="demo-bar">
      <strong>Demo with sample data. No messages are sent.</strong>
      <span>View as</span>
      <button aria-pressed={viewing === 'owner'} onClick={() => supabase.demo.signIn('owner@demo.test')}>Owner</button>
      <button aria-pressed={viewing === 'staff'} onClick={() => supabase.demo.signIn('desk@demo.test')}>Front desk</button>
      <button aria-pressed={viewing === 'member'} onClick={() => supabase.demo.signIn(email)}>Member</button>
      <select aria-label="Member to view as" value={email} onChange={e => { setEmail(e.target.value); if (memberApp) supabase.demo.signIn(e.target.value); }}>
        {members.map(m => <option key={m.email} value={m.email}>{m.name} ({m.program})</option>)}
      </select>
      <button onClick={() => { if (window.confirm('Clear your changes and restore the sample data?')) supabase.demo.reset(); }}>Reset demo</button>
    </div>
  );
};
