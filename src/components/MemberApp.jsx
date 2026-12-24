import React, { useState } from 'react';
import { Check, LogOut } from 'lucide-react';
import { useApp, calculateDaysRemaining, computeLifecycleStatus, formatDateWord } from '../context/AppContext';
import { todayStr, addDays } from '../lib/membership';
import { nextSession, finishedExercises, progressPoints } from '../lib/workouts';
import { ProgressChart } from './Charts';
import { WorkoutList } from './WorkoutList';
import { CardTitle, Line } from './PageHeader';

const Logger = ({ program, workouts, onSave }) => {
  const [draft, setDraft] = useState(() => nextSession(program, workouts));
  const [extra, setExtra] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (i, j, patch) => setDraft(d => ({
    ...d, exercises: d.exercises.map((e, x) => (x !== i ? e : { ...e, sets: e.sets.map((s, y) => (y !== j ? s : { ...s, ...patch })) }))
  }));
  const addSet = (i) => setDraft(d => ({ ...d, exercises: d.exercises.map((e, x) => (x !== i ? e : { ...e, sets: [...e.sets, { ...e.sets.at(-1), done: false }] })) }));
  const addExercise = (e) => {
    e.preventDefault();
    if (!extra.trim()) return;
    setDraft(d => ({ ...d, exercises: [...d.exercises, { name: extra.trim(), sets: [0, 1, 2].map(() => ({ kg: 0, reps: 10, done: false })) }] }));
    setExtra('');
  };
  const number = (i, j, key, label) => (
    <input className="form-input" type="number" min="0" step={key === 'kg' ? '0.5' : '1'} aria-label={label}
      value={draft.exercises[i].sets[j][key]}
      onChange={e => change(i, j, { [key]: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)) })} />
  );
  const done = finishedExercises(draft.exercises);
  const save = async () => {
    setBusy(true);
    // An emptied box counts as zero.
    const clean = done.map(e => ({ ...e, sets: e.sets.map(s => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v) || 0]))) }));
    await onSave(draft.day, clean);
    setBusy(false);
  };

  return (
    <section className="card">
      <CardTitle>Today: {draft.day}</CardTitle>
      <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>Tick each one as you finish it.</p>
      {draft.exercises.map((e, i) => {
        const timed = e.sets[0].minutes != null;
        return (
          <div key={i} style={{ marginTop: '18px' }}>
            <strong>{e.name}</strong>
            <div className="set-row" style={{ color: 'var(--text-muted)' }}><span>Set</span><span>{timed ? 'Minutes' : 'Weight (kg)'}</span><span>{timed ? '' : 'Reps'}</span><span /></div>
            {e.sets.map((s, j) => (
              <div className="set-row" key={j}>
                <span>{j + 1}</span>
                {timed ? <>{number(i, j, 'minutes', `${e.name} minutes`)}<span /></> : <>{number(i, j, 'kg', `${e.name} set ${j + 1} weight`)}{number(i, j, 'reps', `${e.name} set ${j + 1} reps`)}</>}
                <button type="button" className={`btn btn-glass btn-sm ${s.done ? 'set-done' : ''}`} aria-pressed={s.done} onClick={() => change(i, j, { done: !s.done })}>
                  {s.done && <Check size={13} color="#FFFFFF" />}<span>Done</span>
                </button>
              </div>
            ))}
            {!timed && <button type="button" onClick={() => addSet(i)} style={{ background: 'none', border: 'none', color: 'var(--blue-primary)', fontWeight: 600, fontSize: '13px', cursor: 'pointer', padding: '8px 0' }}>Add set</button>}
          </div>
        );
      })}
      <form onSubmit={addExercise} style={{ display: 'flex', gap: '8px', margin: '18px 0' }}>
        <input className="form-input" aria-label="Exercise name" placeholder="Another exercise" maxLength={60} value={extra} onChange={e => setExtra(e.target.value)} />
        <button className="btn btn-glass"><span>Add</span></button>
      </form>
      <button type="button" className="btn btn-glass-primary" style={{ width: '100%', opacity: done.length ? 1 : 0.5 }} disabled={!done.length || busy} onClick={save}><span>{busy ? 'Saving...' : 'Save workout'}</span></button>
    </section>
  );
};

