import React, { useState } from 'react';
import { useApp, formatDateWord } from '../context/AppContext';
import { renewMember } from '../lib/membership';
import { PLANS } from '../data/initialData';
import { Modal, Line } from './PageHeader';

const RenewForm = ({ member, onClose }) => {
  const { renewSubscription } = useApp();
  const [duration, setDuration] = useState(member.planDuration);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const ok = await renewSubscription(member.id, duration);
    setBusy(false);
    if (ok) onClose();
  };
  return (
    <Modal title={`Renew ${member.name}`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <div className="choices" role="radiogroup" aria-label="Plan length">
          {PLANS.map(p => <label key={p.duration}><input type="radio" name="plan" checked={duration === p.duration} onChange={() => setDuration(p.duration)} />{p.duration}{member.program === 'Gym' && <span className="muted">{p.gymPrice}</span>}</label>)}
        </div>
        <Line label="Now ends">{formatDateWord(member.endDate)}</Line>
        <Line label="Will end">{formatDateWord(renewMember(member, duration).endDate)}</Line>
        {member.isFrozen && <p className="muted">This also resumes the plan and gives back the frozen days.</p>}
        <button className="btn btn-glass-primary" disabled={busy}>{busy ? 'Saving...' : 'Renew plan'}</button>
      </form>
    </Modal>
  );
};

export const RenewModal = () => {
  const { selectedMemberForRenew: m, setSelectedMemberForRenew } = useApp();
  return m ? <RenewForm key={m.id} member={m} onClose={() => setSelectedMemberForRenew(null)} /> : null;
};
