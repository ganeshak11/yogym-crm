import React, { useState } from 'react';
import { useApp, computeEndDate } from '../context/AppContext';
import { X, Save } from 'lucide-react';

const EditMemberForm = ({ member, onClose, onSave, staff }) => {
  const [formData, setFormData] = useState({
    name: member.name || '',
    phone: member.phone || '',
    email: member.email || '',
    emergencyContact: member.emergencyContact || '',
    gender: member.gender || 'Male',
    dateOfBirth: member.dateOfBirth || '',
    program: member.program || 'Gym',
    planDuration: member.planDuration || '3 Months',
    startDate: member.startDate || '',
    endDate: member.endDate || '',
    fitnessGoal: member.fitnessGoal || '',
    healthConditions: member.healthConditions || '',
    trainerAssigned: member.trainerAssigned || 'Master Som',
    batchTime: member.batchTime || 'Morning (06:00 AM - 07:30 AM)',
    notes: member.notes || ''
  });

  const handleDurationChange = (duration) => {
    const updatedEndDate = computeEndDate(formData.startDate, duration);
    setFormData(prev => ({
      ...prev,
      planDuration: duration,
      endDate: updatedEndDate
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) return;
    if (await onSave(member.id, formData)) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-dialog animate-fade-in" 
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '640px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '22px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)' }}>
              Edit Member Profile
            </h3>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Updating details for <strong style={{ color: 'var(--blue-primary)' }}>{member.name}</strong> ({member.id})
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose}
            style={{ background: '#F1F5F9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Personal Details */}
          <div>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-primary)', fontWeight: '800', display: 'block', marginBottom: '10px' }}>
              Personal & Contact Information
            </span>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name *</label>
                <input 
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">WhatsApp Phone (+91) *</label>
                <input 
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Email Address</label>
                <input 
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Emergency Contact & Relation</label>
                <input 
                  type="text"
                  value={formData.emergencyContact}
                  onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })}
                  className="input-field"
                  placeholder="+91 ... (Spouse / Parent)"
                />
              </div>

              <div>
                <label className="label">Gender</label>
                <select 
                  value={formData.gender}
                  onChange={e => setFormData({ ...formData, gender: e.target.value })}
                  className="input-field"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="label">Date of Birth (For Birthday Alerts)</label>
                <input 
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Program & Schedule */}
          <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-primary)', fontWeight: '800', display: 'block', marginBottom: '10px' }}>
              Program, Coach & Batch Schedule
            </span>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Discipline / Program</label>
                <select 
                  value={formData.program}
                  onChange={e => setFormData({ ...formData, program: e.target.value })}
                  className="input-field"
                >
                  <option value="Gym">Gym (Strength & Hypertrophy)</option>
                  <option value="Yoga">Yoga (Mindfulness & Flow)</option>
                  <option value="Hybrid">Hybrid (Gym + Yoga Pass)</option>
                </select>
              </div>

              <div>
                <label className="label">Assigned Coach / Trainer</label>
                <select 
                  value={formData.trainerAssigned}
                  onChange={e => setFormData({ ...formData, trainerAssigned: e.target.value })}
                  className="input-field"
                >
                  <option value="Master Som (Head Coach)">Master Som (Head Coach)</option>
                  <option value="Ananya Sharma (Lead Yoga Guru)">Ananya Sharma (Lead Yoga Guru)</option>
                  <option value="Vikram Rao (Gym Coach)">Vikram Rao (Gym Coach)</option>
                  <option value="Som & Ananya (Dual Coaching)">Som & Ananya (Dual Coaching)</option>
                  {staff.map(s => (
                    <option key={s.id} value={`${s.name} (${s.role})`}>{s.name} ({s.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Batch Time</label>
                <select 
                  value={formData.batchTime}
                  onChange={e => setFormData({ ...formData, batchTime: e.target.value })}
                  className="input-field"
                >
                  <option value="Morning (06:00 AM - 07:30 AM)">Morning (06:00 AM - 07:30 AM)</option>
                  <option value="Sunrise Yoga (06:30 AM - 07:45 AM)">Sunrise Yoga (06:30 AM - 07:45 AM)</option>
                  <option value="Morning (08:00 AM - 09:15 AM)">Morning (08:00 AM - 09:15 AM)</option>
                  <option value="Evening Gentle Yoga (05:30 PM - 06:45 PM)">Evening Gentle Yoga (05:30 PM - 06:45 PM)</option>
                  <option value="Evening (06:30 PM - 08:00 PM)">Evening (06:30 PM - 08:00 PM)</option>
                  <option value="Evening (07:30 PM - 08:45 PM)">Evening (07:30 PM - 08:45 PM)</option>
                </select>
              </div>

              <div>
                <label className="label">Plan Duration</label>
                <select 
                  value={formData.planDuration}
                  onChange={e => handleDurationChange(e.target.value)}
                  className="input-field"
                >
                  <option value="1 Month">1 Month</option>
                  <option value="3 Months">3 Months</option>
                  <option value="6 Months">6 Months</option>
                  <option value="12 Months">12 Months</option>
                </select>
              </div>

              <div>
                <label className="label">Subscription Start Date</label>
                <input 
                  type="date"
                  value={formData.startDate}
                  onChange={e => {
                    const newStart = e.target.value;
                    const newEnd = computeEndDate(newStart, formData.planDuration);
                    setFormData({ ...formData, startDate: newStart, endDate: newEnd });
                  }}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Subscription End Date</label>
                <input 
                  type="date"
                  value={formData.endDate}
                  onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Fitness Goal & Health Conditions */}
          <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-primary)', fontWeight: '800', display: 'block', marginBottom: '10px' }}>
              Training Goals & Health Profile
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="label">Fitness & Progression Goal</label>
                <input 
                  type="text"
                  value={formData.fitnessGoal}
                  onChange={e => setFormData({ ...formData, fitnessGoal: e.target.value })}
                  className="input-field"
                  placeholder="e.g. 100kg Bench Press, Flexibility, Weight Loss..."
                />
              </div>

              <div>
                <label className="label" style={{ color: '#DC2626' }}>
                  Health Conditions, Injuries or Precautions
                </label>
                <input 
                  type="text"
                  value={formData.healthConditions}
                  onChange={e => setFormData({ ...formData, healthConditions: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Shoulder mobility check, Mild hypertension, None..."
                />
              </div>

              <div>
                <label className="label">Coach & Front Desk Notes</label>
                <textarea 
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="input-field"
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #E2E8F0', paddingTop: '18px', marginTop: '6px' }}>
            <button 
              type="button"
              onClick={onClose}
              className="btn btn-glass btn-sm"
              style={{ padding: '8px 18px' }}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="btn btn-glass-primary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 22px' }}
            >
              <Save size={15} />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const EditMemberModal = () => {
  const { 
    selectedMemberForEdit, 
    setSelectedMemberForEdit, 
    updateMember, 
    staff 
  } = useApp();

  if (!selectedMemberForEdit) return null;

  return (
    <EditMemberForm 
      key={selectedMemberForEdit.id}
      member={selectedMemberForEdit}
      onClose={() => setSelectedMemberForEdit(null)}
      onSave={updateMember}
      staff={staff}
    />
  );
};