export const MemberApp = () => {
  const { memberApp, saveMyWorkout, toggleMyEvent, logout, systemConfig } = useApp();
  const { member, visits, workouts, events, offers, messages } = memberApp;
  const [picked, setPicked] = useState('');
  const today = todayStr();
  const status = computeLifecycleStatus(member);
  const days = calculateDaysRemaining(member.endDate);
  const active = !member.isFrozen && days >= 0 && member.startDate <= today;
  const inside = visits.find(v => v.date === today && !v.checkedOutAt);
  const recent = visits.find(v => v.date >= addDays(today, -1));
  const names = [...new Set(workouts.flatMap(w => w.exercises.map(e => e.name)))];
  const exercise = names.includes(picked) ? picked : names[0];
  const timed = workouts.some(w => w.exercises.some(e => e.name === exercise && e.sets[0]?.minutes != null));

  return (
    <main className="member-app">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <img src="/yogym-logo.png" alt="Som YOGYM" style={{ height: '52px' }} />
        <button className="btn btn-glass-subtle btn-sm" onClick={logout}><LogOut size={14} /><span>Sign out</span></button>
      </header>
      <h1 style={{ fontSize: '26px', fontWeight: '800' }}>Hi {member.name.split(' ')[0]}</h1>

      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <CardTitle>{member.program}, {member.planDuration}</CardTitle><span className="badge badge-blue" style={{ height: 'fit-content' }}>{status}</span>
        </div>
        <Line label="Valid until">{formatDateWord(member.endDate)}</Line>
        <Line label="Right now">{inside ? `Checked in since ${inside.checkInTime}` : 'Not checked in'}</Line>
        <Line label="Visits in the last 7 days">{visits.filter(v => v.date > addDays(today, -7)).length}</Line>
        <Line label="Current streak">{recent?.streak || 0} {recent?.streak === 1 ? 'day' : 'days'}</Line>
        <Line label="Batch">{member.batchTime || 'Not set'}</Line>
        <Line label="Trainer">{member.trainerAssigned || 'Not set'}</Line>
      </section>

      {workouts.some(w => w.date === today)
        ? <section className="card"><CardTitle>Today's workout is saved</CardTitle><p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>Your trainer can see it.</p></section>
        : <Logger key={member.id} program={member.program} workouts={workouts} onSave={saveMyWorkout} />}

      {exercise && (
        <section className="card">
          <CardTitle>Progress</CardTitle>
          <label className="form-label">Exercise
            <select className="form-select" value={exercise} onChange={e => setPicked(e.target.value)} style={{ margin: '6px 0 12px' }}>{names.map(n => <option key={n}>{n}</option>)}</select>
          </label>
          <ProgressChart points={progressPoints(workouts, exercise)} unit={timed ? 'min' : 'kg'} />
        </section>
      )}
      <section className="card"><CardTitle>Recent workouts</CardTitle><WorkoutList workouts={workouts} limit={4} /></section>

      <section className="card">
        <CardTitle>Events</CardTitle>
        {events.map(e => (
          <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '10px 0', borderTop: '1px solid #E2E8F0', fontSize: '13.5px' }}>
            <div><strong>{e.title}</strong><div style={{ color: 'var(--text-secondary)' }}>{formatDateWord(e.date)}, {e.time}</div></div>
            <button className="btn btn-glass btn-sm" disabled={!e.joined && (!active || e.taken >= e.capacity)} onClick={() => toggleMyEvent(e.id)} style={{ flex: 'none', opacity: !e.joined && (!active || e.taken >= e.capacity) ? 0.5 : 1 }}>
              <span>{e.joined ? 'Cancel place' : e.taken >= e.capacity ? 'Full' : 'Join'}</span>
            </button>
          </div>
        ))}
        {!events.length && <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>No events coming up.</p>}
      </section>

      {offers.length > 0 && (
        <section className="card">
          <CardTitle>Offers</CardTitle>
          {offers.map(o => <div key={o.id} style={{ padding: '10px 0', borderTop: '1px solid #E2E8F0', fontSize: '13.5px' }}><strong>{o.title}</strong><div>{o.description}</div><div style={{ color: 'var(--text-muted)' }}>Code {o.code}, until {formatDateWord(o.validUntil)}</div></div>)}
        </section>
      )}
      {messages.length > 0 && (
        <section className="card">
          <CardTitle>Messages from the gym</CardTitle>
          {messages.map((m, i) => <div key={i} style={{ padding: '10px 0', borderTop: '1px solid #E2E8F0', fontSize: '13.5px' }}><strong>{m.type}</strong><div style={{ whiteSpace: 'pre-line' }}>{m.message}</div></div>)}
        </section>
      )}
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center' }}>Questions? Call the desk on <a href={`tel:+91${systemConfig.businessPhone}`}>{systemConfig.formattedBusinessPhone}</a></p>
    </main>
  );
};
