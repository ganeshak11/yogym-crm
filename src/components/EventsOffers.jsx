import React, { useState } from 'react';
import { useApp, formatDateDMY } from '../context/AppContext';
import { 
  Sparkles, 
  Calendar, 
  Award, 
  Plus, 
  Radio, 
  Users, 
  MapPin, 
  Tag, 
  X,
  UserCheck,
  UserX
} from 'lucide-react';

export const EventsOffers = () => {
  const { 
    events, 
    offers, 
    members,
    addEvent, 
    addOffer, 
    registerMemberForEvent,
    unregisterMemberFromEvent,
    dispatchBroadcast, 
    systemConfig,
    showToast 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState('events'); // 'events' | 'offers'
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedEventForAttendees, setSelectedEventForAttendees] = useState(null);
  const [memberToRegisterId, setMemberToRegisterId] = useState('');

  // Form states for new event
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Gym & Strength',
    date: new Date().toISOString().split('T')[0],
    time: '07:00 AM - 08:30 AM',
    venue: 'Som YOGYM Main Studio, Mysuru',
    instructor: 'Master Som',
    capacity: 40,
    description: '',
    broadcastTemplate: ''
  });

  // Form states for new offer
  const [newOffer, setNewOffer] = useState({
    title: '',
    code: 'YOGYM-PRIVILEGE',
    program: 'All Programs',
    validUntil: new Date().toISOString().split('T')[0],
    targetAudience: 'All Active Members',
    description: '',
    broadcastMessage: ''
  });

  const handleBroadcastEvent = (evt) => {
    dispatchBroadcast('all', evt.broadcastTemplate, `Event: ${evt.title}`);
    showToast(`Event "${evt.title}" broadcast sent via WhatsApp +91 ${systemConfig.businessPhone}!`, "Broadcast Sent", "gold");
  };

  const handleBroadcastOffer = (off) => {
    dispatchBroadcast('expiring_soon', off.broadcastMessage, `Offer: ${off.title}`);
    showToast(`Offer "${off.title}" broadcast sent via WhatsApp +91 ${systemConfig.businessPhone}!`, "Broadcast Sent", "gold");
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (activeSubTab === 'events') {
      if (!newEvent.title) return;
      addEvent(newEvent);
    } else {
      if (!newOffer.title) return;
      addOffer(newOffer);
    }
    setShowAddModal(false);
  };

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={26} color="var(--blue-primary)" />
            <span>Studio Events, Announcements & Offers</span>
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '3px' }}>
            Fitness challenges, yoga masterclasses, and renewal privileges at Som YOGYM, Mysuru.
          </p>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="btn btn-glass-primary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>{activeSubTab === 'events' ? 'Create New Event' : 'Create Special Offer'}</span>
        </button>
      </div>

      {/* Tabs (Horizontal Scroll on Mobile) */}
      <div 
        className="horizontal-scroll-tabs"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '14px',
          marginBottom: '26px'
        }}
      >
        <button
          onClick={() => setActiveSubTab('events')}
          className={`btn ${activeSubTab === 'events' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
          style={{ padding: '8px 18px' }}
        >
          <Calendar size={15} />
          <span>Fitness & Yoga Events ({events.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('offers')}
          className={`btn ${activeSubTab === 'offers' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
          style={{ padding: '8px 18px' }}
        >
          <Tag size={15} />
          <span>Retention Offers & Privileges ({offers.length})</span>
        </button>
      </div>

      {/* EVENTS GRID */}
      {activeSubTab === 'events' && (
        <div className="grid grid-cols-3 gap-6">
          {events.map(evt => {
            const fillPercent = Math.min(100, Math.round((evt.registeredCount / evt.capacity) * 100));
            return (
              <div key={evt.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <span className="badge badge-blue" style={{ fontSize: '11px' }}>
                      {evt.category}
                    </span>
                    <span className="badge badge-blue" style={{ fontSize: '11px' }}>
                      {evt.status}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '10px', lineHeight: '1.35' }}>
                    {evt.title}
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Calendar size={14} color="var(--blue-primary)" />
                      <span>{formatDateDMY(evt.date)} • {evt.time}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <MapPin size={14} color="var(--blue-primary)" />
                      <span>{evt.venue}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Award size={14} color="var(--blue-primary)" />
                      <span>Led by: <strong>{evt.instructor}</strong></span>
                    </div>
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '18px' }}>
                    {evt.description}
                  </p>

                  {/* Attendance Capacity Progress */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                      <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Registered Attendees</span>
                      <strong style={{ color: 'var(--blue-primary)' }}>{evt.registeredCount || 0} / {evt.capacity} Slots</strong>
                    </div>
                    <div style={{ height: '7px', background: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${fillPercent}%`, background: 'var(--blue-primary)' }} />
                    </div>
                  </div>
                </div>

                {/* Event Actions: Manage Attendees + WhatsApp Broadcast */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    onClick={() => setSelectedEventForAttendees(evt)}
                    className="btn btn-glass btn-sm"
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '12.5px', padding: '8px', border: '1px solid #BFDBFE', background: '#EFF6FF', color: 'var(--blue-primary)', fontWeight: '700' }}
                  >
                    <Users size={14} />
                    <span>Manage Attendees ({evt.registeredCount || 0})</span>
                  </button>

                  <button
                    onClick={() => handleBroadcastEvent(evt)}
                    className="btn btn-glass-wa btn-sm"
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '12.5px', padding: '8px' }}
                  >
                    <Radio size={14} />
                    <span>Broadcast via WhatsApp</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* OFFERS GRID */}
      {activeSubTab === 'offers' && (
        <div className="grid grid-cols-3 gap-6">
          {offers.map(off => (
            <div key={off.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span className="badge badge-blue" style={{ fontSize: '11px' }}>
                    {off.program}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', color: '#1D4ED8', background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '3px 8px', borderRadius: '5px', fontWeight: '700' }}>
                    {off.code}
                  </span>
                </div>

                <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '8px', lineHeight: '1.35' }}>
                  {off.title}
                </h3>

                <div style={{ fontSize: '12.5px', color: '#1D4ED8', fontWeight: '600', marginBottom: '12px' }}>
                  Valid Until: <strong>{formatDateDMY(off.validUntil)}</strong>
                </div>

                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '16px' }}>
                  {off.description}
                </p>

                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                  Target Audience: <strong style={{ color: 'var(--text-primary)' }}>{off.targetAudience}</strong>
                </div>
              </div>

              {/* Broadcast Offer */}
              <button
                onClick={() => handleBroadcastOffer(off)}
                className="btn btn-glass-wa btn-sm"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '13px', padding: '10px' }}
              >
                <Radio size={15} />
                <span>Broadcast Offer to Expiring Members</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-dialog animate-fade-in" style={{ maxWidth: '580px', padding: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '19px', fontWeight: '800', color: 'var(--text-primary)' }}>
                {activeSubTab === 'events' ? 'Schedule New Studio Event' : 'Create Member Retention Privilege'}
              </h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              {activeSubTab === 'events' ? (
                <>
                  <div className="form-group">
                    <label className="form-label">Event Title</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="e.g. Ashtanga Sound Bath Masterclass"
                      value={newEvent.title}
                      onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="form-group">
                      <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Date</span>
                        {newEvent.date && <span style={{ color: 'var(--blue-primary)', fontWeight: '700' }}>{formatDateDMY(newEvent.date)}</span>}
                      </label>
                      <input 
                        type="date" 
                        required 
                        className="form-input" 
                        value={newEvent.date}
                        onChange={e => setNewEvent({ ...newEvent, date: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Time Slot</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newEvent.time}
                        onChange={e => setNewEvent({ ...newEvent, time: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="form-group">
                      <label className="form-label">Instructor / Guru</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newEvent.instructor}
                        onChange={e => setNewEvent({ ...newEvent, instructor: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Capacity (Slots)</label>
                      <input 
                        type="number" 
                        className="form-input" 
                        value={newEvent.capacity}
                        onChange={e => setNewEvent({ ...newEvent, capacity: parseInt(e.target.value, 10) || 30 })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea 
                      rows={3} 
                      className="form-textarea"
                      placeholder="Brief details about the workshop..."
                      value={newEvent.description}
                      onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label className="form-label">Privilege / Offer Title</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      placeholder="e.g. 15 Extra Days on 6-Month Renewal"
                      value={newOffer.title}
                      onChange={e => setNewOffer({ ...newOffer, title: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="form-group">
                      <label className="form-label">Privilege Code</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newOffer.code}
                        onChange={e => setNewOffer({ ...newOffer, code: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Valid Until</span>
                        {newOffer.validUntil && <span style={{ color: 'var(--blue-primary)', fontWeight: '700' }}>{formatDateDMY(newOffer.validUntil)}</span>}
                      </label>
                      <input 
                        type="date" 
                        className="form-input" 
                        value={newOffer.validUntil}
                        onChange={e => setNewOffer({ ...newOffer, validUntil: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Terms / Offer Details</label>
                    <textarea 
                      rows={3} 
                      className="form-textarea"
                      placeholder="Eligibility notes..."
                      value={newOffer.description}
                      onChange={e => setNewOffer({ ...newOffer, description: e.target.value })}
                    />
                  </div>
                </>
              )}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-glass btn-sm" style={{ padding: '8px 18px', border: '1px solid #CBD5E1' }}>
                  <span style={{ color: '#0F172A', fontWeight: '700' }}>Cancel</span>
                </button>
                <button type="submit" className="btn btn-glass-primary btn-sm" style={{ padding: '8px 20px' }}>
                  <span style={{ color: '#FFFFFF', fontWeight: '700' }}>Publish & Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ATTENDEE ROSTER MODAL */}
      {selectedEventForAttendees && (
        <div className="modal-backdrop" onClick={() => setSelectedEventForAttendees(null)}>
          <div 
            className="modal-dialog animate-fade-in" 
            onClick={e => e.stopPropagation()}
            style={{ maxWidth: '620px', padding: '28px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '14px', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-primary)' }}>
                  Event Attendee Roster
                </h3>
                <div style={{ fontSize: '13px', color: 'var(--blue-primary)', fontWeight: '600', marginTop: '2px' }}>
                  {selectedEventForAttendees.title} ({selectedEventForAttendees.registeredCount || 0} / {selectedEventForAttendees.capacity})
                </div>
              </div>

              <button 
                onClick={() => setSelectedEventForAttendees(null)} 
                style={{ background: '#F1F5F9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Register Member Form */}
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '14px', marginBottom: '18px' }}>
              <label style={{ fontSize: '12.5px', fontWeight: '700', color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>
                Register Active Member for this Event:
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <select
                  value={memberToRegisterId}
                  onChange={e => setMemberToRegisterId(e.target.value)}
                  className="input-field"
                  style={{ flex: 1, fontSize: '13px' }}
                >
                  <option value="">Select a member to enroll...</option>
                  {members.map(m => {
                    const isEnrolled = (selectedEventForAttendees.attendees || []).includes(m.id);
                    return (
                      <option key={m.id} value={m.id} disabled={isEnrolled}>
                        {m.name} ({m.program}) {isEnrolled ? '✓ Already Enrolled' : ''}
                      </option>
                    );
                  })}
                </select>
                <button
                  type="button"
                  disabled={!memberToRegisterId}
                  onClick={() => {
                    if (memberToRegisterId) {
                      registerMemberForEvent(selectedEventForAttendees.id, memberToRegisterId);
                      setMemberToRegisterId('');
                      // refresh local view
                      const updated = events.find(e => e.id === selectedEventForAttendees.id);
                      if (updated) setSelectedEventForAttendees(updated);
                    }
                  }}
                  className="btn btn-glass-primary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 16px', opacity: !memberToRegisterId ? 0.6 : 1 }}
                >
                  <UserCheck size={14} />
                  <span>Register</span>
                </button>
              </div>
            </div>

            {/* Attendee List */}
            <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
              <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: '800', marginBottom: '10px' }}>
                Confirmed Attendees
              </div>

              {(selectedEventForAttendees.attendees || []).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No members currently registered for this event.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(selectedEventForAttendees.attendees || []).map(attendeeId => {
                    const member = members.find(m => m.id === attendeeId);
                    if (!member) return null;
                    return (
                      <div 
                        key={member.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          background: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '10px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div 
                            style={{ 
                              width: '32px', 
                              height: '32px', 
                              borderRadius: '8px', 
                              background: '#EFF6FF', 
                              color: '#1D4ED8', 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              fontWeight: '800', 
                              fontSize: '13px' 
                            }}
                          >
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: '700', fontSize: '13.5px', color: 'var(--text-primary)' }}>
                              {member.name}
                            </div>
                            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                              +91 {member.phone} • {member.program}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            unregisterMemberFromEvent(selectedEventForAttendees.id, member.id);
                            setSelectedEventForAttendees(prev => ({
                              ...prev,
                              attendees: (prev.attendees || []).filter(id => id !== member.id),
                              registeredCount: Math.max(0, (prev.registeredCount || 1) - 1)
                            }));
                          }}
                          className="btn btn-danger btn-sm"
                          style={{ padding: '5px 10px', fontSize: '11.5px' }}
                        >
                          <UserX size={13} />
                          <span>Remove</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginTop: '20px', borderTop: '1px solid #E2E8F0', paddingTop: '14px' }}>
              <button
                type="button"
                onClick={() => setSelectedEventForAttendees(null)}
                className="btn btn-glass btn-sm"
                style={{ padding: '8px 18px' }}
              >
                Close Roster
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
