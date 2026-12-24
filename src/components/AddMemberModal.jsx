import React, { useState } from 'react';
import { todayStr as studioToday } from '../lib/membership';
import { useApp, formatDateDMY } from '../context/AppContext';
import { X, UserPlus, Sparkles } from 'lucide-react';

export const AddMemberModal = ({ enquiry, onClose }) => {
  const { addMember, setEnquiryStage, systemConfig } = useApp();

  const [formData, setFormData] = useState({
    name: enquiry?.name || '',
    phone: enquiry?.phone || '',
    email: '',
    emergencyContact: '',
    gender: 'Male',
    dateOfBirth: '',
    program: /Combo/.test(enquiry?.interest) ? 'Hybrid' : /Yoga/.test(enquiry?.interest) ? 'Yoga' : 'Gym',
    planDuration: '3 Months',
    startDate: studioToday(),
    fitnessGoal: '',
    healthConditions: 'None',
    trainerAssigned: 'Master Som',
    batchTime: 'Morning (06:00 AM - 07:30 AM)',
    notes: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Please fill in Member Name and Phone Number');
      return;
    }

    if (!await addMember(formData)) return;
    if (enquiry) await setEnquiryStage(enquiry.id, 'Joined');
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog animate-fade-in" style={{ maxWidth: '700px', padding: 0 }}>
        {/* Header */}
        <div 
          style={{
            padding: '22px 28px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#F8FAFC'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div 
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #BFDBFE'
              }}
            >
              <UserPlus size={20} color="var(--blue-primary)" />
            </div>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-primary)' }}>
                Enroll New Member (Mysuru Studio)
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Som YOGYM • Gym & Yoga Subscription CRM
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '28px' }}>
          {/* Notification Banner */}
          <div 
            style={{
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: '10px',
              padding: '12px 16px',
              marginBottom: '22px',
              fontSize: '13px',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            <Sparkles size={18} color="var(--blue-primary)" style={{ flexShrink: 0 }} />
            <span>
              On enrollment, an automated Welcome WhatsApp alert will be sent from <strong>+91 {systemConfig.businessPhone}</strong> and an alert to Owner at <strong>+91 {systemConfig.ownerPhone}</strong> in Mysuru.
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input 
                type="text" 
                required
                className="form-input" 
                placeholder="e.g. Rohan Verma"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label">WhatsApp Phone Number *</label>
              <input 
                type="tel" 
                required
                className="form-input" 
                placeholder="e.g. 9845123456 (10 digits)"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                type="email" 
                className="form-input" 
                placeholder="e.g. rohan@example.com"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            {/* Emergency Contact */}
            <div className="form-group">
              <label className="form-label">Emergency Contact</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. +91 98451 99999 (Father)"
                value={formData.emergencyContact}
                onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })}
              />
            </div>

            {/* Gender */}
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select 
                className="form-select"
                value={formData.gender}
                onChange={e => setFormData({ ...formData, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Date of Birth (for automated wishes) */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Date of Birth (Birthday Greeting)</span>
                {formData.dateOfBirth && (
                  <span style={{ color: 'var(--blue-primary)', fontWeight: '700' }}>
                    {formatDateDMY(formData.dateOfBirth)}
                  </span>
                )}
              </label>
              <input 
                type="date" 
                className="form-input" 
                value={formData.dateOfBirth}
                onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
              />
            </div>

            {/* Program Selection */}
            <div className="form-group">
              <label className="form-label">Enrolled Program *</label>
              <select 
                className="form-select"
                value={formData.program}
                onChange={e => setFormData({ ...formData, program: e.target.value })}
              >
                <option value="Gym">Gym (Weights & Cardio)</option>
                <option value="Yoga">Yoga (Ashtanga & Meditation)</option>
                <option value="Hybrid">Hybrid Combo (Gym + Yoga Studio)</option>
              </select>
            </div>

            {/* Plan Duration */}
            <div className="form-group">
              <label className="form-label">Subscription Duration *</label>
              <select 
                className="form-select"
                value={formData.planDuration}
                onChange={e => setFormData({ ...formData, planDuration: e.target.value })}
              >
                <option value="1 Month">1 Month</option>
                <option value="3 Months">3 Months (Standard)</option>
                <option value="6 Months">6 Months (Pro)</option>
                <option value="12 Months">12 Months (Annual Member)</option>
              </select>
            </div>

            {/* Start Date */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subscription Start Date</span>
                {formData.startDate && (
                  <span style={{ color: 'var(--blue-primary)', fontWeight: '700' }}>
                    {formatDateDMY(formData.startDate)}
                  </span>
                )}
              </label>
              <input 
                type="date" 
                className="form-input" 
                value={formData.startDate}
                onChange={e => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>

            {/* Batch Timing */}
            <div className="form-group">
              <label className="form-label">Preferred Batch Slot</label>
              <select 
                className="form-select"
                value={formData.batchTime}
                onChange={e => setFormData({ ...formData, batchTime: e.target.value })}
              >
                <option value="Morning (06:00 AM - 07:30 AM)">Morning (06:00 AM - 07:30 AM)</option>
                <option value="Morning (07:30 AM - 09:00 AM)">Morning (07:30 AM - 09:00 AM)</option>
                <option value="Sunrise Yoga (06:30 AM - 07:45 AM)">Sunrise Yoga (06:30 AM - 07:45 AM)</option>
                <option value="Evening (05:00 PM - 06:30 PM)">Evening (05:00 PM - 06:30 PM)</option>
                <option value="Evening (06:30 PM - 08:00 PM)">Evening (06:30 PM - 08:00 PM)</option>
                <option value="Late Evening (08:00 PM - 09:30 PM)">Late Evening (08:00 PM - 09:30 PM)</option>
              </select>
            </div>

            {/* Assigned Trainer */}
            <div className="form-group">
              <label className="form-label">Assigned Trainer / Coach</label>
              <select 
                className="form-select"
                value={formData.trainerAssigned}
                onChange={e => setFormData({ ...formData, trainerAssigned: e.target.value })}
              >
                <option value="Master Som (Head Coach)">Master Som (Head Coach)</option>
                <option value="Ananya Sharma (Lead Yoga Guru)">Ananya Sharma (Lead Yoga Guru)</option>
                <option value="Vikram Rao (Gym Coach)">Vikram Rao (Gym Coach)</option>
                <option value="Sneha Patel (Member Relations)">Sneha Patel (Member Relations)</option>
              </select>
            </div>

            {/* Fitness Goal */}
            <div className="form-group">
              <label className="form-label">Fitness Goal</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Strength, Weight Loss, Flexibility"
                value={formData.fitnessGoal}
                onChange={e => setFormData({ ...formData, fitnessGoal: e.target.value })}
              />
            </div>
          </div>

          {/* Health Conditions */}
          <div className="form-group">
            <label className="form-label">Health & Injury Notes</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Previous knee surgery, hypertension (cleared), none"
              value={formData.healthConditions}
              onChange={e => setFormData({ ...formData, healthConditions: e.target.value })}
            />
          </div>

          {/* Footer Buttons with iPhone Glass Style */}
          <div 
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '14px',
              marginTop: '28px',
              paddingTop: '18px',
              borderTop: '1px solid #E2E8F0'
            }}
          >
            <button 
              type="button" 
              onClick={onClose} 
              className="btn btn-glass btn-sm"
              style={{ padding: '9px 20px', border: '1px solid #CBD5E1' }}
            >
              <span style={{ color: '#0F172A', fontWeight: '700' }}>Cancel</span>
            </button>
            <button 
              type="submit" 
              className="btn btn-glass-primary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 22px' }}
            >
              <UserPlus size={16} />
              <span style={{ color: '#FFFFFF', fontWeight: '700' }}>Complete Enrollment & Trigger WhatsApp</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
