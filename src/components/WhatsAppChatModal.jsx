import React, { useState } from 'react';
import { useApp, formatDateDMY } from '../context/AppContext';
import { 
  X, 
  Send, 
  ExternalLink, 
  CheckCheck, 
  ShieldCheck
} from 'lucide-react';

export const WhatsAppChatModal = () => {
  const { 
    selectedMemberForChat, 
    setSelectedMemberForChat, 
    sendDirectWhatsAppMessage, 
    systemConfig,
    templates 
  } = useApp();

  const [customText, setCustomText] = useState('');

  if (!selectedMemberForChat) return null;

  const member = selectedMemberForChat;

  const handleSend = (e) => {
    e?.preventDefault();
    if (!customText.trim()) return;
    sendDirectWhatsAppMessage(member.id, customText.trim(), "Direct WhatsApp Communication");
    setCustomText('');
  };

  const applyTemplate = (tpl) => {
    const text = tpl.content
      .replace(/{{name}}/g, member.name)
      .replace(/{{program}}/g, member.program)
      .replace(/{{duration}}/g, member.planDuration)
      .replace(/{{start_date}}/g, formatDateDMY(member.startDate))
      .replace(/{{end_date}}/g, formatDateDMY(member.endDate))
      .replace(/{{new_end_date}}/g, formatDateDMY(member.endDate));
    setCustomText(text);
  };

  const getWaMeUrl = () => {
    const encoded = encodeURIComponent(customText || `Namaste ${member.name} from Som YOGYM!`);
    return `https://wa.me/91${member.phone}?text=${encoded}`;
  };

  return (
    <div className="modal-backdrop">
      <div 
        className="modal-dialog animate-fade-in" 
        style={{ 
          maxWidth: '720px', 
          height: '85vh', 
          display: 'flex', 
          flexDirection: 'column', 
          overflow: 'hidden',
          padding: 0 
        }}
      >
        {/* WhatsApp Top Header Bar */}
        <div 
          style={{
            background: '#202C33',
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div 
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: '#128C7E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontWeight: '800',
                fontSize: '16px'
              }}
            >
              {member.name.charAt(0)}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#E9EDEF' }}>
                  {member.name}
                </h3>
                <span className="badge badge-active" style={{ fontSize: '10px', padding: '1px 6px' }}>
                  {member.program}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#8696A0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>+91 {member.phone}</span>
                <span>•</span>
                <span style={{ color: 'var(--wa-green)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <ShieldCheck size={13} />
                  Sender: +91 {systemConfig.businessPhone} • Mysuru
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <a 
              href={getWaMeUrl()} 
              target="_blank" 
              rel="noreferrer"
              className="btn btn-whatsapp btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              title="Open direct live chat in WhatsApp Web or Mobile App"
            >
              <ExternalLink size={13} />
              <span>Open in WhatsApp</span>
            </a>

            <button 
              onClick={() => setSelectedMemberForChat(null)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#8696A0',
                cursor: 'pointer',
                padding: '6px'
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Quick Template Selector Carousel */}
        <div 
          style={{
            background: '#111B21',
            padding: '10px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            whiteSpace: 'nowrap'
          }}
        >
          <span style={{ fontSize: '11px', color: 'var(--gold-primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Templates:
          </span>
          {templates.map(tpl => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl)}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '11.5px',
                color: 'var(--beige-200)',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--gold-primary)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
            >
              {tpl.title}
            </button>
          ))}
        </div>

        {/* Chat History Messages Stream */}
        <div 
          style={{
            flex: 1,
            background: '#0B141A',
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          {/* Security Notice Bubble */}
          <div 
            style={{
              alignSelf: 'center',
              background: '#182229',
              borderRadius: '8px',
              padding: '6px 14px',
              fontSize: '11px',
              color: '#FFD279',
              maxWidth: '85%',
              textAlign: 'center',
              border: '1px solid rgba(212, 175, 55, 0.2)'
            }}
          >
            Messages sent from official business sender: <strong>+91 {systemConfig.businessPhone}</strong>. Owner alert line: <strong>+91 {systemConfig.ownerPhone}</strong>.
          </div>

          {member.communicationHistory && member.communicationHistory.length > 0 ? (
            member.communicationHistory.slice().reverse().map((msg, idx) => (
              <div key={msg.id || idx} className="wa-bubble-sent">
                <div style={{ fontSize: '10px', color: 'var(--gold-light)', fontWeight: '700', marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {msg.type || "Notification"}
                </div>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.45', fontSize: '13px' }}>
                  {msg.message}
                </div>
                <div 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '4px',
                    marginTop: '4px',
                    fontSize: '10.5px',
                    color: '#8696A0'
                  }}
                >
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <CheckCheck size={14} color="#53BDEB" />
                </div>
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#8696A0', fontSize: '13px' }}>
              No previous WhatsApp messages recorded for this member. Select a template above or type a message below.
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form 
          onSubmit={handleSend}
          style={{
            background: '#202C33',
            padding: '12px 16px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '10px'
          }}
        >
          <textarea
            rows={2}
            className="form-textarea"
            placeholder="Type WhatsApp notification message or choose template above..."
            value={customText}
            onChange={e => setCustomText(e.target.value)}
            style={{
              flex: 1,
              background: '#2A3942',
              border: 'none',
              borderRadius: '8px',
              color: '#E9EDEF',
              fontSize: '13.5px',
              padding: '10px 14px',
              resize: 'none'
            }}
          />

          <button
            type="submit"
            className="btn btn-whatsapp"
            style={{
              padding: '12px 18px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Send size={16} />
            <span>Send Alert</span>
          </button>
        </form>
      </div>
    </div>
  );
};
