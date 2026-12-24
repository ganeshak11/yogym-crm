import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  SYSTEM_CONFIG,
  INITIAL_EVENTS,
  INITIAL_OFFERS,
  WHATSAPP_TEMPLATES,
  HISTORICAL_ANALYTICS,
  SEASONALITY_INSIGHTS
} from '../data/initialData';
import {
  supabase,
  isSupabaseConfigured,
  setRememberDevice,
  mapMemberToDb,
  mapMemberFromDb,
  mapAttendanceToDb,
  mapAttendanceFromDb,
  mapWorkoutFromDb,
  mapMemberApp,
  mapEventToDb,
  mapEventFromDb,
  mapOfferToDb,
  mapOfferFromDb,
  mapStaffToDb,
  mapStaffFromDb
} from '../lib/supabase';
import {
  todayStr,
  addDays,
  calculateDaysRemaining,
  computeLifecycleStatus,
  computeEndDate,
  freezeMember,
  resumeMember,
  renewMember,
  entryProblem,
  nextId,
  planDeviceUpload
} from '../lib/membership';

export { calculateDaysRemaining, computeLifecycleStatus, computeEndDate };

const AppContext = createContext();

const API_CONFIG_KEY = 'yogym_crm_apiconfig_prod_v4';

// Older versions kept records only in this browser. They are read here so the owner can upload them, never written.
const DEVICE_KEYS = {
  members: 'yogym_crm_members_prod_v4',
  attendance: 'yogym_crm_attendance_prod_v4',
  events: 'yogym_crm_events_prod_v4',
  offers: 'yogym_crm_offers_prod_v4'
};

const readDeviceData = () => Object.fromEntries(Object.entries(DEVICE_KEYS).map(([name, key]) => {
  try {
    const rows = JSON.parse(localStorage.getItem(key));
    return [name, Array.isArray(rows) ? rows : []];
  } catch {
    return [name, []];
  }
}));

// The old sign-in and its cached staff list are no longer used.
try {
  ['yogym_auth_session_v2', 'yogym_auth_session_v3', 'yogym_auth_session_v4', 'yogym_crm_staff_prod_v4', 'yogym_crm_role_prod_v4', 'yogym_crm_chat_log_prod_v4']
    .forEach(key => { localStorage.removeItem(key); sessionStorage.removeItem(key); });
} catch {
  // Storage is blocked; nothing to clean.
}

// Reset and invite emails return here with the type in the address. Read it before Supabase clears it.
const openedFromEmailLink = typeof window !== 'undefined' && /type=(recovery|invite)/.test(window.location.hash);

const explain = (error) => {
  if (error.code === 'P0001') return error.message;
  if (error.code === '42501') return 'Your account is not allowed to do this.';
  if (error.code === '23505') return 'That record already exists. Refresh and try again.';
  if (/fetch|network/i.test(error.message || '')) return 'Could not reach the database. Check the internet connection.';
  return error.message || 'The database refused the change.';
};

const fillTemplate = (text, m) => text
  .replace(/{{name}}|{name}/g, () => m.name)
  .replace(/{{program}}/g, () => m.program)
  .replace(/{{end_date}}/g, () => formatDateDMY(m.endDate));

// crypto.randomUUID only exists on https pages; this works everywhere.
const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');

const buildMessage = (member, type, message, ownerAlert) => ({
  id: `msg-${randomId()}`,
  timestamp: new Date().toISOString(),
  sender: SYSTEM_CONFIG.businessPhone,
  recipient: member.phone,
  recipientName: member.name,
  type,
  message,
  status: 'Delivered',
  ownerAlert
});

// Helper: Format date as Day / Month / Year (DD/MM/YYYY) - Day first!
export const formatDateDMY = (dateInput) => {
  if (!dateInput) return '-';
  const str = String(dateInput).split('T')[0];
  const parts = str.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return dateInput;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateInput;
  }
};

// Helper: Format date with Day Month Year in words (e.g. 25 Sep 2026) - Day first!
export const formatDateWord = (dateInput) => {
  if (!dateInput) return '-';
  const str = String(dateInput).split('T')[0];
  const parts = str.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = parts[2];
    const mIdx = parseInt(parts[1], 10) - 1;
    const year = parts[0];
    return `${day} ${months[mIdx] || parts[1]} ${year}`;
  }
  return formatDateDMY(dateInput);
};

