/** Monthly figures counted from real records. Nothing here is estimated. */
import { todayStr, addDays, computeLifecycleStatus } from './membership.js';

const RENEWAL = 'Subscription Renewal Confirmation';
const LIVE = ['Active', 'Expiring Soon', 'Expiring Today'];

export const monthKeys = (count, today = todayStr()) => {
  const [y, m] = today.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(y, m - count + i, 1)).toISOString().slice(0, 7));
};

export const monthLabel = (key) => new Date(`${key}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export const monthlyFigures = ({ members, attendance, workouts }, count, today = todayStr()) => {
  const rows = monthKeys(count, today).map(key => ({ key, joined: 0, renewed: 0, visits: 0, workouts: 0 }));
  const at = new Map(rows.map(r => [r.key, r]));
  const add = (date, field) => { const row = at.get(String(date || '').slice(0, 7)); if (row) row[field]++; };
  members.forEach(m => {
    add(m.joinedDate, 'joined');
    m.communicationHistory.filter(x => x.type === RENEWAL).forEach(x => add(todayStr(new Date(x.timestamp)), 'renewed'));
  });
  attendance.forEach(a => add(a.date, 'visits'));
  workouts.forEach(w => add(w.date, 'workouts'));
  return rows;
};

export const currentFigures = ({ members, attendance }, today = todayStr()) => {
  const active = members.filter(m => LIVE.includes(computeLifecycleStatus(m, today)));
  const count = (key, value) => active.filter(m => m[key] === value).length;
  const recent = new Set(attendance.filter(a => a.date > addDays(today, -14)).map(a => a.memberId));
  return {
    active: active.length,
    frozen: members.filter(m => m.isFrozen).length,
    ended: members.filter(m => ['Grace Period', 'Expired'].includes(computeLifecycleStatus(m, today))).length,
    // Active members who have not come in for two weeks. New members get two weeks first.
    absent: active.filter(m => !recent.has(m.id) && m.startDate <= addDays(today, -14)),
    programs: ['Gym', 'Yoga', 'Hybrid'].map(name => [name, count('program', name)]),
    plans: ['1 Month', '3 Months', '6 Months', '12 Months'].map(name => [name, count('planDuration', name)])
  };
};
