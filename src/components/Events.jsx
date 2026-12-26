import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp, formatDateWord } from '../context/AppContext';
import { todayStr } from '../lib/membership';
import { PageHeader, CardTitle, Empty, Modal } from './PageHeader';

const EVENT = { title: '', date: '', time: '', instructor: 'Master Som', capacity: 30, description: '' };
const OFFER = { title: '', code: '', validUntil: '', description: '' };

const AddForm = ({ kind, onClose }) => {
  const { addEvent, addOffer } = useApp();
  const [form, setForm] = useState(kind === 'event' ? EVENT : OFFER);
  const [busy, setBusy] = useState(false);
  const field = (key) => ({ className: 'form-input', required: true, value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const ok = await (kind === 'event' ? addEvent({ ...form, capacity: Number(form.capacity), venue: 'Som YOGYM' }) : addOffer({ ...form, code: form.code.toUpperCase() }));
    setBusy(false);
    if (ok) onClose();
  };
  return (
    <Modal title={kind === 'event' ? 'Add event' : 'Add offer'} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>Title<input {...field('title')} /></label>
        {kind === 'event' ? (
          <div className="two">
            <label>Date<input type="date" min={todayStr()} {...field('date')} /></label><label>Time<input placeholder="6:30 am to 8:00 am" {...field('time')} /></label>
            <label>Led by<input {...field('instructor')} /></label><label>Places<input type="number" min="1" {...field('capacity')} /></label>
          </div>
        ) : <div className="two"><label>Code<input {...field('code')} /></label><label>Valid until<input type="date" min={todayStr()} {...field('validUntil')} /></label></div>}
        <label>Details<input {...field('description')} /></label>
        <button className="btn btn-glass-primary" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
      </form>
    </Modal>
  );
};

const People = ({ event, onClose }) => {
  const { members, registerMemberForEvent, unregisterMemberFromEvent } = useApp();
  const [pick, setPick] = useState('');
  const going = event.attendees || [];
  const add = async (e) => { e.preventDefault(); if (await registerMemberForEvent(event.id, pick)) setPick(''); };
  return (
    <Modal title={event.title} onClose={onClose}>
      <p className="muted">{going.length} of {event.capacity} places taken</p>
      {going.length < event.capacity && (
        <form className="row nowrap" onSubmit={add}>
          <select className="form-select" required aria-label="Member to add" value={pick} onChange={e => setPick(e.target.value)}><option value="">Choose a member</option>{members.filter(m => !going.includes(m.id)).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
          <button className="btn btn-glass-primary">Add</button>
        </form>
      )}
      {going.map(id => members.find(m => m.id === id)).filter(Boolean).map(m => <div className="item" key={m.id}>{m.name}<button className="link" onClick={() => unregisterMemberFromEvent(event.id, m.id)}>Remove</button></div>)}
    </Modal>
  );
};

export const Events = () => {
  const { events, offers } = useApp();
  const [adding, setAdding] = useState('');
  const [openId, setOpenId] = useState(null);
  const today = todayStr();
  const coming = events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const live = offers.filter(o => o.validUntil >= today);
  const event = events.find(e => e.id === openId);
  return (
    <>
      <PageHeader title="Events and offers">
        <button className="btn btn-glass" onClick={() => setAdding('offer')}><Plus size={16} />Add offer</button>
        <button className="btn btn-glass-primary" onClick={() => setAdding('event')}><Plus size={16} />Add event</button>
      </PageHeader>
      <div className="cols even">
        <section className="card">
          <CardTitle>Coming events</CardTitle>
          {coming.map(e => <div className="item" key={e.id}><div><strong>{e.title}</strong><div className="muted">{formatDateWord(e.date)}, {e.time}. Led by {e.instructor}</div></div><button className="btn btn-glass" onClick={() => setOpenId(e.id)}>{(e.attendees || []).length} of {e.capacity} going</button></div>)}
          {!coming.length && <Empty>No events coming up.</Empty>}
        </section>
        <section className="card">
          <CardTitle>Current offers</CardTitle>
          {live.map(o => <div className="item" key={o.id}><div><strong>{o.title}</strong><div>{o.description}</div><div className="muted">Code {o.code}, until {formatDateWord(o.validUntil)}</div></div></div>)}
          {!live.length && <Empty>No offers right now.</Empty>}
        </section>
      </div>
      {adding && <AddForm kind={adding} onClose={() => setAdding('')} />}
      {event && <People event={event} onClose={() => setOpenId(null)} />}
    </>
  );
};
