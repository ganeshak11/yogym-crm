/**
 * Demo only (npm run demo). Stands in for Supabase with made-up data kept in this browser.
 * It answers just the calls this app makes. Production builds do not include it.
 */
import { todayStr, addDays, computeEndDate } from './membership';
import { nextSession } from './workouts';

const KEY = 'yogym_demo_v1';
export const DEMO_OWNER = 'owner@demo.test';
export const DEMO_DESK = 'desk@demo.test';

const buildSample = () => {
  let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(r() * a.length)];
  const today = todayStr();
  const batches = ['Morning (06:00 AM - 07:30 AM)', 'Morning (07:30 AM - 09:00 AM)', 'Evening (05:00 PM - 06:30 PM)', 'Evening (06:30 PM - 08:00 PM)', 'Late Evening (08:00 PM - 09:30 PM)'];
  const names = 'Aarav Shetty,Meera Rao,Rohan Kulkarni,Divya Nair,Karthik Gowda,Sneha Patil,Imran Khan,Pooja Hegde,Vikram Joshi,Ananya Das,Suresh Kumar,Fatima Sheikh,Nikhil Bhat,Lakshmi Iyer,Arjun Menon,Ritu Sharma,Manoj Reddy,Kavya Murthy,Joel Dsouza,Neha Verma,Harish Naik,Tanvi Kamath,Sameer Ali,Priya Pillai'.split(',');
  const left = [41, 7, -2, 120, 2, 77, -12, 170, 18, 64, 0, 33, 150, -1, 90, 25, 300, 3, 12, 48, -30, 170, 55, 101];
  const iso = (date, hour, minute) => `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`;
  const clock = (h, m) => `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  const members = [], attendance = [], workouts = [];

  names.forEach((name, i) => {
    const program = ['Gym', 'Gym', 'Hybrid', 'Yoga', 'Gym', 'Yoga', 'Gym', 'Hybrid', 'Gym', 'Yoga'][i % 10];
    const duration = left[i] > 180 ? '12 Months' : left[i] > 90 ? '6 Months' : left[i] > 30 ? '3 Months' : '1 Month';
    const months = parseInt(duration, 10);
    const end = addDays(today, left[i]);
    let start = addDays(end, -Math.round(months * 30.4));
    while (computeEndDate(start, duration) > end) start = addDays(start, -1);
    const b = Math.floor(r() * 5), usual = [6, 7, 17, 18, 20][b], often = 0.35 + r() * 0.4;
    const m = {
      id: `YGM-${1001 + i}`, name, phone: `90000000${i + 10}`, email: `${name.toLowerCase().replace(/ /g, '.')}@example.com`, emergency_contact: '',
      gender: i % 2 ? 'Female' : 'Male', date_of_birth: i === 8 ? `1994${today.slice(4)}`.replace('02-29', '02-28') : `${1978 + Math.floor(r() * 26)}-${String(1 + Math.floor(r() * 12)).padStart(2, '0')}-${String(1 + Math.floor(r() * 28)).padStart(2, '0')}`,
      joined_date: start < addDays(today, -60) ? start : addDays(today, -60 - i), program, plan_duration: duration, start_date: start, end_date: end,
      fitness_goal: pick(program === 'Yoga' ? ['Flexibility', 'Stress relief'] : ['Lose weight', 'Build muscle', 'Strength']), health_conditions: i % 7 === 3 ? 'Old knee injury, avoid deep squats' : 'None reported',
      trainer_assigned: program === 'Yoga' ? 'Ananya Sharma (Lead Yoga Guru)' : pick(['Master Som (Head Coach)', 'Vikram Rao (Gym Coach)']), batch_time: batches[b], notes: '',
      is_frozen: i === 19, frozen_on: i === 19 ? addDays(today, -6) : null, communication_history: [], created_at: iso(addDays(today, -100 + i), 9, 0)
    };
    members.push(m);
    let streak = 0;
    const history = [];
    for (let d = 45; d > 0; d--) {
      if ((left[i] < 0 && d <= -left[i]) || (i === 19 && d <= 6) || r() > often) { streak = 0; continue; }
      const date = addDays(today, -d), hour = usual, minute = Math.floor(r() * 55);
      streak++;
      const inAt = iso(date, hour, minute);
      attendance.push({ id: `att-${i}-${d}`, member_id: m.id, member_name: name, phone: m.phone, program, batch_time: m.batch_time, trainer: m.trainer_assigned, date, check_in_time: clock(hour, minute), streak, created_at: inAt, checked_out_at: new Date(Date.parse(inAt) + (50 + r() * 45) * 60000).toISOString() });
      if (r() < 0.8) {
        const next = nextSession(program, history), step = history.length % 3 === 0;
        const w = { id: `wk-${i}-${d}`, member_id: m.id, date, day: next.day, created_at: inAt, exercises: next.exercises.map(e => ({ name: e.name, sets: e.sets.map(s => (s.minutes != null ? { minutes: s.minutes + (step ? 1 : 0) } : { kg: s.kg + 2.5, reps: s.reps - Math.floor(r() * 3) })) })) };
        history.unshift(w);
        workouts.push(w);
      }
    }
  });

  // Who is here now: people who came in the last couple of hours
  [[0, 35], [3, 70], [5, 20], [8, 52], [11, 12], [16, 64], [21, 44], [7, 190, 95], [12, 230, 130], [15, 260, 190]].forEach(([i, ago, out]) => {
    const at = new Date(Date.now() - ago * 60000), m = members[i];
    if (todayStr(at) !== today) return;
    const [h, min] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(at).split(':').map(Number);
    const before = attendance.find(a => a.member_id === m.id && a.date === addDays(today, -1));
    attendance.push({ id: `att-${i}-0`, member_id: m.id, member_name: m.name, phone: m.phone, program: m.program, batch_time: m.batch_time, trainer: m.trainer_assigned, date: today, check_in_time: clock(h, min), streak: (before?.streak || 0) + 1, created_at: at.toISOString(), checked_out_at: out ? new Date(Date.now() - out * 60000).toISOString() : null });
  });

  const staff = [
    ['Master Som', 'Owner / Super Admin', 'owner', DEMO_OWNER, 'Strength & Overall Gym Direction'], ['Gym Desk', 'Gym Desk Administrator', 'staff', DEMO_DESK, 'Check-in, renewals and message desk'],
    ['Ananya Sharma', 'Lead Yoga Guru', 'staff', 'ananya@demo.test', 'Ashtanga, Hatha & Pranayama'], ['Vikram Rao', 'Gym Coach', 'staff', 'vikram@demo.test', 'Strength & Conditioning']
  ].map(([name, role, role_type, email, specialization], i) => ({ id: `STF-0${i + 1}`, name, role, role_type, email, specialization, phone: `900000009${i}`, status: 'Active', joined_date: '2024-01-01', batch_assigned: 'General Shifts', created_at: `2024-01-0${i + 1}` }));
  const event = (id, title, category, days, time, instructor, capacity, attendees, description) => ({ id, title, category, date: addDays(today, days), time, venue: 'Som YOGYM', instructor, capacity, attendees, registered_count: attendees.length, status: 'Open', description, broadcast_template: `*${title}*\n\nHi {{name}}, join us at ${time}. ${description}` });
  const offer = (id, title, code, days, description, target_audience) => ({ id, title, code, program: 'All Programs', valid_until: addDays(today, days), description, target_audience, broadcast_message: `*${title}*\n\nHi {{name}}, ${description}` });
  const enquiry = (i, name, source, stage, interest, note) => ({ id: `enq-${i}`, name, phone: `900000011${i}`, source, stage, interest, note, created_at: iso(addDays(today, -i), 10, 0) });
  return {
    day: today, members, attendance, workouts, staff, audit_logs: [],
    events: [
      event('evt-1', 'Yoga & Sound Bath Evening', 'Yoga & Mindfulness', 9, '05:30 PM - 07:30 PM', 'Ananya Sharma', 45, ['YGM-1004', 'YGM-1006', 'YGM-1010'], 'Slow restorative yoga with Tibetan singing bowls.'),
      event('evt-2', 'Pranayama Masterclass', 'Yoga', 16, '06:30 AM - 08:00 AM', 'Ananya Sharma', 50, ['YGM-1004'], 'Breath control techniques for stamina and calm.'),
      event('evt-3', 'Bench Press Championship', 'Gym & Strength', 24, '09:00 AM - 01:00 PM', 'Master Som', 30, ['YGM-1001', 'YGM-1009', 'YGM-1017'], 'Three attempts each, across weight divisions.')
    ],
    offers: [
      offer('off-1', 'Workout Buddy Week', 'BUDDY-PASS', 14, 'Bring one friend for 3 free guest sessions.', 'All Active Members'),
      offer('off-2', 'Early Renewal Bonus', 'YOGYM-RENEW-BONUS', 30, 'Renew a 6 or 12 month plan before it ends and get 15 extra days.', 'Expiring within 14 Days')
    ],
    enquiries: [
      enquiry(1, 'Gautham R', 'Walk-in', 'New', 'Gym Membership', 'Asked about a student discount'), enquiry(2, 'Shalini M', 'Instagram', 'New', 'Yoga Classes', 'Wants a morning batch'),
      enquiry(3, 'Farhan A', 'Referral', 'Contacted', 'Gym + Yoga Combo', 'Call back on Saturday'), enquiry(4, 'Deepa K', 'Google', 'Trial booked', 'Gym + Yoga Combo', 'Trial at 6 PM tomorrow'), enquiry(5, 'Rahul S', 'Walk-in', 'Trial booked', 'Strength Training PT', 'Interested in 3 months')
    ]
  };
};

export const createDemoClient = () => {
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
  if (db?.day !== todayStr()) db = buildSample();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* memory only */ } };
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const fail = (message) => ({ data: null, error: { code: 'P0001', message } });

  let email = DEMO_OWNER;
  const listeners = new Set();
  const session = () => (email ? { user: { id: email, email } } : null);
  const signIn = (next) => { email = next; listeners.forEach(f => f(next ? 'SIGNED_IN' : 'SIGNED_OUT', session())); };
  const me = () => db.members.find(m => m.email === email);

  const from = (table) => {
    const q = { filters: [], action: 'select', rows: null, sort: null };
    const run = () => {
      const match = (row) => q.filters.every(([k, v]) => row[k] === v);
      if (q.action === 'insert') {
        const rows = [q.rows].flat().map(row => ({ created_at: new Date().toISOString(), ...copy(row) }));
        if (rows.some(row => db[table].some(x => x.id === row.id))) return { data: null, error: { code: '23505', message: 'duplicate' } };
        db[table].push(...rows);
        keep();
        return { data: rows, error: null };
      }
      const hit = db[table].filter(match);
      if (q.action === 'update') hit.forEach(row => Object.assign(row, copy(q.rows)));
      if (q.action === 'delete') {
        db[table] = db[table].filter(row => !match(row));
        if (table === 'members') hit.forEach(({ id }) => {
          db.attendance = db.attendance.filter(a => a.member_id !== id);
          db.workouts = db.workouts.filter(w => w.member_id !== id);
          db.events.forEach(e => { e.attendees = e.attendees.filter(x => x !== id); e.registered_count = e.attendees.length; });
        });
      }
      if (q.action !== 'select') keep();
      const out = copy(hit);
      if (q.sort) out.sort((a, b) => (a[q.sort[0]] < b[q.sort[0]] ? -1 : 1) * (q.sort[1] ? 1 : -1));
      return { data: q.range ? out.slice(q.range[0], q.range[1] + 1) : out, error: null };
    };
    const api = {
      select: () => api,
      order: (key, { ascending = true } = {}) => { q.sort ??= [key, ascending]; return api; },
      range: (from, to) => { q.range = [from, to]; return api; },
      eq: (k, v) => { q.filters.push([k, v]); return api; },
      insert: (rows) => { q.action = 'insert'; q.rows = rows; return api; },
      update: (rows) => { q.action = 'update'; q.rows = rows; return api; },
      delete: () => { q.action = 'delete'; return api; },
      then: (ok, no) => Promise.resolve().then(run).then(ok, no)
    };
    return api;
  };

  const calls = {
    my_staff_profile: () => ({ data: copy(db.staff.filter(s => s.email === email)), error: null }),
    log_messages: ({ entries }) => {
      entries.forEach(e => db.members.find(m => m.id === e.member_id)?.communication_history.unshift(e.message));
      return { data: entries.length, error: null };
    },
    check_out: ({ visit_id }) => {
      const v = db.attendance.find(a => a.id === visit_id);
      if (!v || v.checked_out_at) return fail('This visit is already closed.');
      v.checked_out_at = new Date().toISOString();
      return { data: v.checked_out_at, error: null };
    },
    my_member_app: () => {
      const m = me(), today = todayStr();
      if (!m) return { data: null, error: null };
      const mine = (rows) => rows.filter(x => x.member_id === m.id).sort((a, b) => (a.date < b.date ? 1 : -1));
      return { error: null, data: copy({
        member: m, visits: mine(db.attendance), workouts: mine(db.workouts),
        events: db.events.filter(e => e.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1)).map(e => ({ ...e, taken: e.attendees.length, joined: e.attendees.includes(m.id) })),
        offers: db.offers.filter(o => o.valid_until >= today), messages: m.communication_history.slice(0, 5)
      }) };
    },
    save_my_workout: ({ workout_day, workout_exercises }) => {
      const m = me(), today = todayStr();
      if (db.workouts.some(w => w.member_id === m.id && w.date === today)) return fail("Today's workout is already saved.");
      db.workouts.push({ id: `wk-${Date.now()}`, member_id: m.id, date: today, day: workout_day, exercises: copy(workout_exercises), created_at: new Date().toISOString() });
      return { data: 'ok', error: null };
    },
    toggle_my_event: ({ event_id }) => {
      const m = me(), e = db.events.find(x => x.id === event_id), joining = !e.attendees.includes(m.id);
      if (joining && e.attendees.length >= e.capacity) return fail('This event is full.');
      e.attendees = joining ? [...e.attendees, m.id] : e.attendees.filter(x => x !== m.id);
      e.registered_count = e.attendees.length;
      return { data: joining, error: null };
    }
  };

  const channel = { on: () => channel, subscribe: () => channel };
  return {
    from,
    rpc: async (name, args = {}) => { const out = calls[name](args); keep(); return out; },
    channel: () => channel,
    removeChannel: () => {},
    auth: {
      getSession: async () => ({ data: { session: session() } }),
      onAuthStateChange: (f) => { listeners.add(f); return { data: { subscription: { unsubscribe: () => listeners.delete(f) } } }; },
      signInWithPassword: async ({ email: next }) => {
        if (![...db.staff, ...db.members].some(x => x.email === next)) return { error: { code: 'invalid_credentials', message: '' } };
        signIn(next);
        return { error: null };
      },
      signOut: async () => { signIn(null); return { error: null }; },
      signUp: async () => ({ error: null }),
      resetPasswordForEmail: async () => ({ error: null }),
      updateUser: async () => ({ error: null })
    },
    demo: { signIn, reset: () => { localStorage.removeItem(KEY); window.location.reload(); }, members: () => db.members.map(m => ({ name: m.name, email: m.email, program: m.program })) }
  };
};
