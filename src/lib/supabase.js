import { createClient } from '@supabase/supabase-js';
import { createDemoClient } from './demoClient';

export const isDemo = import.meta.env.VITE_DEMO_MODE === 'true';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = isDemo || Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://your-project-id.supabase.co' &&
  supabaseAnonKey !== 'your-anon-public-key'
);

// "Remember this device" keeps the session after the browser closes; otherwise it ends with the tab.
const REMEMBER_KEY = 'yogym_remember_device';
export const setRememberDevice = (remember) => localStorage.setItem(REMEMBER_KEY, remember ? 'yes' : 'no');

const sessionStore = {
  getItem: (key) => sessionStorage.getItem(key) ?? localStorage.getItem(key),
  setItem: (key, value) => {
    const remember = localStorage.getItem(REMEMBER_KEY) !== 'no';
    (remember ? localStorage : sessionStorage).setItem(key, value);
    (remember ? sessionStorage : localStorage).removeItem(key);
  },
  removeItem: (key) => { sessionStorage.removeItem(key); localStorage.removeItem(key); }
};

export const supabase = import.meta.env.VITE_DEMO_MODE === 'true' ? createDemoClient() : isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, { auth: { storage: sessionStore } })
  : null;

// ==========================================
// Database <-> JavaScript Model Mappers
// ==========================================

export const mapMemberToDb = (m) => ({
  id: m.id,
  name: m.name,
  phone: m.phone,
  email: m.email || '',
  emergency_contact: m.emergencyContact || '',
  gender: m.gender || 'Not Specified',
  date_of_birth: m.dateOfBirth ? m.dateOfBirth : null,
  joined_date: m.joinedDate ? m.joinedDate : null,
  program: m.program,
  plan_duration: m.planDuration || '3 Months',
  start_date: m.startDate ? m.startDate : null,
  end_date: m.endDate ? m.endDate : null,
  fitness_goal: m.fitnessGoal || '',
  health_conditions: m.healthConditions || 'None reported',
  trainer_assigned: m.trainerAssigned || 'Master Som',
  batch_time: m.batchTime || '',
  notes: m.notes || '',
  is_frozen: Boolean(m.isFrozen),
  frozen_on: m.frozenOn || null,
  communication_history: m.communicationHistory || []
});

export const mapMemberFromDb = (row) => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  email: row.email || '',
  emergencyContact: row.emergency_contact || '',
  gender: row.gender || 'Not Specified',
  dateOfBirth: row.date_of_birth || '',
  joinedDate: row.joined_date || '',
  program: row.program || 'Gym',
  planDuration: row.plan_duration || '3 Months',
  startDate: row.start_date || '',
  endDate: row.end_date || '',
  fitnessGoal: row.fitness_goal || '',
  healthConditions: row.health_conditions || '',
  trainerAssigned: row.trainer_assigned || 'Master Som',
  batchTime: row.batch_time || '',
  notes: row.notes || '',
  isFrozen: Boolean(row.is_frozen),
  frozenOn: row.frozen_on || '',
  // An incomplete message must not stop a screen from loading.
  communicationHistory: (Array.isArray(row.communication_history) ? row.communication_history : [])
    .filter(Boolean)
    .map((msg, i) => ({ ...msg, id: msg.id || `msg-${row.id}-${i}`, message: msg.message || '', type: msg.type || 'Message', timestamp: msg.timestamp || row.created_at }))
});

export const mapAttendanceToDb = (a) => ({
  id: a.id,
  member_id: a.memberId,
  member_name: a.memberName,
  phone: a.phone,
  program: a.program,
  batch_time: a.batchTime || '',
  trainer: a.trainer || '',
  date: a.date,
  check_in_time: a.checkInTime,
  streak: a.streak || 1
});

