import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp, formatDateWord } from '../context/AppContext';
import { isDemo } from '../lib/supabase';
import { calculateDaysRemaining, phoneKey, todayStr } from '../lib/membership';
import { Modal } from './PageHeader';

const TEXTS = {
  ending: ['Plan ending', m => `Namaste ${m.name}! Your Som YOGYM ${m.program} plan ends on ${formatDateWord(m.endDate)}. Reply here or visit the desk to renew.`],
  ended: ['Plan ended', m => `Namaste ${m.name}! Your Som YOGYM ${m.program} plan ended on ${formatDateWord(m.endDate)}. We would love to see you back. Reply here to renew.`],
  welcome: ['Welcome', m => `Namaste ${m.name}! Welcome to Som YOGYM. Your ${m.program} plan is valid until ${formatDateWord(m.endDate)}.`],
  birthday: ['Birthday', m => `Happy birthday ${m.name}! Wishing you health and strength from everyone at Som YOGYM.`],
  own: ['My own message', () => '']
};

const MessageForm = ({ member, onClose }) => {
  const { sendDirectWhatsAppMessage } = useApp();
  const days = calculateDaysRemaining(member.endDate);
  const first = member.dateOfBirth?.slice(5) === todayStr().slice(5) ? 'birthday' : days < 0 ? 'ended' : days <= 7 ? 'ending' : 'own';
  const [kind, setKind] = useState(first);
  const [text, setText] = useState(TEXTS[first][1](member));
  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    // The demo has made-up numbers, so it opens WhatsApp without one.
    window.open(`https://wa.me/${isDemo ? '' : `91${phoneKey(member.phone)}`}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    onClose();
    await sendDirectWhatsAppMessage(member.id, text, `WhatsApp: ${TEXTS[kind][0]}`);
  };
  return (
    <Modal title={`WhatsApp ${member.name}`} onClose={onClose}>
      <form className="form" onSubmit={send}>
        <label>Message<select className="form-select" value={kind} onChange={e => { setKind(e.target.value); setText(TEXTS[e.target.value][1](member)); }}>{Object.entries(TEXTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</select></label>
        <textarea className="form-textarea" rows="5" required aria-label="Message text" value={text} onChange={e => setText(e.target.value)} />
        <button className="btn btn-glass-wa"><MessageCircle size={16} />Open in WhatsApp</button>
        <p className="muted">WhatsApp opens with this message ready. Press send there.</p>
      </form>
    </Modal>
  );
};

export const MessageModal = () => {
  const { selectedMemberForChat: m, setSelectedMemberForChat } = useApp();
  return m ? <MessageForm key={m.id} member={m} onClose={() => setSelectedMemberForChat(null)} /> : null;
};
