import React from 'react';
import { formatDateWord } from '../context/AppContext';
import { setText } from '../lib/workouts';

export const WorkoutList = ({ workouts, limit = 5 }) => (workouts.length ? workouts.slice(0, limit).map(w => (
  <div key={w.id} style={{ padding: '10px 0', borderTop: '1px solid #E2E8F0', fontSize: '13px' }}>
    <strong style={{ color: 'var(--text-primary)' }}>{w.day}</strong> <span style={{ color: 'var(--text-muted)' }}>{formatDateWord(w.date)}</span>
    {w.exercises.map((e, i) => <div key={i} style={{ color: 'var(--text-secondary)' }}>{e.name}: {e.sets.map(setText).join(', ')}</div>)}
  </div>
)) : <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}>No workouts logged yet.</p>);