export const mapAttendanceFromDb = (row) => ({
  id: row.id,
  memberId: row.member_id,
  memberName: row.member_name,
  phone: row.phone,
  program: row.program,
  batchTime: row.batch_time || '',
  trainer: row.trainer || '',
  date: row.date,
  checkInTime: row.check_in_time,
  streak: row.streak || 1,
  checkedInAt: row.created_at || '',
  checkedOutAt: row.checked_out_at || ''
});

export const mapWorkoutFromDb = (row) => ({
  id: row.id,
  memberId: row.member_id,
  date: row.date,
  day: row.day,
  exercises: (Array.isArray(row.exercises) ? row.exercises : []).filter(e => e?.name && Array.isArray(e.sets) && e.sets.length)
});

// What the member app receives: the member's own data only.
export const mapMemberApp = (data) => ({
  member: mapMemberFromDb(data.member),
  visits: data.visits.map(mapAttendanceFromDb),
  workouts: data.workouts.map(mapWorkoutFromDb),
  events: data.events,
  offers: data.offers.map(mapOfferFromDb),
  messages: data.messages
});

export const mapEventToDb = (e) => ({
  id: e.id,
  title: e.title,
  category: e.category || 'Gym & Strength',
  date: e.date,
  time: e.time,
  venue: e.venue || '',
  instructor: e.instructor || 'Master Som',
  capacity: Number(e.capacity) || 40,
  registered_count: Number(e.registeredCount) || 0,
  attendees: Array.isArray(e.attendees) ? e.attendees : [],
  status: e.status || 'Open',
  description: e.description || '',
  broadcast_template: e.broadcastTemplate || ''
});

export const mapEventFromDb = (row) => ({
  id: row.id,
  title: row.title,
  category: row.category || 'Gym & Strength',
  date: row.date,
  time: row.time,
  venue: row.venue || '',
  instructor: row.instructor || 'Master Som',
  capacity: row.capacity || 40,
  registeredCount: row.registered_count || 0,
  attendees: Array.isArray(row.attendees) ? row.attendees : [],
  status: row.status || 'Open',
  description: row.description || '',
  broadcastTemplate: row.broadcast_template || ''
});

export const mapOfferToDb = (o) => ({
  id: o.id,
  title: o.title,
  code: o.code,
  program: o.program || 'All Programs',
  valid_until: o.validUntil ? o.validUntil : null,
  description: o.description || '',
  target_audience: o.targetAudience || 'All Active Members',
  broadcast_message: o.broadcastMessage || ''
});

export const mapOfferFromDb = (row) => ({
  id: row.id,
  title: row.title,
  code: row.code,
  program: row.program || 'All Programs',
  validUntil: row.valid_until || '',
  description: row.description || '',
  targetAudience: row.target_audience || '',
  broadcastMessage: row.broadcast_message || ''
});

export const mapStaffToDb = (s) => ({
  id: s.id,
  name: s.name,
  role: s.role,
  role_type: s.roleType || 'staff',
  phone: s.phone,
  email: (s.email || '').trim().toLowerCase(),
  emergency_contact: s.emergencyContact || '',
  batch_assigned: s.batchAssigned || '',
  specialization: s.specialization || '',
  joined_date: s.joinedDate ? s.joinedDate : null,
  status: s.status || 'Active',
  can_view_analytics: Boolean(s.canViewAnalytics),
  can_send_broadcasts: Boolean(s.canSendBroadcasts),
  can_configure_api: Boolean(s.canConfigureApi)
});

export const mapStaffFromDb = (row) => ({
  id: row.id,
  name: row.name,
  role: row.role,
  roleType: row.role_type || 'staff',
  phone: row.phone,
  email: row.email || '',
  emergencyContact: row.emergency_contact || '',
  batchAssigned: row.batch_assigned || '',
  specialization: row.specialization || '',
  joinedDate: row.joined_date || '',
  status: row.status || 'Active',
  canViewAnalytics: Boolean(row.can_view_analytics),
  canSendBroadcasts: Boolean(row.can_send_broadcasts),
  canConfigureApi: Boolean(row.can_configure_api)
});
