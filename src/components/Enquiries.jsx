import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { phoneKey } from '../lib/membership';
import { PageHeader, Empty, Modal } from './PageHeader';

const NEXT = { New: ['Contacted', 'Mark as called'], Contacted: ['Trial booked', 'Book trial'] };
const INTERESTS = ['Gym Membership', 'Yoga Classes', 'Gym + Yoga Combo', 'Personal training'];
const SOURCES = ['Walk-in', 'Instagram', 'Google', 'Referral', 'Website'];
const LABEL = { New: 'New', Contacted: 'Called', 'Trial booked': 'Trial booked', Joined: 'Joined', Closed: 'Closed' };

const AddEnquiry = ({ onClose }) => {
  const { addEnquiry } = useApp();
  const [form, setForm] = useState({ name: '', phone: '', interest: INTERESTS[0], source: SOURCES[0], note: '' });
  const [error, setError] = useState('');
  const field = (key) => ({ className: 'form-input', value: form[key], onChange: e => { setError(''); setForm({ ...form, [key]: e.target.value }); } });
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Enter a name.');
    if (!/^\d{10}$/.test(phoneKey(form.phone))) return setError('Enter a 10-digit phone number.');
    if (await addEnquiry({ ...form, phone: phoneKey(form.phone) })) onClose();
  };
  return (
    <Modal title="Add enquiry" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Name<input required autoFocus {...field('name')} /></label>
        <label>Phone<input type="tel" required {...field('phone')} /></label>
        <div className="two">
          <label>Interested in<select {...field('interest')}>{INTERESTS.map(x => <option key={x}>{x}</option>)}</select></label>
          <label>How they found us<select {...field('source')}>{SOURCES.map(x => <option key={x}>{x}</option>)}</select></label>
        </div>
        <label>Note (optional)<input {...field('note')} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-glass-primary">Add enquiry</button>
      </form>
    </Modal>
  );
};

export const Enquiries = () => {
  const { enquiries, setEnquiryStage, setEnquiryToJoin } = useApp();
  const [adding, setAdding] = useState(false);
  const [done, setDone] = useState(false);
  const rows = enquiries.filter(e => ['Joined', 'Closed'].includes(e.stage) === done);
  return (
    <>
      <PageHeader title="Enquiries">
        <select className="form-select small" aria-label="Enquiries to show" value={done ? 'done' : 'open'} onChange={e => setDone(e.target.value === 'done')}><option value="open">Open</option><option value="done">Joined and closed</option></select>
        <button className="btn btn-glass-primary" onClick={() => setAdding(true)}><Plus size={16} />Add enquiry</button>
      </PageHeader>
      <div className="card">
        {rows.map(e => (
          <div className="item" key={e.id}>
            <div><strong>{e.name}</strong> <span className={`badge tone-${e.stage === 'Joined' ? 'good' : e.stage === 'Closed' ? 'idle' : 'soon'}`}>{LABEL[e.stage]}</span>
              <div className="muted"><a href={`tel:+91${e.phone}`}>{e.phone}</a>, {e.interest}, {e.source}</div>{e.note && <div>{e.note}</div>}</div>
            {e.stage === 'Closed' ? <button className="link" onClick={() => setEnquiryStage(e.id, 'Contacted')}>Reopen</button> : e.stage !== 'Joined' && (
              <div className="row">
                {NEXT[e.stage] && <button className="btn btn-glass" onClick={() => setEnquiryStage(e.id, NEXT[e.stage][0])}>{NEXT[e.stage][1]}</button>}
                <button className="btn btn-glass-primary" onClick={() => setEnquiryToJoin(e)}>Make member</button>
                <button className="link" onClick={() => setEnquiryStage(e.id, 'Closed')}>Close</button>
              </div>
            )}
          </div>
        ))}
        {!rows.length && <Empty>{done ? 'None yet.' : 'No open enquiries.'}</Empty>}
      </div>
      {adding && <AddEnquiry onClose={() => setAdding(false)} />}
    </>
  );
};