// Replace a row, or add it: newest first, or last when atEnd.
const upsertRow = (rows, row, atEnd = false) => {
  if (rows.some(r => r.id === row.id)) return rows.map(r => (r.id === row.id ? row : r));
  return atEnd ? [...rows, row] : [row, ...rows];
};

export const AppProvider = ({ children }) => {
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [events, setEvents] = useState([]);
  const [offers, setOffers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [enquiryToJoin, setEnquiryToJoin] = useState(null);
  const [memberApp, setMemberApp] = useState(null); // set when a member, not staff, is signed in

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // WhatsApp API Settings
  const [apiConfig, setApiConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(API_CONFIG_KEY);
      return saved ? JSON.parse(saved) : {
        businessPhone: SYSTEM_CONFIG.businessPhone,
        ownerPhone: SYSTEM_CONFIG.ownerPhone,
        phoneNumberId: "109845620938471",
        wabaId: "982340912834019",
        webhookStatus: "Active & Listening (SSL Verified)",
        metaStatus: "Green Verified Business",
        autoExpiryScanEnabled: true,
        autoBirthdayGreetingEnabled: true
      };
    } catch {
      return {
        businessPhone: SYSTEM_CONFIG.businessPhone,
        ownerPhone: SYSTEM_CONFIG.ownerPhone,
        phoneNumberId: "109845620938471",
        wabaId: "982340912834019",
        webhookStatus: "Active & Listening (SSL Verified)",
        metaStatus: "Green Verified Business",
        autoExpiryScanEnabled: true,
        autoBirthdayGreetingEnabled: true
      };
    }
  });

  // Open windows hold an ID, so they always show the member's current record.
  const [detailId, setDetailId] = useState(null);
  const [chatId, setChatId] = useState(null);
  const [renewId, setRenewId] = useState(null);
  const [editId, setEditId] = useState(null);
  const findMember = (id) => members.find(m => m.id === id) || null;

  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, title = 'Notification', type = 'gold') => {
    const id = Date.now() + Math.random();
    setToast({ id, title, message, type });
    setTimeout(() => setToast(current => (current?.id === id ? null : current)), 4500);
  }, []);

  // ==========================================
  // SIGN-IN (Supabase Auth). The staff table decides who gets in and with which role.
  // ==========================================
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [userId, setUserId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [mustSetPassword, setMustSetPassword] = useState(openedFromEmailLink);
  const isAuthenticated = Boolean(currentUser);
  const currentRole = currentUser?.roleType || 'staff';

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setUserId(data.session.user.id);
      else {
        if (openedFromEmailLink) setAuthError('That email link has expired or was already used. Ask for a new one.');
        setMustSetPassword(false);
        setAuthReady(true);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setMustSetPassword(true);
      setUserId(session?.user?.id || null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !userId) return;
    let active = true;
    supabase.rpc('my_staff_profile').then(async ({ data, error }) => {
      if (!active) return;
      if (data?.[0]) {
        setAuthError('');
        setCurrentUser(mapStaffFromDb(data[0]));
      } else {
        const mine = error ? { error } : await supabase.rpc('my_member_app');
        if (!active) return;
        if (mine.data) {
          setAuthError('');
          setMemberApp(mapMemberApp(mine.data));
          setAuthReady(true);
          return;
        }
        // Finish signing out before showing the message, so the next sign-in is not undone.
        await supabase.auth.signOut({ scope: 'local' });
        setAuthError(mine.error ? explain(mine.error) : 'This email is not linked to a staff account or membership. Ask the gym desk.');
      }
      setAuthReady(true);
    });
    return () => {
      active = false;
      setCurrentUser(null);
      setMemberApp(null);
      setEnquiryToJoin(null);
      [setMembers, setAttendance, setEvents, setOffers, setStaff, setWorkouts, setEnquiries].forEach(clear => clear([]));
      [setDetailId, setChatId, setRenewId, setEditId].forEach(close => close(null));
      setActiveTab('dashboard');
    };
  }, [userId]);

  const login = async (email, password, rememberMe = true) => {
    setAuthError('');
    setRememberDevice(rememberMe);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (!error) return { success: true };
    const wrong = error.code === 'invalid_credentials';
    return { success: false, error: wrong ? 'That email and password do not match.' : error.code === 'email_not_confirmed' ? 'Open the link in your confirmation email first.' : explain(error) };
  };

  const logout = async () => {
    await supabase.auth.signOut({ scope: 'local' });
    showToast('Logged out of Som YOGYM CRM safely.', 'Session Ended', 'blue');
  };

  // ==========================================
  // CLOUD DATA
  // ==========================================
  const [cloudSyncStatus, setCloudSyncStatus] = useState(isSupabaseConfigured ? 'connecting' : 'offline');
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const signedInId = currentUser?.id;

  const loadCloudData = useCallback(async () => {
    setCloudSyncStatus('syncing');
    const results = await Promise.all([
      supabase.from('members').select('*').order('created_at', { ascending: false }),
      supabase.from('attendance').select('*').order('created_at', { ascending: false }),
      supabase.from('events').select('*').order('date', { ascending: true }),
      supabase.from('offers').select('*').order('valid_until', { ascending: true }),
      supabase.from('staff').select('*').order('created_at', { ascending: true }),
      supabase.from('workouts').select('*').order('date', { ascending: false }),
      supabase.from('enquiries').select('*').order('created_at', { ascending: false })
    ]);
    const failed = results.find(r => r.error);
    if (failed) {
      setCloudSyncStatus('error');
      showToast(explain(failed.error), 'Could Not Load Records', 'warning');
      return null;
    }
    return results.map(r => r.data);
  }, [showToast]);

  useEffect(() => {
    if (!signedInId) return;
    let active = true;
    const refresh = async () => {
      const data = await loadCloudData();
      if (!active || !data) return;
      setMembers(data[0].map(mapMemberFromDb));
      setAttendance(data[1].map(mapAttendanceFromDb));
      setEvents(data[2].map(mapEventFromDb));
      setOffers(data[3].map(mapOfferFromDb));
      setStaff(data[4].map(mapStaffFromDb));
      setWorkouts(data[5].map(mapWorkoutFromDb));
      setEnquiries(data[6]);
      setCloudSyncStatus('connected');
    };
    refresh();

    const listen = (channel, table, map, setRows) => channel.on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
      if (!active) return;
      if (payload.eventType === 'DELETE') setRows(prev => prev.filter(r => r.id !== payload.old.id));
      else setRows(prev => upsertRow(prev, map(payload.new)));
    });
    let channel = supabase.channel('yogym-realtime-sync');
    channel = listen(channel, 'members', mapMemberFromDb, setMembers);
    channel = listen(channel, 'attendance', mapAttendanceFromDb, setAttendance);
    channel = listen(channel, 'events', mapEventFromDb, setEvents);
    channel = listen(channel, 'offers', mapOfferFromDb, setOffers);
    channel = listen(channel, 'staff', mapStaffFromDb, setStaff);
    channel = listen(channel, 'workouts', mapWorkoutFromDb, setWorkouts);
    channel = listen(channel, 'enquiries', row => row, setEnquiries);
    channel.subscribe();
    return () => { active = false; supabase.removeChannel(channel); };
  }, [signedInId, loadCloudData]);

  // Every change goes to the database first. The screen changes only once it is saved.
  const save = async (query) => {
    let result;
    try { result = await query; } catch (error) { result = { error }; }
    const { data, error } = result;
    if (!error && !(Array.isArray(data) && data.length === 0)) return true;
    showToast(error ? explain(error) : 'Your account cannot change this record, or it was removed.', 'Not Saved', 'warning');
    return false;
  };

  // entries: [{ member, message }]
  const logMessages = async (entries) => {
    if (!entries.length) return true;
    if (!await save(supabase.rpc('log_messages', { entries: entries.map(e => ({ member_id: e.member.id, message: e.message })) }))) return false;
    const byId = new Map(entries.map(e => [e.member.id, e.message]));
    setMembers(prev => prev.map(m => {
      const msg = byId.get(m.id);
      return msg && !m.communicationHistory.some(x => x.id === msg.id) ? { ...m, communicationHistory: [msg, ...m.communicationHistory] } : m;
    }));
    return true;
  };

  const saveMember = async (next) => {
    // Messages are added separately so two devices cannot overwrite each other's history.
    const { communication_history: _history, ...row } = mapMemberToDb(next);
    if (!await save(supabase.from('members').update(row).eq('id', next.id).select('id'))) return false;
    setMembers(prev => prev.map(m => (m.id === next.id ? { ...next, communicationHistory: m.communicationHistory } : m)));
    return true;
  };

  // Records that older versions left only in this browser
  const [deviceData, setDeviceData] = useState(readDeviceData);
  const devicePlan = useMemo(() => {
    if (cloudSyncStatus !== 'connected') return null;
    const sample = new Set([...INITIAL_EVENTS, ...INITIAL_OFFERS].map(x => x.id));
    const missing = (local, cloud) => local.filter(x => !sample.has(x.id) && !cloud.some(c => c.id === x.id));
    const plan = planDeviceUpload(deviceData, { members, attendance });
    return { ...plan, events: missing(deviceData.events, events), offers: missing(deviceData.offers, offers) };
  }, [deviceData, cloudSyncStatus, members, attendance, events, offers]);

  const uploadDeviceData = async () => {
    if (!devicePlan || isSyncing) return;
    setIsSyncing(true);
    try {
      const jobs = [
        ['members', devicePlan.members.map(mapMemberToDb)],
        ['attendance', devicePlan.attendance.map(mapAttendanceToDb)],
        ['events', devicePlan.events.map(e => mapEventToDb({ ...e, attendees: (e.attendees || []).map(id => devicePlan.idMap.get(id) || id) }))],
        ['offers', devicePlan.offers.map(mapOfferToDb)]
      ];
      for (const [table, rows] of jobs) {
        if (rows.length && !await save(supabase.from(table).insert(rows).select('id'))) return;
      }
      const data = await loadCloudData();
      if (!data) return;
      setMembers(data[0].map(mapMemberFromDb));
      setAttendance(data[1].map(mapAttendanceFromDb));
      setEvents(data[2].map(mapEventFromDb));
      setOffers(data[3].map(mapOfferFromDb));
      setCloudSyncStatus('connected');
      showToast(`${devicePlan.members.length} members and ${devicePlan.attendance.length} visits uploaded.`, 'Upload Complete', 'gold');
    } finally {
      setIsSyncing(false);
    }
  };

  const clearDeviceData = () => {
    Object.values(DEVICE_KEYS).forEach(key => localStorage.removeItem(key));
    setDeviceData(readDeviceData());
  };

  // ==========================================
  // MEMBERS
  // ==========================================
  const addMember = async (memberData) => {
    const startDate = memberData.startDate || todayStr();
    const duration = memberData.planDuration || '3 Months';
    const endDate = memberData.endDate || computeEndDate(startDate, duration);
    const newMember = {
      id: nextId(members, 'YGM-', 1001),
      name: memberData.name.trim(),
      phone: memberData.phone.trim(),
      email: memberData.email || '',
      emergencyContact: memberData.emergencyContact || '',
      gender: memberData.gender || 'Not Specified',
      dateOfBirth: memberData.dateOfBirth || '',
      joinedDate: startDate,
      program: memberData.program || 'Gym',
      planDuration: duration,
      startDate,
      endDate,
      fitnessGoal: memberData.fitnessGoal || 'General Fitness & Health',
      healthConditions: memberData.healthConditions || 'None reported',
      trainerAssigned: memberData.trainerAssigned || 'Master Som',
      batchTime: memberData.batchTime || 'Morning (06:00 AM - 07:30 AM)',
      notes: memberData.notes || 'Newly enrolled member',
      isFrozen: false,
      frozenOn: '',
      communicationHistory: []
    };
    newMember.communicationHistory = [buildMessage(newMember, 'Welcome & Subscription Started',
      `Namaste ${newMember.name}! Welcome to Som YOGYM - The Bench Of Fitness! Your ${duration} ${newMember.program} subscription is active from ${formatDateDMY(startDate)} to ${formatDateDMY(endDate)}. Desk: +91 ${SYSTEM_CONFIG.businessPhone}`,
      `New Member Registered: ${newMember.name} (${newMember.program} - ${duration})`)];

    if (!await save(supabase.from('members').insert(mapMemberToDb(newMember)))) return null;
    setMembers(prev => upsertRow(prev, newMember));
    showToast(`${newMember.name} enrolled as ${newMember.id}.`, 'Member Enrolled', 'blue');
    return newMember;
  };

  const updateMember = async (id, fields) => {
    const member = findMember(id);
    if (!member) return false;
    if (fields.startDate && fields.endDate && fields.endDate < fields.startDate) {
      showToast('The end date must be after the start date.', 'Not Saved', 'warning');
      return false;
    }
    if (!await saveMember({ ...member, ...fields })) return false;
    showToast('Member profile updated successfully', 'Updated', 'blue');
    return true;
  };

  const deleteMember = async (id) => {
    if (currentRole !== 'owner') {
      showToast('Only the owner can permanently delete member records.', 'Permission Denied', 'warning');
      return false;
    }
    const target = findMember(id);
    if (!await save(supabase.from('members').delete().eq('id', id).select('id'))) return false;
    setMembers(prev => prev.filter(m => m.id !== id));
    setAttendance(prev => prev.filter(a => a.memberId !== id));
    setWorkouts(prev => prev.filter(w => w.memberId !== id));
    setEvents(prev => prev.map(e => {
      const attendees = (e.attendees || []).filter(x => x !== id);
      return { ...e, attendees, registeredCount: attendees.length };
    }));
    showToast(`Member ${target?.name || id} removed from records`, 'Deleted', 'warning');
    return true;
  };

  const renewSubscription = async (memberId, duration, customStartDate = null) => {
    const member = findMember(memberId);
    if (!member) return false;
    const next = renewMember(member, duration, customStartDate);
    if (!await saveMember(next)) return false;
    await logMessages([{ member, message: buildMessage(member, 'Subscription Renewal Confirmation',
      `Thank you ${member.name}! Your Som YOGYM ${member.program} subscription has been renewed for ${duration}. New End Date: ${formatDateDMY(next.endDate)}. Stay disciplined! Desk: +91 ${SYSTEM_CONFIG.businessPhone}`,
      `Renewal Confirmed: ${member.name} renewed for ${duration} (${member.program}) until ${formatDateDMY(next.endDate)}`) }]);
    showToast(`${member.name} renewed until ${formatDateDMY(next.endDate)}.`, 'Subscription Renewed', 'gold');
    return true;
  };

  const toggleFreezeSubscription = async (memberId) => {
    const member = findMember(memberId);
    if (!member) return false;
    const freezing = !member.isFrozen;
    if (freezing && calculateDaysRemaining(member.endDate) < 0) {
      showToast('This plan has ended. Renew it instead of freezing it.', 'Cannot Freeze', 'warning');
      return false;
    }
    const next = freezing ? freezeMember(member) : resumeMember(member);
    if (!await saveMember(next)) return false;
    await logMessages([{ member, message: buildMessage(member, freezing ? 'Subscription Paused' : 'Subscription Resumed',
      freezing
        ? `Hello ${member.name}, your Som YOGYM pass is paused as requested. Your remaining days are protected.`
        : `Welcome back ${member.name}! Your Som YOGYM pass has resumed and is valid until ${formatDateDMY(next.endDate)}.`,
      `Membership ${freezing ? 'Paused' : 'Resumed'}: ${member.name}`) }]);
    if (freezing) showToast(`${member.name}'s plan is frozen. The end date moves when it resumes.`, 'Plan Frozen', 'info');
    else if (!member.frozenOn) showToast('Resumed, but the freeze date was never recorded. Check the end date and edit it if needed.', 'Check End Date', 'warning');
    else showToast(`${member.name} can train until ${formatDateDMY(next.endDate)}.`, 'Plan Resumed', 'info');
    return true;
  };

  // ==========================================
  // MESSAGES
  // ==========================================
  const sendDirectWhatsAppMessage = async (memberId, messageText, messageType = 'Custom WhatsApp Message') => {
    const member = findMember(memberId);
    if (!member) return false;
    if (!await logMessages([{ member, message: buildMessage(member, messageType, messageText, `Message sent to ${member.name}: "${messageText.substring(0, 40)}..."`) }])) return false;
    showToast(`Message for ${member.name} saved to their history.`, 'Message Logged', 'gold');
    return true;
  };

  const runDailyExpiryScan = async () => {
    const today = todayStr();
    const alerts = {
      7: ['Expiry Reminder (7 Days)', m => `Namaste ${m.name}! Your Som YOGYM ${m.program} pass will expire in 7 days on ${formatDateDMY(m.endDate)}. Renew early to secure your trainer slot. Front Desk: +91 ${SYSTEM_CONFIG.businessPhone}`],
      3: ['Expiry Reminder (3 Days)', m => `Important: Only 3 days left on your Som YOGYM plan (${formatDateDMY(m.endDate)}). Don't break your training habit! Reply to renew with Master Som.`],
      0: ['Expiry Day Final Alert', m => `Dear ${m.name}, today (${formatDateDMY(m.endDate)}) is the final day of your active Som YOGYM pass. Stop by the desk or reply to continue seamlessly!`]
    };
    const birthday = ['Birthday Greetings', m => `Happy Birthday ${m.name}! Wishing you radiant health, strength, and inner calm from the entire family at Som YOGYM - The Bench Of Fitness!`];
    const entries = [];
    let birthdays = 0;
    members.forEach(m => {
      const isBirthday = Boolean(m.dateOfBirth) && m.dateOfBirth.slice(5) === today.slice(5);
      const due = [isBirthday && birthday, !m.isFrozen && alerts[calculateDaysRemaining(m.endDate, today)]].filter(Boolean)
        // Running the scan twice in a day must not repeat a message.
        .filter(([type]) => !m.communicationHistory.some(x => x.type === type && todayStr(new Date(x.timestamp)) === today));
      due.forEach(([type, text]) => {
        if (type === birthday[0]) birthdays++;
        entries.push({ member: m, message: buildMessage(m, type, text(m), `Automated Scan: ${m.name} -> ${type}`) });
      });
    });
    // One message per member per save, so nobody with two loses one.
    const rounds = [entries.filter((e, i) => entries.findIndex(x => x.member.id === e.member.id) === i)];
    rounds.push(entries.filter(e => !rounds[0].includes(e)));
    for (const round of rounds) if (!await logMessages(round)) return;
    showToast(entries.length ? `${entries.length - birthdays} expiry notices and ${birthdays} birthday wishes logged.` : 'Nothing new to log today.', 'Expiry Scan Complete', 'blue');
  };

  const dispatchBroadcast = async (targetAudience, messageText, title = 'Announcement') => {
    if (!messageText?.trim()) {
      showToast('This has no message text to send yet.', 'Nothing Sent', 'warning');
      return 0;
    }
    const inAudience = {
      active: m => computeLifecycleStatus(m) === 'Active',
      expiring_soon: m => ['Expiring Soon', 'Expiring Today'].includes(computeLifecycleStatus(m)),
      expired: m => ['Expired', 'Grace Period'].includes(computeLifecycleStatus(m)),
      gym: m => m.program === 'Gym',
      yoga: m => m.program === 'Yoga',
      hybrid: m => m.program === 'Hybrid'
    }[targetAudience] || (() => true);
    const recipients = members.filter(inAudience);
    if (!recipients.length) {
      showToast('No members match this audience.', 'Nothing Sent', 'warning');
      return 0;
    }
    const ok = await logMessages(recipients.map(m => ({ member: m, message: buildMessage(m, `Mass Broadcast: ${title}`, fillTemplate(messageText, m), `Broadcast sent to ${recipients.length} members`) })));
    if (!ok) return 0;
    showToast(`Broadcast logged for ${recipients.length} members.`, 'Broadcast Logged', 'gold');
    return recipients.length;
  };

  // ==========================================
  // EVENTS & OFFERS
  // ==========================================
  const addEvent = async (eventData) => {
    const newEvent = { id: `evt-${Date.now()}`, status: 'Open', registeredCount: 0, attendees: [], ...eventData };
    if (!await save(supabase.from('events').insert(mapEventToDb(newEvent)))) return false;
    setEvents(prev => upsertRow(prev, newEvent));
    showToast(`Event "${eventData.title}" created successfully!`, 'Event Scheduled', 'gold');
    return true;
  };

  const addOffer = async (offerData) => {
    const newOffer = { id: `off-${Date.now()}`, ...offerData };
    if (!await save(supabase.from('offers').insert(mapOfferToDb(newOffer)))) return false;
    setOffers(prev => upsertRow(prev, newOffer));
    showToast(`Offer "${offerData.title}" created!`, 'Offer Published', 'gold');
    return true;
  };

  const saveAttendees = async (evt, attendees) => {
    const change = { attendees, registeredCount: attendees.length };
    if (!await save(supabase.from('events').update({ attendees, registered_count: attendees.length }).eq('id', evt.id).select('id'))) return false;
    setEvents(prev => prev.map(e => (e.id === evt.id ? { ...e, ...change } : e)));
    return true;
  };

  const registerMemberForEvent = async (eventId, memberId) => {
    const member = findMember(memberId);
    const evt = events.find(e => e.id === eventId);
    if (!member || !evt) return false;
    const attendees = evt.attendees || [];
    if (attendees.includes(memberId)) {
      showToast(`${member.name} is already registered for this event`, 'Already Registered', 'info');
      return false;
    }
    if (attendees.length >= evt.capacity) {
      showToast(`Event "${evt.title}" has reached maximum capacity (${evt.capacity})`, 'Event Full', 'warning');
      return false;
    }
    if (!await saveAttendees(evt, [...attendees, memberId])) return false;
    await logMessages([{ member, message: buildMessage(member, `Event RSVP: ${evt.title}`,
      `Namaste ${member.name}! Your spot has been confirmed for "${evt.title}" on ${formatDateDMY(evt.date)} at ${evt.time} (${evt.venue}). We look forward to seeing you! - Som YOGYM`,
      `Event RSVP: ${member.name} -> ${evt.title}`) }]);
    showToast(`${member.name} is registered.`, 'Event RSVP Confirmed', 'gold');
    return true;
  };

  const unregisterMemberFromEvent = async (eventId, memberId) => {
    const evt = events.find(e => e.id === eventId);
    if (!evt || !await saveAttendees(evt, (evt.attendees || []).filter(id => id !== memberId))) return false;
    showToast('Registration cancelled for member', 'RSVP Removed', 'warning');
    return true;
  };

  // ==========================================
  // STAFF
  // ==========================================
  const addStaff = async (staffData) => {
    const isOwner = staffData.roleType === 'owner';
    const newStaff = {
      id: nextId(staff, 'STF-', 1, 2),
      status: 'Active',
      joinedDate: staffData.joinedDate || todayStr(),
      roleType: staffData.roleType || 'staff',
      canViewAnalytics: isOwner,
      canSendBroadcasts: isOwner,
      canConfigureApi: isOwner,
      name: staffData.name.trim(),
      role: staffData.role || 'Fitness Coach',
      phone: staffData.phone.trim(),
      email: staffData.email.trim().toLowerCase(),
      emergencyContact: staffData.emergencyContact || '',
      specialization: staffData.specialization || 'Fitness & Training',
      batchAssigned: staffData.batchAssigned || 'General Shifts'
    };
    if (!await save(supabase.from('staff').insert(mapStaffToDb(newStaff)))) return null;
    setStaff(prev => upsertRow(prev, newStaff, true));
    showToast(`${newStaff.name} added. They can now choose "First time here?" on the sign-in page.`, 'Staff Added', 'blue');
    return newStaff;
  };

  const removeStaff = async (staffId) => {
    const target = staff.find(s => s.id === staffId);
    if (staffId === currentUser?.id) {
      showToast('You cannot remove yourself.', 'Action Restricted', 'warning');
      return false;
    }
    if (!await save(supabase.from('staff').delete().eq('id', staffId).select('id'))) return false;
    setStaff(prev => prev.filter(s => s.id !== staffId));
    showToast(`${target?.name || staffId} removed. Their access has ended.`, 'Staff Removed', 'warning');
    return true;
  };

  // ==========================================
  // ATTENDANCE
  // ==========================================
  const checkInMember = async (memberId, customBatch = null, sendWhatsApp = true) => {
    const member = findMember(memberId);
    if (!member) return false;
    const today = todayStr();
    const already = attendance.find(a => a.memberId === memberId && a.date === today);
    if (already) {
      showToast(`${member.name} is already checked in today at ${already.checkInTime}`, 'Already Checked In', 'info');
      return false;
    }
    const problem = entryProblem(member, today);
    if (problem) {
      showToast(`${member.name}: ${problem}`, 'Entry Refused', 'warning');
      return false;
    }
    const yesterday = attendance.find(a => a.memberId === memberId && a.date === addDays(today, -1));
    const record = {
      id: `att-${randomId()}`,
      memberId: member.id,
      memberName: member.name,
      phone: member.phone,
      program: member.program,
      batchTime: customBatch || member.batchTime,
      trainer: member.trainerAssigned,
      date: today,
      checkInTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
      streak: yesterday ? (yesterday.streak || 1) + 1 : 1,
      checkedInAt: new Date().toISOString(),
      checkedOutAt: ''
    };
    if (!await save(supabase.from('attendance').insert(mapAttendanceToDb(record)))) return false;
    setAttendance(prev => upsertRow(prev, record));
    if (sendWhatsApp) {
      await logMessages([{ member, message: buildMessage(member, 'Workout Check-In & Streak',
        `🔥 Great workout today at Som YOGYM, ${member.name}! Your attendance streak is now ${record.streak} session${record.streak > 1 ? 's' : ''}. Keep up the iron discipline! - Master Som`,
        `Check-in: ${member.name} (${member.program}) - Streak ${record.streak}`) }]);
    }
    showToast(`Checked in ${member.name}! Streak: ${record.streak} 🔥`, 'Check-In Successful', 'blue');
    return true;
  };

  const checkOutMember = async (visit) => {
    if (!await save(supabase.rpc('check_out', { visit_id: visit.id }))) return false;
    setAttendance(prev => prev.map(a => (a.id === visit.id ? { ...a, checkedOutAt: a.checkedOutAt || new Date().toISOString() } : a)));
    showToast(`${visit.memberName} checked out.`, 'Checked Out', 'blue');
    return true;
  };

  // ==========================================
  // ENQUIRIES
  // ==========================================
  const addEnquiry = async (form) => {
    const row = { id: `enq-${randomId()}`, stage: 'New', name: form.name.trim(), phone: form.phone.trim(), interest: form.interest, source: form.source, note: form.note.trim() };
    if (!await save(supabase.from('enquiries').insert(row))) return false;
    setEnquiries(prev => upsertRow(prev, row));
    showToast(`${row.name} added to enquiries.`, 'Enquiry Added', 'blue');
    return true;
  };

  const setEnquiryStage = async (id, stage) => {
    if (!await save(supabase.from('enquiries').update({ stage }).eq('id', id).select('id'))) return false;
    setEnquiries(prev => prev.map(e => (e.id === id ? { ...e, stage } : e)));
    return true;
  };

  // ==========================================
  // MEMBER APP
  // ==========================================
  const refreshMemberApp = async () => {
    const { data } = await supabase.rpc('my_member_app');
    if (data) setMemberApp(mapMemberApp(data));
  };

  const saveMyWorkout = async (day, exercises) => {
    if (!await save(supabase.rpc('save_my_workout', { workout_day: day, workout_exercises: exercises }))) return false;
    await refreshMemberApp();
    showToast('Workout saved.', 'Well Done', 'blue');
    return true;
  };

  const toggleMyEvent = async (eventId) => {
    if (!await save(supabase.rpc('toggle_my_event', { event_id: eventId }))) return false;
    await refreshMemberApp();
    return true;
  };

  const removeCheckIn = async (attendanceId) => {
    if (attendance.find(a => a.id === attendanceId)?.date !== todayStr()) {
      showToast("Only today's check-ins can be undone.", 'Not Removed', 'warning');
      return false;
    }
    if (!await save(supabase.from('attendance').delete().eq('id', attendanceId).select('id'))) return false;
    setAttendance(prev => prev.filter(a => a.id !== attendanceId));
    showToast('Attendance check-in record removed', 'Check-in Removed', 'warning');
    return true;
  };

  return (
    <AppContext.Provider value={{
      systemConfig: SYSTEM_CONFIG,
      members,
      events,
      offers,
      templates: WHATSAPP_TEMPLATES,
      staff,
      addStaff,
      removeStaff,
      historicalAnalytics: HISTORICAL_ANALYTICS,
      seasonalityInsights: SEASONALITY_INSIGHTS,
      attendance,
      checkInMember,
      removeCheckIn,
      checkOutMember,
      workouts,
      enquiries,
      addEnquiry,
      setEnquiryStage,
      enquiryToJoin,
      setEnquiryToJoin,
      memberApp,
      saveMyWorkout,
      toggleMyEvent,
      registerMemberForEvent,
      unregisterMemberFromEvent,
      currentRole,
      activeTab,
      setActiveTab,
      apiConfig,
      setApiConfig,
      toast,
      showToast,
      // Authentication & Staff Session
      authReady,
      authError,
      mustSetPassword,
      setMustSetPassword,
      isAuthenticated,
      currentUser,
      login,
      logout,
      // Cloud Supabase State
      isSupabaseConfigured,
      cloudSyncStatus,
      isSyncing,
      deviceData,
      devicePlan,
      uploadDeviceData,
      clearDeviceData,
      isCloudModalOpen,
      setIsCloudModalOpen,
      // Modals / Drawers
      selectedMemberForDetail: findMember(detailId),
      setSelectedMemberForDetail: (m) => setDetailId(m?.id || null),
      selectedMemberForChat: findMember(chatId),
      setSelectedMemberForChat: (m) => setChatId(m?.id || null),
      selectedMemberForRenew: findMember(renewId),
      setSelectedMemberForRenew: (m) => setRenewId(m?.id || null),
      selectedMemberForEdit: findMember(editId),
      setSelectedMemberForEdit: (m) => setEditId(m?.id || null),
      // Operations
      addMember,
      updateMember,
      deleteMember,
      renewSubscription,
      toggleFreezeSubscription,
      sendDirectWhatsAppMessage,
      runDailyExpiryScan,
      dispatchBroadcast,
      addEvent,
      addOffer,
      formatDateDMY,
      formatDateWord
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
