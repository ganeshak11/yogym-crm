import React from 'react';
import { Tag } from 'lucide-react';
import { useApp, computeLifecycleStatus } from '../context/AppContext';
import { PRICE_LIST } from '../data/initialData';
import { PageHeader, CardTitle, Line } from './PageHeader';

export const Plans = () => {
  const { members } = useApp();
  const active = members.filter(m => ['Active', 'Expiring Soon', 'Expiring Today'].includes(computeLifecycleStatus(m)));
  const count = (key, value) => active.filter(m => m[key] === value).length;
  return (
    <div className="page-wrapper animate-fade-in">
      <PageHeader icon={Tag} title="Plans" text="The price list from the website, for quick reference at the desk. No payments are recorded here." />
      <div className="grid grid-cols-2 gap-4" style={{ alignItems: 'start' }}>
        <div className="card">
          <CardTitle>Gym membership</CardTitle>
          {PRICE_LIST.membership.map(p => <Line key={p.duration} label={`${p.name}, ${count('planDuration', p.duration)} active members on this length`}>{p.price}</Line>)}
        </div>
        <div className="card">
          <CardTitle>Yoga and personal sessions</CardTitle>
          {PRICE_LIST.sessions.map(p => <Line key={p.name} label={p.name}>{p.price}</Line>)}
        </div>
        <div className="card">
          <CardTitle>Active members by programme</CardTitle>
          {['Gym', 'Yoga', 'Hybrid'].map(p => <Line key={p} label={p}>{count('program', p)}</Line>)}
        </div>
      </div>
    </div>
  );
};
