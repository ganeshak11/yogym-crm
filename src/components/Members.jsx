import React, { useState, useMemo } from 'react';
import { todayStr as studioToday } from '../lib/membership';
import { useApp, calculateDaysRemaining, computeLifecycleStatus, formatDateDMY } from '../context/AppContext';
import { 
  Users, 
  Search, 
  Plus, 
  Download, 
  MessageSquare, 
  RefreshCw, 
  Eye, 
  Trash2, 
  Edit3
} from 'lucide-react';

export const Members = ({ onOpenAddMember }) => {
  const { 
    members, 
    setSelectedMemberForDetail, 
    setSelectedMemberForChat, 
    setSelectedMemberForRenew, 
    setSelectedMemberForEdit,
    deleteMember,
    currentRole,
    systemConfig 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterProgram, setFilterProgram] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterDuration, setFilterDuration] = useState('ALL');

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return members.filter(m => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        m.name.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        m.id.toLowerCase().includes(q) ||
        (m.email && m.email.toLowerCase().includes(q));

      const matchesProgram = filterProgram === 'ALL' || m.program === filterProgram;
      
      const status = computeLifecycleStatus(m);
      const matchesStatus = filterStatus === 'ALL' || 
        (filterStatus === 'EXPIRING' && (status === 'Expiring Soon' || status === 'Expiring Today')) ||
        status === filterStatus;

      const matchesDuration = filterDuration === 'ALL' || m.planDuration === filterDuration;

      return matchesSearch && matchesProgram && matchesStatus && matchesDuration;
    });
  }, [members, searchQuery, filterProgram, filterStatus, filterDuration]);

  // Export to CSV Function
  const exportToCSV = () => {
    const headers = ["Member ID", "Name", "WhatsApp Phone", "Email", "Program", "Duration", "Start Date", "End Date", "Days Remaining", "Lifecycle Status", "Trainer", "Fitness Goal"];
    const rows = filteredMembers.map(m => {
      const days = calculateDaysRemaining(m.endDate);
      const status = computeLifecycleStatus(m);
      return [
        `"${m.id}"`,
        `"${m.name}"`,
        `"${m.phone}"`,
        `"${m.email || ''}"`,
        `"${m.program}"`,
        `"${m.planDuration}"`,
        `"${m.startDate}"`,
        `"${m.endDate}"`,
        `"${days}"`,
        `"${status}"`,
        `"${m.trainerAssigned}"`,
        `"${m.fitnessGoal || ''}"`
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `YOGYM_Mysuru_Members_${studioToday()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users size={26} color="var(--blue-primary)" />
            <span>Customer & Member Directory</span>
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '3px' }}>
            Comprehensive directory of all Gym, Yoga, and Hybrid members enrolled at Som YOGYM, Mysuru.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button 
            onClick={exportToCSV}
            className="btn btn-glass btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 18px', border: '1px solid #BFDBFE' }}
            title="Download verified member list in CSV format"
          >
            <Download size={15} color="#0F172A" />
            <span style={{ color: '#0F172A', fontWeight: '700' }}>Export CSV</span>
          </button>

          <button 
            onClick={onOpenAddMember}
            className="btn btn-glass-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 18px' }}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span style={{ color: '#FFFFFF', fontWeight: '700' }}>Enroll New Member</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar Card */}
      <div 
        className="card" 
        style={{
          marginBottom: '24px',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 0, width: '100%' }}>
            <Search 
              size={17} 
              color="var(--text-muted)" 
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} 
            />
            <input 
              type="text"
              className="form-input"
              style={{ paddingLeft: '42px', height: '42px', fontSize: '13.5px', width: '100%' }}
              placeholder="Search by Name, Phone, Email, or ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
            {/* Program Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: '1 1 auto' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '700', whiteSpace: 'nowrap' }}>Program:</span>
              <select 
                className="form-select"
                style={{ width: '100%', minWidth: '120px', height: '42px', padding: '6px 12px', fontSize: '12.5px' }}
                value={filterProgram}
                onChange={e => setFilterProgram(e.target.value)}
              >
                <option value="ALL">All Programs</option>
                <option value="Gym">Gym Only</option>
                <option value="Yoga">Yoga Only</option>
                <option value="Hybrid">Hybrid Combo</option>
              </select>
            </div>

            {/* Status Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: '1 1 auto' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '700', whiteSpace: 'nowrap' }}>Status:</span>
              <select 
                className="form-select"
                style={{ width: '100%', minWidth: '120px', height: '42px', padding: '6px 12px', fontSize: '12.5px' }}
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="Active">Active Only</option>
                <option value="EXPIRING">Expiring (Within 7 Days)</option>
                <option value="Expired">Expired</option>
                <option value="Grace Period">Grace Period</option>
                <option value="Frozen">Frozen / Paused</option>
              </select>
            </div>

            {/* Duration Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: '1 1 auto' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '700', whiteSpace: 'nowrap' }}>Duration:</span>
              <select 
                className="form-select"
                style={{ width: '100%', minWidth: '120px', height: '42px', padding: '6px 12px', fontSize: '12.5px' }}
                value={filterDuration}
                onChange={e => setFilterDuration(e.target.value)}
              >
                <option value="ALL">All Durations</option>
                <option value="1 Month">1 Month</option>
                <option value="3 Months">3 Months</option>
                <option value="6 Months">6 Months</option>
                <option value="12 Months">12 Months</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Counter and Active Filter Pills */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            Showing <strong style={{ color: 'var(--text-primary)' }}>{filteredMembers.length}</strong> of {members.length} total members
          </div>
          <div>
            Official sender for Mysuru: <strong style={{ color: 'var(--wa-green-dark)' }}>+91 {systemConfig.businessPhone}</strong>
          </div>
        </div>
      </div>

      {/* Member Table */}
      <div className="table-container">
        <table className="table-custom">
          <thead>
            <tr>
              <th>Member</th>
              <th>Contact Details</th>
              <th>Program & Plan</th>
              <th>Dates (DD/MM/YYYY)</th>
              <th>Status & Expiry</th>
              <th>Trainer / Batch</th>
              <th style={{ textAlign: 'right', minWidth: '180px', paddingRight: '24px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.length > 0 ? (
              filteredMembers.map(m => {
                const days = calculateDaysRemaining(m.endDate);
                const status = computeLifecycleStatus(m);

                return (
                  <tr key={m.id}>
                    {/* Member */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div 
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            background: m.program === 'Gym' ? 'var(--gym-red-bg)' : m.program === 'Yoga' ? 'var(--yoga-gold-bg)' : 'var(--hybrid-purple-bg)',
                            color: m.program === 'Gym' ? 'var(--gym-red)' : m.program === 'Yoga' ? 'var(--yoga-gold)' : 'var(--hybrid-purple)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: '800',
                            fontSize: '15px',
                            flexShrink: 0
                          }}
                        >
                          {m.name.charAt(0)}
                        </div>
                        <div>
                          <div 
                            onClick={() => setSelectedMemberForDetail(m)}
                            style={{ fontWeight: '700', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '14.5px' }}
                            title="Click to view full member drawer"
                          >
                            {m.name}
                          </div>
                          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {m.id}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--text-primary)' }}>
                          +91 {m.phone}
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {m.email || 'No email registered'}
                        </span>
                      </div>
                    </td>

                    {/* Program */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className={`badge ${m.program === 'Gym' ? 'badge-gym' : m.program === 'Yoga' ? 'badge-yoga' : 'badge-hybrid'}`}>
                          {m.program}
                        </span>
                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600' }}>
                          {m.planDuration}
                        </span>
                      </div>
                    </td>

                    {/* Dates (DD/MM/YYYY) */}
                    <td>
                      <div style={{ fontSize: '12.5px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>From: <strong>{formatDateDMY(m.startDate)}</strong></span>
                        <span style={{ color: 'var(--blue-primary)', fontWeight: '700' }}>To: <strong>{formatDateDMY(m.endDate)}</strong></span>
                      </div>
                    </td>

                    {/* Status */}
                    <td>
                      <div>
                        <span 
                          className={`badge ${
                            status === 'Active' ? 'badge-active' :
                            status === 'Expiring Soon' ? 'badge-expiring' :
                            status === 'Expiring Today' ? 'badge-expiring' :
                            status === 'Frozen' ? 'badge-frozen' : 'badge-expired'
                          }`}
                        >
                          {status}
                        </span>
                        <div style={{ fontSize: '11.5px', marginTop: '3px', fontWeight: '600', color: days > 0 ? 'var(--text-muted)' : 'var(--status-expired)' }}>
                          {days > 0 ? `${days} days left` : days === 0 ? 'Expires today' : `${Math.abs(days)} days ago`}
                        </div>
                      </div>
                    </td>

                    {/* Trainer & Batch */}
                    <td>
                      <div style={{ fontSize: '12.5px' }}>
                        <div style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{m.trainerAssigned}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '11.5px' }}>{m.batchTime}</div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td style={{ textAlign: 'right', paddingRight: '24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                        {/* WhatsApp Message */}
                        <button
                          onClick={() => setSelectedMemberForChat(m)}
                          className="btn btn-glass-wa btn-sm"
                          style={{ padding: '7px 11px' }}
                          title="Open WhatsApp chat simulator or launch real web chat"
                        >
                          <MessageSquare size={14} />
                        </button>

                        {/* Quick Renew */}
                        <button
                          onClick={() => setSelectedMemberForRenew(m)}
                          className="btn btn-glass-subtle btn-sm"
                          style={{ padding: '7px 11px' }}
                          title="1-Click Renew Subscription (Zero Payments)"
                        >
                          <RefreshCw size={14} color="#0F172A" />
                        </button>

                        {/* View Profile */}
                        <button
                          onClick={() => setSelectedMemberForDetail(m)}
                          className="btn btn-glass btn-sm"
                          style={{ padding: '7px 11px', border: '1px solid #CBD5E1' }}
                          title="View member profile & history"
                        >
                          <Eye size={14} color="#0F172A" />
                        </button>

                        {/* Edit Profile */}
                        <button
                          onClick={() => setSelectedMemberForEdit(m)}
                          className="btn btn-glass btn-sm"
                          style={{ padding: '7px 11px', border: '1px solid #BFDBFE', background: '#F8FAFC' }}
                          title="Edit member information"
                        >
                          <Edit3 size={14} color="var(--blue-primary)" />
                        </button>

                        {/* Delete (Owner Only) */}
                        {currentRole === 'owner' && (
                          <button
                            onClick={() => {
                              if (confirm(`Remove member ${m.name}? This will permanently delete their account and history.`)) {
                                deleteMember(m.id);
                              }
                            }}
                            className="btn btn-danger btn-sm"
                            style={{ padding: '7px 11px' }}
                            title="Remove permanent record (Owner Only)"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '56px', color: 'var(--text-muted)', fontSize: '14px' }}>
                  No members found matching your search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
