import React, { useState } from 'react';
import { UserSearch, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from './PageHeader';

const STAGES = ['New', 'Contacted', 'Trial booked', 'Joined'];
const NEXT = { New: ['Contacted', 'Mark contacted'], Contacted: ['Trial booked', 'Book trial'] };
const INTERESTS = ['Gym + Yoga Combo', 'Gym Membership', 'Yoga Classes', 'Strength Training PT'];
const SOURCES = ['Walk-in', 'Instagram', 'Google', 'Referral', 'Website'];
const BLANK = { name: '', phone: '', interest: INTERESTS[0], source: SOURCES[0], note: '' };

export const Enquiries = () => {
  const { enquiries, addEnquiry, setEnquiryStage, setEnquiryToJoin } = useApp();
  const [form, setForm] = useState(null);
  const field = (key) => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) });
  const closed = enquiries.filter(e => e.stage === 'Closed');

  const submit = async (e) => {
    e.preventDefault();
    if (await addEnquiry(form)) setForm(null);
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <PageHeader icon={UserSearch} title="Enquiries" text="People asking about joining, from first contact to member.">
        <button className="btn btn-glass-primary btn-sm" onClick={() => setForm(BLANK)}><Plus size={16} /><span>Add Enquiry</span></button>
      </PageHeader>

      <div className="grid grid-cols-4 gap-4" style={{ alignItems: 'start' }}>
        {STAGES.map(stage => {
          const list = enquiries.filter(e => e.stage === stage);
          return (
            <section key={stage} aria-label={stage}>
              <h2 style={{ fontSize: '15px', fontWeight: '800', marginBottom: '10px' }}>{stage} <span className="badge badge-blue">{list.length}</span></h2>
              {list.map(e => (
                <div key={e.id} className="card" style={{ padding: '16px', marginBottom: '12px' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{e.name}</strong>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>+91 {e.phone}, {e.source}</div>
                  <div style={{ fontSize: '13px', fontWeight: '600', marginTop: '6px' }}>{e.interest}</div>
                  {e.note && <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{e.note}</p>}
                  {stage !== 'Joined' && (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                      {NEXT[stage]
                        ? <button className="btn btn-glass btn-sm" onClick={() => setEnquiryStage(e.id, NEXT[stage][0])}><span>{NEXT[stage][1]}</span></button>
                        : <button className="btn btn-glass-primary btn-sm" onClick={() => setEnquiryToJoin(e)}><span>Make member</span></button>}
                      <button className="btn btn-glass-subtle btn-sm" onClick={() => setEnquiryStage(e.id, 'Closed')}><span>Close</span></button>
                    </div>
                  )}
                </div>
              ))}
              {!list.length && <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>None right now.</p>}
            </section>
          );
        })}
      </div>

      {closed.length > 0 && (
        <details style={{ marginTop: '20px', fontSize: '13.5px' }}>
          <summary style={{ cursor: 'pointer', fontWeight: '700' }}>Closed ({closed.length})</summary>
          {closed.map(e => (
            <div key={e.id} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '8px 0' }}>
              <span>{e.name}, +91 {e.phone}</span>
              <button className="btn btn-glass btn-sm" onClick={() => setEnquiryStage(e.id, 'Contacted')}><span>Reopen</span></button>
            </div>
          ))}
        </details>
      )}

      {form && (
        <div className="modal-backdrop" onClick={() => setForm(null)}>
          <form className="modal-dialog animate-fade-in" role="dialog" aria-label="Add enquiry" onClick={e => e.stopPropagation()} onSubmit={submit} style={{ maxWidth: '480px', padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '800' }}>Add enquiry</h3>
              <button type="button" aria-label="Close" onClick={() => setForm(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <label className="form-group form-label">Name<input className="form-input" required {...field('name')} /></label>
            <label className="form-group form-label">Phone<input className="form-input" type="tel" required {...field('phone')} /></label>
            <label className="form-group form-label">Interested in<select className="form-select" {...field('interest')}>{INTERESTS.map(x => <option key={x}>{x}</option>)}</select></label>
            <label className="form-group form-label">Heard about us from<select className="form-select" {...field('source')}>{SOURCES.map(x => <option key={x}>{x}</option>)}</select></label>
            <label className="form-group form-label">Note<input className="form-input" {...field('note')} /></label>
            <button className="btn btn-glass-primary" style={{ width: '100%' }}><span>Add enquiry</span></button>
          </form>
        </div>
      )}
    </div>
  );
};
