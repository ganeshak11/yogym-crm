import React, { useState } from 'react';
import { useApp, computeLifecycleStatus, formatDateDMY } from '../context/AppContext';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  ExternalLink, 
  CheckCheck, 
  Clock, 
  Settings, 
  ShieldCheck, 
  Search, 
  Check, 
  Layers,
  ArrowLeft
} from 'lucide-react';

export const WhatsAppCRM = () => {
  const { 
    members, 
    templates, 
    sendDirectWhatsAppMessage, 
    runDailyExpiryScan, 
    apiConfig, 
    setApiConfig,
    systemConfig,
    showToast 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState('simulator'); // 'simulator' | 'templates' | 'api_settings'
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || null);
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'chat'
  const [messageInput, setMessageInput] = useState('');
  const [searchMember, setSearchMember] = useState('');

  const selectedMember = members.find(m => m.id === selectedMemberId) || members[0];

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedMember) return;
    sendDirectWhatsAppMessage(selectedMember.id, messageInput, "Custom Manual Message");
    setMessageInput('');
    showToast(`WhatsApp sent to ${selectedMember.name} via +91 ${systemConfig.businessPhone}!`, "Message Sent", "blue");
  };

  const handleApplyTemplate = (tpl) => {
    if (!selectedMember) return;
    const text = tpl.content
      .replace(/{{name}}/g, selectedMember.name)
      .replace(/{{program}}/g, selectedMember.program)
      .replace(/{{duration}}/g, selectedMember.planDuration)
      .replace(/{{start_date}}/g, formatDateDMY(selectedMember.startDate))
      .replace(/{{end_date}}/g, formatDateDMY(selectedMember.endDate))
      .replace(/{{new_end_date}}/g, formatDateDMY(selectedMember.endDate));
    setMessageInput(text);
  };

  const filteredMembers = members.filter(m => 
    m.name.toLowerCase().includes(searchMember.toLowerCase()) ||
    m.phone.includes(searchMember)
  );

  return (
    <div className="page-wrapper animate-fade-in" style={{ padding: '20px 36px 36px' }}>
      {/* Compact Top Header & Quick Action Ribbon */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: '800', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={22} color="var(--wa-green-dark)" />
            <span>WhatsApp CRM & Automation Hub</span>
          </h1>
          <p style={{ fontSize: '12.5px', color: '#64748B', marginTop: '2px' }}>
            Official outbound gateway for Som YOGYM, Mysuru (Zero Payments). Expiry alerts, automated queues & chat simulator.
          </p>
        </div>

        {/* Status Pill & Daily Scanner Trigger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '6px 12px', fontSize: '12px' }}>
            <span style={{ color: '#64748B' }}>Desk:</span>
            <strong style={{ color: '#15803D', fontFamily: 'var(--font-mono)' }}>+91 {systemConfig.businessPhone}</strong>
            <span style={{ color: '#CBD5E1' }}>|</span>
            <span style={{ color: '#64748B' }}>Owner:</span>
            <strong style={{ color: '#1D4ED8', fontFamily: 'var(--font-mono)' }}>+91 {systemConfig.ownerPhone}</strong>
            <span style={{ color: '#CBD5E1' }}>|</span>
            <span style={{ color: '#16A34A', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '700' }}>
              <ShieldCheck size={14} />
              <span>Meta Verified</span>
            </span>
          </div>

          <button 
            onClick={runDailyExpiryScan}
            className="btn btn-glass-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px', fontSize: '12px' }}
          >
            <Sparkles size={14} />
            <span>Scan Expiries & Dispatch</span>
          </button>
        </div>
      </div>

      {/* Sub Tabs: Simulator vs Templates vs API Config */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '10px',
          marginBottom: '16px'
        }}
      >
        <button
          onClick={() => setActiveSubTab('simulator')}
          className={`btn ${activeSubTab === 'simulator' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
          style={{ padding: '6px 14px', fontSize: '12.5px' }}
        >
          <MessageSquare size={14} />
          <span>Interactive Chat Simulator</span>
        </button>

        <button
          onClick={() => setActiveSubTab('templates')}
          className={`btn ${activeSubTab === 'templates' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
          style={{ padding: '6px 14px', fontSize: '12.5px' }}
        >
          <Layers size={14} />
          <span>Notification Templates ({templates.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('api_settings')}
          className={`btn ${activeSubTab === 'api_settings' ? 'btn-glass-primary' : 'btn-glass-subtle'} btn-sm`}
          style={{ padding: '6px 14px', fontSize: '12.5px' }}
        >
          <Settings size={14} />
          <span>Meta Cloud API Settings</span>
        </button>
      </div>

      {/* TAB 1: INTERACTIVE CHAT SIMULATOR (RESPONSIVE SPLIT SCREEN) */}
      {activeSubTab === 'simulator' && (
        <div className="whatsapp-crm-grid">
          {/* Member List Panel */}
          <div className={`whatsapp-panel-list ${mobileView === 'chat' ? 'whatsapp-hide-mobile' : ''}`}>
            {/* Search Input */}
            <div style={{ padding: '12px', borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} color="#64748B" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '32px', height: '34px', fontSize: '12.5px', borderRadius: '8px' }}
                  placeholder="Filter recipient..."
                  value={searchMember}
                  onChange={e => setSearchMember(e.target.value)}
                />
              </div>
            </div>

            {/* Scrollable Members List */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {filteredMembers.map(m => {
                const isSelected = selectedMember?.id === m.id;
                const status = computeLifecycleStatus(m);
                const lastMsg = m.communicationHistory && m.communicationHistory[0];

                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      setSelectedMemberId(m.id);
                      setMobileView('chat');
                    }}
                    style={{
                      padding: '10px 14px',
                      borderBottom: '1px solid #E2E8F0',
                      background: isSelected ? '#EFF6FF' : '#FFFFFF',
                      borderLeft: isSelected ? '4px solid #2563EB' : '4px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                      <strong style={{ fontSize: '13px', color: '#0F172A' }}>
                        {m.name}
                      </strong>
                      <span className={`badge ${status === 'Active' ? 'badge-blue' : 'badge-frozen'}`} style={{ fontSize: '9.5px', padding: '1px 5px' }}>
                        {status}
                      </span>
                    </div>

                    <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>+91 {m.phone}</span>
                      <span>•</span>
                      <span>{m.program}</span>
                    </div>

                    {lastMsg && (
                      <div style={{ fontSize: '11px', color: '#475569', marginTop: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {lastMsg.message}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Conversation & Simulator */}
          <div className={`whatsapp-panel-chat ${mobileView === 'list' ? 'whatsapp-hide-mobile' : ''}`}>
            {selectedMember ? (
              <>
                {/* Chat Header */}
                <div 
                  style={{
                    background: '#202C33',
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    {/* Mobile Back Button */}
                    <button
                      type="button"
                      onClick={() => setMobileView('list')}
                      className="mobile-only"
                      style={{
                        background: 'rgba(255,255,255,0.12)',
                        border: 'none',
                        color: '#FFFFFF',
                        borderRadius: '6px',
                        padding: '6px 8px',
                        cursor: 'pointer',
                        display: 'none',
                        alignItems: 'center'
                      }}
                      title="Back to contacts list"
                    >
                      <ArrowLeft size={16} />
                    </button>

                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#128C7E', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: '#FFFFFF', fontSize: '14px', flexShrink: 0 }}>
                      {selectedMember.name.charAt(0)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: '14px', fontWeight: '700', color: '#E9EDEF', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {selectedMember.name}
                        </span>
                        <span className="badge badge-blue" style={{ fontSize: '9px', padding: '1px 5px' }}>
                          {selectedMember.program}
                        </span>
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#8696A0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        +91 {selectedMember.phone}
                      </div>
                    </div>
                  </div>


                  <a 
                    href={`https://wa.me/91${selectedMember.phone}?text=${encodeURIComponent(messageInput || `Namaste ${selectedMember.name} from Som YOGYM!`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-whatsapp btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', fontSize: '11.5px' }}
                  >
                    <ExternalLink size={12} />
                    <span>Open in WhatsApp</span>
                  </a>
                </div>

                {/* Template Chips for Quick Insert */}
                <div 
                  style={{
                    background: '#111B21',
                    padding: '8px 14px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    overflowX: 'auto',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <span style={{ fontSize: '10.5px', color: '#93C5FD', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Quick Templates:
                  </span>
                  {templates.map(tpl => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleApplyTemplate(tpl)}
                      style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontSize: '11px',
                        color: '#E9EDEF',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {tpl.title}
                    </button>
                  ))}
                </div>

                {/* Chat Bubbles Feed */}
                <div 
                  style={{
                    flex: 1,
                    minHeight: 0,
                    background: '#0B141A',
                    backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
                    backgroundSize: '16px 16px',
                    overflowY: 'auto',
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  {/* Official Notice Banner */}
                  <div 
                    style={{
                      alignSelf: 'center',
                      background: '#182229',
                      borderRadius: '8px',
                      padding: '5px 12px',
                      fontSize: '11px',
                      color: '#93C5FD',
                      textAlign: 'center',
                      border: '1px solid rgba(59, 130, 246, 0.25)'
                    }}
                  >
                    Official Outbound Sender: <strong>+91 {systemConfig.businessPhone}</strong> | Owner Alert: <strong>+91 {systemConfig.ownerPhone}</strong>
                  </div>

                  {selectedMember.communicationHistory && selectedMember.communicationHistory.length > 0 ? (
                    selectedMember.communicationHistory.slice().reverse().map((msg, i) => (
                      <div key={msg.id || i} className="wa-bubble-sent" style={{ padding: '8px 12px', fontSize: '12.5px' }}>
                        <div style={{ fontSize: '10px', color: '#93C5FD', fontWeight: '800', marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {msg.type}
                        </div>
                        <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
                          {msg.message}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', marginTop: '4px', fontSize: '10px', color: '#8696A0' }}>
                          <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <CheckCheck size={13} color="#53BDEB" />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', color: '#8696A0', padding: '32px', fontSize: '12.5px' }}>
                      No messages sent yet. Use template chips above or compose a message below.
                    </div>
                  )}
                </div>

                {/* Message Input Box */}
                <form 
                  onSubmit={handleSendMessage}
                  style={{
                    background: '#202C33',
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    borderTop: '1px solid rgba(255,255,255,0.08)'
                  }}
                >
                  <input 
                    type="text"
                    className="form-input"
                    placeholder={`Message ${selectedMember.name} (via +91 ${systemConfig.businessPhone})...`}
                    value={messageInput}
                    onChange={e => setMessageInput(e.target.value)}
                    style={{
                      flex: 1,
                      background: '#2A3942',
                      border: 'none',
                      color: '#E9EDEF',
                      borderRadius: '8px',
                      padding: '9px 14px',
                      fontSize: '13px'
                    }}
                  />

                  <button
                    type="submit"
                    className="btn btn-whatsapp"
                    style={{ padding: '9px 18px', borderRadius: '8px', fontSize: '12.5px' }}
                  >
                    <Send size={14} />
                    <span>Send</span>
                  </button>
                </form>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#8696A0', fontSize: '13px' }}>
                Select a member on the left to view and send WhatsApp alerts
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TEMPLATES LIBRARY */}
      {activeSubTab === 'templates' && (
        <div className="grid grid-cols-2 gap-4">
          {templates.map(tpl => (
            <div key={tpl.id} className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-blue" style={{ fontSize: '11px' }}>
                  {tpl.category}
                </span>
                <span style={{ fontSize: '11.5px', color: '#64748B' }}>
                  Sender: +91 {systemConfig.businessPhone}
                </span>
              </div>

              <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0F172A', marginBottom: '6px' }}>
                {tpl.title}
              </h3>

              <div style={{ fontSize: '12px', color: '#2563EB', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={13} />
                <span>Trigger: {tpl.trigger}</span>
              </div>

              <div 
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '12.5px',
                  color: '#0F172A',
                  whiteSpace: 'pre-wrap',
                  lineHeight: '1.45',
                  maxHeight: '140px',
                  overflowY: 'auto'
                }}
              >
                {tpl.content}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px', borderTop: '1px solid #E2E8F0', paddingTop: '10px' }}>
                <div style={{ fontSize: '11px', color: '#64748B' }}>
                  Variables: {tpl.variables.map(v => `{{${v}}}`).join(', ')}
                </div>
                <button
                  onClick={() => {
                    setActiveSubTab('simulator');
                    handleApplyTemplate(tpl);
                  }}
                  className="btn btn-glass-primary btn-sm"
                  style={{ padding: '6px 14px', fontSize: '11.5px' }}
                >
                  <span>Test in Simulator</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: META CLOUD API SETTINGS */}
      {activeSubTab === 'api_settings' && (
        <div className="card" style={{ maxWidth: '820px', padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings size={18} color="#2563EB" />
            <span>Meta WhatsApp Cloud API Configuration</span>
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
            Configure your official WhatsApp Business API credentials for direct automated deliveries in Mysuru.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Configured Business Sender Phone</label>
              <input 
                type="text" 
                className="form-input" 
                value={apiConfig.businessPhone}
                onChange={e => setApiConfig({ ...apiConfig, businessPhone: e.target.value })}
              />
              <span style={{ fontSize: '11.5px', color: '#15803D', fontWeight: '600' }}>Official notification line: 7019292002</span>
            </div>

            <div className="form-group">
              <label className="form-label">Configured Owner WhatsApp Number</label>
              <input 
                type="text" 
                className="form-input" 
                value={apiConfig.ownerPhone}
                onChange={e => setApiConfig({ ...apiConfig, ownerPhone: e.target.value })}
              />
              <span style={{ fontSize: '11.5px', color: '#2563EB', fontWeight: '600' }}>Owner alert digest line: 8618484882</span>
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number ID</label>
              <input 
                type="text" 
                className="form-input" 
                value={apiConfig.phoneNumberId}
                onChange={e => setApiConfig({ ...apiConfig, phoneNumberId: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">WhatsApp Business Account ID (WABA ID)</label>
              <input 
                type="text" 
                className="form-input" 
                value={apiConfig.wabaId}
                onChange={e => setApiConfig({ ...apiConfig, wabaId: e.target.value })}
              />
            </div>
          </div>

          <div 
            style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '10px',
              padding: '14px',
              marginTop: '10px',
              marginBottom: '20px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A' }}>
                Automated Daily Expiry Cron Scanner
              </span>
              <span className="badge badge-blue">Active (08:00 AM IST)</span>
            </div>
            <p style={{ fontSize: '12px', color: '#475569', lineHeight: '1.45' }}>
              Automatically scans all member records daily, calculates days remaining, and queues 7-day, 3-day, day-of-expiry, and grace period messages from <strong>7019292002</strong>, and sends a consolidated digest to Owner <strong>8618484882</strong> at Som YOGYM, Mysuru.
            </p>
          </div>

          <button 
            type="button"
            onClick={() => showToast("Meta WhatsApp API configuration saved successfully!", "Settings Updated", "blue")}
            className="btn btn-glass-primary"
            style={{ padding: '9px 20px' }}
          >
            <Check size={15} />
            <span>Save API Configuration</span>
          </button>
        </div>
      )}
    </div>
  );
};
