import React, { useState } from 'react';
import { useApp, formatDateDMY } from '../context/AppContext';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Lock, 
  Check, 
  X, 
  Phone, 
  Plus, 
  Trash2, 
  Mail, 
  Calendar, 
  AlertTriangle, 
  Info,
  KeyRound
} from 'lucide-react';
import { saveCustomPin, getStoredCustomPins } from '../lib/security';

export const StaffAccess = () => {
  const { 
    staff, 
    addStaff, 
    removeStaff, 
    currentRole, 
    showToast 
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStaffForView, setSelectedStaffForView] = useState(null);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [selectedStaffForPin, setSelectedStaffForPin] = useState(null);
  const [newPinValue, setNewPinValue] = useState('');
  const [, setCustomPins] = useState(getStoredCustomPins());

  // New staff form state (declared at top level per React Hook rules)
  const [formData, setFormData] = useState({
    name: '',
    role: 'Strength & Conditioning Coach',
    roleType: 'staff',
    phone: '',
    email: '',
    emergencyContact: '',
    specialization: 'Hypertrophy, Powerlifting & Functional Conditioning',
    batchAssigned: 'Morning Batch (06:00 AM - 10:00 AM)',
    joinedDate: new Date().toISOString().split('T')[0]
  });

  // Strict RBAC Guard: Restrict access to Owner
  if (currentRole !== 'owner') {
    return (
      <div className="page-wrapper animate-fade-in" style={{ padding: '36px', textAlign: 'center' }}>
        <div style={{ maxWidth: '480px', margin: '40px auto', background: '#FFFFFF', padding: '36px', borderRadius: '20px', border: '1px solid #E2E8F0', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Lock size={28} color="#EF4444" />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0F172A', marginBottom: '8px' }}>
            Access Restricted
          </h2>
          <p style={{ fontSize: '13.5px', color: '#64748B', lineHeight: '1.5', marginBottom: '16px' }}>
            Staff management, role governance, and security credentials require Owner / Head Coach authorization.
          </p>
          <div style={{ fontSize: '12px', color: '#94A3B8' }}>
            Authenticated Session Role: <strong style={{ color: '#0F172A' }}>Front Desk / Staff</strong>
          </div>
        </div>
      </div>
    );
  }

  const handleSavePin = async (e) => {
    e.preventDefault();
    const cleanPin = newPinValue.trim();
    if (!cleanPin || cleanPin.length < 6) {
      showToast("Security password / PIN must be at least 6 characters", "Validation Error", "warning");
      return;
    }
    if (/^(.)\1+$/.test(cleanPin) || cleanPin === '123456') {
      showToast("Password is too simple or predictable. Please use a stronger key.", "Weak Password", "warning");
      return;
    }
    await saveCustomPin(selectedStaffForPin.id, cleanPin);
    await saveCustomPin(selectedStaffForPin.phone, cleanPin);
    setCustomPins(getStoredCustomPins());
    showToast(`Access credentials for ${selectedStaffForPin.name} updated successfully`, "Credentials Saved", "green");
    setSelectedStaffForPin(null);
    setNewPinValue('');
  };

  const permissions = [
    { module: "Member Search & Directory Lookup", owner: true, staff: true },
    { module: "Enroll New Customer / Member (Mysuru)", owner: true, staff: true },
    { module: "1-Click Subscription Renewal (Zero Payments)", owner: true, staff: true },
    { module: "1-on-1 WhatsApp Chat & Expiry Alert (+91 7019292002)", owner: true, staff: true },
    { module: "Pause / Resume Membership (Freeze)", owner: true, staff: true },
    { module: "Mass WhatsApp Broadcasts to All Members", owner: true, staff: false },
    { module: "Owner Business Analytics & Retention Reports", owner: true, staff: false },
    { module: "Meta WhatsApp Cloud API Configuration", owner: true, staff: false },
    { module: "Delete Member Permanent Records", owner: true, staff: false }
  ];

  const handleCreateStaff = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      showToast("Please provide staff name and contact number", "Missing Fields", "warning");
      return;
    }

    addStaff(formData);
    setShowAddModal(false);
    setFormData({
      name: '',
      role: 'Strength & Conditioning Coach',
      roleType: 'staff',
      phone: '',
      email: '',
      emergencyContact: '',
      specialization: 'Hypertrophy, Powerlifting & Functional Conditioning',
      batchAssigned: 'Morning Batch (06:00 AM - 10:00 AM)',
      joinedDate: new Date().toISOString().split('T')[0]
    });
  };

  const confirmDelete = (staffId) => {
    const success = removeStaff(staffId);
    if (success) {
      setStaffToDelete(null);
      if (selectedStaffForView?.id === staffId) {
        setSelectedStaffForView(null);
      }
    }
  };

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldAlert size={24} color="#2563EB" />
            <span>Staff Roster & Role-Based Access Control (RBAC)</span>
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', marginTop: '3px' }}>
            Differentiate Owner / Super Admin governance from Front Desk & Trainer operational duties at Som YOGYM, Mysuru.
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-glass-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px' }}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Add Team Member</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC', padding: '6px 14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <span style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>Terminal Mode:</span>
            <span className="badge badge-blue" style={{ fontSize: '11.5px', padding: '4px 10px' }}>
              Owner / Admin (Master Som)
            </span>
          </div>
        </div>
      </div>

      {/* Staff Roster Grid */}
      <div className="grid grid-cols-4 gap-4" style={{ marginBottom: '32px' }}>
        {staff.map(member => {
          const isOwner = member.roleType === 'owner';
          return (
            <div 
              key={member.id} 
              className="card"
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'space-between', 
                padding: '24px',
                border: isOwner ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                background: isOwner ? '#F8FAFC' : '#FFFFFF',
                position: 'relative'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                  <span className={`badge ${isOwner ? 'badge-blue' : 'badge-active'}`}>
                    {member.roleType.toUpperCase()}
                  </span>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '11.5px', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
                      {member.id}
                    </span>
                    {!isOwner && (
                      <button
                        onClick={() => setStaffToDelete(member)}
                        title="Remove staff member"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#EF4444',
                          cursor: 'pointer',
                          padding: '3px',
                          display: 'flex',
                          alignItems: 'center',
                          borderRadius: '6px',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <div 
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '12px',
                      background: isOwner ? '#EFF6FF' : '#F1F5F9',
                      border: isOwner ? '1px solid #BFDBFE' : '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '800',
                      fontSize: '17px',
                      color: isOwner ? '#2563EB' : '#0F172A'
                    }}
                  >
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>
                      {member.name}
                    </h3>
                    <div style={{ fontSize: '12.5px', color: '#2563EB', fontWeight: '600' }}>
                      {member.role}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '13px', color: '#475569', lineHeight: '1.45', marginBottom: '14px' }}>
                  {member.specialization}
                </div>

                {/* Contact Info Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#64748B', background: '#F8FAFC', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={13} color="#2563EB" />
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#0F172A' }}>+91 {member.phone}</span>
                  </div>
                  {member.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <Mail size={13} color="#64748B" />
                      <span>{member.email}</span>
                    </div>
                  )}
                  {member.joinedDate && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={13} color="#64748B" />
                      <span>Joined: <strong>{formatDateDMY(member.joinedDate)}</strong></span>
                    </div>
                  )}
                </div>

                {/* View Details Button */}
                <button
                  onClick={() => setSelectedStaffForView(member)}
                  className="btn btn-glass-subtle btn-sm"
                  style={{ width: '100%', fontSize: '12px', padding: '6px 10px', marginBottom: '8px' }}
                >
                  <Info size={13} />
                  <span>Contact Details & Info</span>
                </button>

                {/* Security PIN Button */}
                {currentRole === 'owner' && (
                  <button
                    onClick={() => {
                      setSelectedStaffForPin(member);
                      setNewPinValue(getActivePinForStaff(member));
                    }}
                    className="btn btn-glass-subtle btn-sm"
                    style={{ width: '100%', fontSize: '12px', padding: '6px 10px', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <KeyRound size={13} color="#2563EB" />
                    <span>PIN: <strong>{getActivePinForStaff(member)}</strong> (Edit)</span>
                  </button>
                )}
              </div>

              <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '12px', marginTop: '8px', fontSize: '12px', color: isOwner ? '#2563EB' : '#16A34A', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Check size={14} strokeWidth={2.5} />
                <span>{isOwner ? 'Full Governance & Alerts' : 'Floor & WhatsApp Access'}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Permissions Matrix */}
      <div className="card" style={{ padding: '28px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={20} color="#2563EB" />
          <span>Role Permissions Governance Matrix</span>
        </h3>
        <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
          Specifies feature accessibility between Owner / Super Admin and Front Desk / Trainer Staff at Som YOGYM, Mysuru
        </p>

        <div className="table-container">
          <table className="table-custom">
            <thead>
              <tr>
                <th>System Capability</th>
                <th style={{ textAlign: 'center', width: '240px' }}>Owner / Super Admin (Master Som)</th>
                <th style={{ textAlign: 'center', width: '240px' }}>Staff / Trainer / Desk</th>
              </tr>
            </thead>
            <tbody>
              {permissions.map((p, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: '600', color: '#0F172A' }}>
                    {p.module}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#2563EB', fontWeight: '800', fontSize: '13px' }}>
                      <Check size={17} />
                      <span>Allowed</span>
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {p.staff ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#16A34A', fontWeight: '700', fontSize: '13px' }}>
                        <Check size={17} />
                        <span>Allowed</span>
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#94A3B8', fontSize: '13px', fontWeight: '600' }}>
                        <Lock size={15} />
                        <span>Restricted</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD STAFF MODAL */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-dialog animate-fade-in" style={{ maxWidth: '580px', padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Plus size={20} color="#2563EB" />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A' }}>
                    Add Team Member
                  </h3>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Register coach, yoga guru, or front desk staff at Som YOGYM, Mysuru
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateStaff}>
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. Ramesh Kumar"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Role Type *</label>
                  <select
                    className="form-select"
                    value={formData.roleType}
                    onChange={e => setFormData({ ...formData, roleType: e.target.value })}
                  >
                    <option value="staff">Staff / Trainer / Front Desk</option>
                    <option value="owner">Co-Owner / Administrator</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label">Job Title / Designation *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. Senior Yoga Master"
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">WhatsApp Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    className="form-input"
                    placeholder="e.g. 9845012345"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="e.g. coach@som-yogym.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Emergency Contact Info</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. +91 99000 11111 (Spouse)"
                    value={formData.emergencyContact}
                    onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Joining Date</span>
                    {formData.joinedDate && (
                      <span style={{ color: '#2563EB', fontWeight: '700' }}>
                        {formatDateDMY(formData.joinedDate)}
                      </span>
                    )}
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.joinedDate}
                    onChange={e => setFormData({ ...formData, joinedDate: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Assigned Shift / Batch</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Morning 06:00 AM - 10:00 AM"
                    value={formData.batchAssigned}
                    onChange={e => setFormData({ ...formData, batchAssigned: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Specialization / Expertise</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Ashtanga, Vinyasa, Pranayama, Posture Correction"
                  value={formData.specialization}
                  onChange={e => setFormData({ ...formData, specialization: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-glass btn-sm"
                  style={{ border: '1px solid #CBD5E1', padding: '8px 18px' }}
                >
                  <span style={{ color: '#0F172A', fontWeight: '700' }}>Cancel</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-glass-primary btn-sm"
                  style={{ padding: '8px 22px' }}
                >
                  <span style={{ color: '#FFFFFF', fontWeight: '700' }}>Register Team Member</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW CONTACT DETAILS MODAL */}
      {selectedStaffForView && (
        <div className="modal-backdrop">
          <div className="modal-dialog animate-fade-in" style={{ maxWidth: '520px', padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '800', color: '#2563EB' }}>
                  {selectedStaffForView.name.charAt(0)}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A' }}>
                    {selectedStaffForView.name}
                  </h3>
                  <div style={{ fontSize: '12.5px', color: '#2563EB', fontWeight: '600' }}>
                    {selectedStaffForView.role} ({selectedStaffForView.roleType.toUpperCase()})
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setSelectedStaffForView(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>Official Phone</span>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#0F172A', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                    +91 {selectedStaffForView.phone}
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>Email Address</span>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#0F172A', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {selectedStaffForView.email || 'None on file'}
                  </div>
                </div>
              </div>

              <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>Emergency Contact</span>
                <div style={{ fontSize: '13.5px', fontWeight: '600', color: '#0F172A', marginTop: '4px' }}>
                  {selectedStaffForView.emergencyContact || 'Verified on physical studio file'}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>Joined Date</span>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#2563EB', marginTop: '4px' }}>
                    {formatDateDMY(selectedStaffForView.joinedDate)}
                  </div>
                </div>

                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>Status</span>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#16A34A', marginTop: '4px' }}>
                    Active On Floor
                  </div>
                </div>
              </div>

              <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>Domain & Specialization</span>
                <div style={{ fontSize: '13px', color: '#334155', marginTop: '4px', lineHeight: '1.45' }}>
                  {selectedStaffForView.specialization}
                </div>
              </div>

              {selectedStaffForView.batchAssigned && (
                <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748B', fontWeight: '700' }}>Assigned Shift</span>
                  <div style={{ fontSize: '13px', color: '#334155', marginTop: '4px' }}>
                    {selectedStaffForView.batchAssigned}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
              <a
                href={`https://wa.me/91${selectedStaffForView.phone}?text=Namaste%20${encodeURIComponent(selectedStaffForView.name)}!%20Update%20from%20Som%20YOGYM%20Mysuru.`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp btn-sm"
                style={{ padding: '8px 16px' }}
              >
                <Phone size={14} />
                <span>Message on WhatsApp</span>
              </a>

              <button
                onClick={() => setSelectedStaffForView(null)}
                className="btn btn-glass-subtle btn-sm"
                style={{ padding: '8px 16px' }}
              >
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {staffToDelete && (
        <div className="modal-backdrop">
          <div className="modal-dialog animate-fade-in" style={{ maxWidth: '440px', padding: '26px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <AlertTriangle size={24} color="#EF4444" />
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', textAlign: 'center', marginBottom: '8px' }}>
              Remove Staff Member?
            </h3>

            <p style={{ fontSize: '13.5px', color: '#64748B', textAlign: 'center', lineHeight: '1.5', marginBottom: '22px' }}>
              Are you sure you want to remove <strong>{staffToDelete.name}</strong> ({staffToDelete.role}) from the staff roster? This will revoke floor and operational permissions.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
              <button
                onClick={() => setStaffToDelete(null)}
                className="btn btn-glass btn-sm"
                style={{ border: '1px solid #CBD5E1', padding: '8px 18px' }}
              >
                <span style={{ color: '#0F172A', fontWeight: '700' }}>Cancel</span>
              </button>

              <button
                onClick={() => confirmDelete(staffToDelete.id)}
                className="btn btn-danger btn-sm"
                style={{ padding: '8px 20px', fontWeight: '700' }}
              >
                <span>Confirm Removal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANAGE SECURITY PIN MODAL */}
      {selectedStaffForPin && (
        <div className="modal-backdrop">
          <div className="modal-dialog animate-fade-in" style={{ maxWidth: '440px', padding: '26px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <KeyRound size={20} color="#2563EB" />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0F172A' }}>
                    Staff Security PIN
                  </h3>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Manage login key for {selectedStaffForPin.name}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setSelectedStaffForPin(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePin}>
              <div style={{ background: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12.5px' }}>
                  <span style={{ color: '#64748B' }}>Registered Mobile:</span>
                  <span style={{ fontWeight: '700', color: '#0F172A', fontFamily: 'var(--font-mono)' }}>+91 {selectedStaffForPin.phone}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12.5px' }}>
                  <span style={{ color: '#64748B' }}>Staff Role:</span>
                  <span style={{ fontWeight: '700', color: '#2563EB' }}>{selectedStaffForPin.role}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                  <span style={{ color: '#64748B' }}>Security Status:</span>
                  <span style={{ fontWeight: '800', color: '#16A34A', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <ShieldCheck size={14} />
                    <span>SHA-256 Encrypted</span>
                  </span>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label" style={{ fontWeight: '700' }}>
                  Set New Security Password / PIN (Min 6 Characters) *
                </label>
                <input
                  type="text"
                  required
                  minLength={6}
                  maxLength={32}
                  className="form-input"
                  style={{ fontSize: '14px', fontFamily: 'var(--font-mono)', fontWeight: '700', textAlign: 'center' }}
                  placeholder="Enter strong security password"
                  value={newPinValue}
                  onChange={e => setNewPinValue(e.target.value)}
                />
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '6px' }}>
                  Minimum 6 characters. Staff will use this security credential to log in with their phone number or ID.
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedStaffForPin(null)}
                  className="btn btn-glass btn-sm"
                  style={{ padding: '8px 16px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  style={{ padding: '8px 18px', fontWeight: '700' }}
                >
                  Save Security PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
