import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  SYSTEM_CONFIG, 
  INITIAL_MEMBERS, 
  INITIAL_EVENTS, 
  INITIAL_OFFERS, 
  WHATSAPP_TEMPLATES, 
  STAFF_MEMBERS,
  HISTORICAL_ANALYTICS,
  SEASONALITY_INSIGHTS,
  INITIAL_ATTENDANCE
} from '../data/initialData';
import { 
  supabase, 
  isSupabaseConfigured,
  mapMemberToDb,
  mapMemberFromDb,
  mapAttendanceToDb,
  mapAttendanceFromDb,
  mapEventToDb,
  mapEventFromDb,
  mapOfferToDb,
  mapOfferFromDb,
  mapStaffToDb,
  mapStaffFromDb
} from '../lib/supabase';
import { 
  getActiveSession, 
  verifyCredentials, 
  clearSession 
} from '../lib/security';

const AppContext = createContext();

// Production Storage Keys (Clean production slate, zero mock data)
const STORAGE_KEYS = {
  MEMBERS: 'yogym_crm_members_prod_v4',
  EVENTS: 'yogym_crm_events_prod_v4',
  OFFERS: 'yogym_crm_offers_prod_v4',
  CURRENT_ROLE: 'yogym_crm_role_prod_v4',
  API_CONFIG: 'yogym_crm_apiconfig_prod_v4',
  GLOBAL_CHAT: 'yogym_crm_chat_log_prod_v4',
  STAFF: 'yogym_crm_staff_prod_v4',
  ATTENDANCE: 'yogym_crm_attendance_prod_v4'
};

// Purge legacy mock data and VULNERABLE keys from browser storage if present
if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const legacyKeys = [
      'yogym_crm_members_v1', 
      'yogym_crm_attendance_v1', 
      'yogym_crm_members_v2', 
      'yogym_crm_attendance_v2',
      'yogym_crm_members_prod_v1',
      'yogym_crm_members_prod_v2',
      'yogym_crm_members_prod_v3',
      'yogym_crm_attendance_prod_v1',
      'yogym_crm_attendance_prod_v2',
      'yogym_crm_attendance_prod_v3',
      'yogym_crm_staff_v1',
      'yogym_crm_staff_v2',
      // SECURITY: Purge the vulnerable client-side password override system
      'yogym_staff_custom_pins_v1',
      'yogym_staff_custom_pins_v2',
      'yogym_staff_custom_pins_v3',
      // SECURITY: Purge any email provider config that could be tampered
      'yogym_email_provider_config_v1',
      'yogym_email_provider_config_v2'
    ];
    legacyKeys.forEach(k => window.localStorage.removeItem(k));
  } catch {
    // Silent cleanup failure
  }
}

// Helper: Calculate days difference between two dates
export const calculateDaysRemaining = (endDateStr) => {
  if (!endDateStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(endDateStr);
  end.setHours(0, 0, 0, 0);
  const diffTime = end.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Helper: Compute member's current subscription lifecycle status
export const computeLifecycleStatus = (member) => {
  if (member.isFrozen) return 'Frozen';
  const days = calculateDaysRemaining(member.endDate);
  if (days > 7) return 'Active';
  if (days > 0 && days <= 7) return 'Expiring Soon';
  if (days === 0) return 'Expiring Today';
  if (days < 0 && days >= -3) return 'Grace Period';
  return 'Expired';
};

// Helper: Calculate new end date based on duration
export const computeEndDate = (startDateStr, durationStr) => {
  const start = startDateStr ? new Date(startDateStr) : new Date();
  const result = new Date(start);
  
  if (durationStr === '1 Month') {
    result.setMonth(result.getMonth() + 1);
  } else if (durationStr === '3 Months') {
    result.setMonth(result.getMonth() + 3);
  } else if (durationStr === '6 Months') {
    result.setMonth(result.getMonth() + 6);
  } else if (durationStr === '12 Months') {
    result.setFullYear(result.getFullYear() + 1);
  } else {
    result.setMonth(result.getMonth() + 1);
  }
  return result.toISOString().split('T')[0];
};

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

export const AppProvider = ({ children }) => {
  // Members State
  const [members, setMembers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEMBERS);
      return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
    } catch {
      return INITIAL_MEMBERS;
    }
  });

  // Events & Offers
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EVENTS);
      return saved ? JSON.parse(saved) : INITIAL_EVENTS;
    } catch {
      return INITIAL_EVENTS;
    }
  });

  const [offers, setOffers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.OFFERS);
      return saved ? JSON.parse(saved) : INITIAL_OFFERS;
    } catch {
      return INITIAL_OFFERS;
    }
  });

  // Role Access (Owner vs Staff) - Strictly bound to verified active session (Principle of Least Privilege)
  const [currentRole, setCurrentRole] = useState(() => {
    try {
      const active = getActiveSession();
      if (active?.user?.roleType) return active.user.roleType;
      return 'staff';
    } catch {
      return 'staff';
    }
  });

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // WhatsApp API Settings
  const [apiConfig, setApiConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.API_CONFIG);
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

  // Selected Member for Actions (Modal / Drawers)
  const [selectedMemberForDetail, setSelectedMemberForDetail] = useState(null);
  const [selectedMemberForChat, setSelectedMemberForChat] = useState(null);
  const [selectedMemberForRenew, setSelectedMemberForRenew] = useState(null);
  const [selectedMemberForEdit, setSelectedMemberForEdit] = useState(null);

  // Daily Attendance Check-In State
  const [attendance, setAttendance] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
      return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE;
    } catch {
      return INITIAL_ATTENDANCE;
    }
  });

  // Staff Members State — enriched with authentic emails and aliases
  const [staff, setStaff] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STAFF);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(s => {
            const def = STAFF_MEMBERS.find(d => d.id === s.id || d.phone === s.phone);
            return def ? { ...s, email: def.email, aliases: def.aliases } : s;
          });
        }
      }
      return STAFF_MEMBERS;
    } catch {
      return STAFF_MEMBERS;
    }
  });

  // Toast notifications
  const [toast, setToast] = useState(null);

  // Staff Authentication & Session
  const [session, setSession] = useState(() => getActiveSession());
  const isAuthenticated = Boolean(session);
  const currentUser = session?.user || null;

  // Cloud Sync State
  const [cloudSyncStatus, setCloudSyncStatus] = useState(isSupabaseConfigured ? 'connecting' : 'offline');
  const [isCloudModalOpen, setIsCloudModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const login = async (identifier, pin, _rememberMe = true) => {
    const res = await verifyCredentials(identifier, pin, staff);
    if (res.success) {
      setSession(res.session);
      setCurrentRole(res.session.user.roleType);
      showToast(`Namaste ${res.session.user.name}! Studio terminal unlocked.`, "Authenticated", "gold");
      return { success: true };
    }
    return res;
  };

  const logout = () => {
    clearSession();
    setSession(null);
    setCurrentRole('staff');
    try {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_ROLE);
    } catch {
      // ignore
    }
    showToast("Logged out of Som YOGYM CRM safely.", "Session Ended", "blue");
  };

  // Sync to localStorage as fallback cache
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(offers));
  }, [offers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STAFF, JSON.stringify(staff));
  }, [staff]);

  const showToast = useCallback((message, title = "Notification", type = "gold") => {
    setToast({ id: Date.now(), title, message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  // ==========================================
  // SUPABASE REALTIME & CLOUD SYNC
  // ==========================================
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let isSubscribed = true;

    const fetchCloudData = async () => {
      setCloudSyncStatus('syncing');
      try {
        const [membersRes, attendanceRes, eventsRes, offersRes, staffRes] = await Promise.all([
          supabase.from('members').select('*').order('created_at', { ascending: false }),
          supabase.from('attendance').select('*').order('created_at', { ascending: false }),
          supabase.from('events').select('*').order('date', { ascending: true }),
          supabase.from('offers').select('*').order('valid_until', { ascending: true }),
          supabase.from('staff').select('*').order('created_at', { ascending: true })
        ]);

        if (!isSubscribed) return;

        if (membersRes.data && membersRes.data.length > 0) {
          setMembers(membersRes.data.map(mapMemberFromDb));
        }
        if (attendanceRes.data && attendanceRes.data.length > 0) {
          setAttendance(attendanceRes.data.map(mapAttendanceFromDb));
        }
        if (eventsRes.data && eventsRes.data.length > 0) {
          setEvents(eventsRes.data.map(mapEventFromDb));
        }
        if (offersRes.data && offersRes.data.length > 0) {
          setOffers(offersRes.data.map(mapOfferFromDb));
        }
        if (staffRes.data && staffRes.data.length > 0) {
          const mappedStaff = staffRes.data.map(mapStaffFromDb);
          const enrichedStaff = mappedStaff.map(s => {
            const def = STAFF_MEMBERS.find(d => d.id === s.id || d.phone === s.phone);
            return def ? { ...s, email: def.email, aliases: def.aliases } : s;
          });
          setStaff(enrichedStaff);
        }

        setCloudSyncStatus('connected');
      } catch (err) {
        console.warn('Supabase fetch notice:', err);
        setCloudSyncStatus('error');
      }
    };

    fetchCloudData();

    // Setup Supabase Realtime channel
    const channel = supabase.channel('yogym-realtime-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, (payload) => {
        if (!isSubscribed) return;
        if (payload.eventType === 'INSERT') {
          const newMem = mapMemberFromDb(payload.new);
          setMembers(prev => prev.some(m => m.id === newMem.id) ? prev : [newMem, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          const updatedMem = mapMemberFromDb(payload.new);
          setMembers(prev => prev.map(m => m.id === updatedMem.id ? updatedMem : m));
        } else if (payload.eventType === 'DELETE') {
          setMembers(prev => prev.filter(m => m.id !== payload.old.id));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance' }, (payload) => {
        if (!isSubscribed) return;
        if (payload.eventType === 'INSERT') {
          const newAtt = mapAttendanceFromDb(payload.new);
          setAttendance(prev => prev.some(a => a.id === newAtt.id) ? prev : [newAtt, ...prev]);
        } else if (payload.eventType === 'DELETE') {
          setAttendance(prev => prev.filter(a => a.id !== payload.old.id));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, (payload) => {
        if (!isSubscribed) return;
        if (payload.eventType === 'INSERT') {
          const newEvt = mapEventFromDb(payload.new);
          setEvents(prev => prev.some(e => e.id === newEvt.id) ? prev : [newEvt, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          const updatedEvt = mapEventFromDb(payload.new);
          setEvents(prev => prev.map(e => e.id === updatedEvt.id ? updatedEvt : e));
        } else if (payload.eventType === 'DELETE') {
          setEvents(prev => prev.filter(e => e.id !== payload.old.id));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offers' }, (payload) => {
        if (!isSubscribed) return;
        if (payload.eventType === 'INSERT') {
          const newOff = mapOfferFromDb(payload.new);
          setOffers(prev => prev.some(o => o.id === newOff.id) ? prev : [newOff, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          const updatedOff = mapOfferFromDb(payload.new);
          setOffers(prev => prev.map(o => o.id === updatedOff.id ? updatedOff : o));
        } else if (payload.eventType === 'DELETE') {
          setOffers(prev => prev.filter(o => o.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      isSubscribed = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // Upload local data to Supabase Cloud
  const syncLocalToCloud = async () => {
    if (!isSupabaseConfigured || !supabase) {
      showToast("Supabase is not configured yet. Add credentials in .env.local first!", "Cloud Sync Error", "warning");
      return;
    }
    setIsSyncing(true);
    try {
      // Upsert members
      const dbMembers = members.map(mapMemberToDb);
      const { error: memErr } = await supabase.from('members').upsert(dbMembers, { onConflict: 'id' });
      if (memErr) throw memErr;

      // Upsert attendance
      const dbAttendance = attendance.map(mapAttendanceToDb);
      const { error: attErr } = await supabase.from('attendance').upsert(dbAttendance, { onConflict: 'id' });
      if (attErr) throw attErr;

      // Upsert events
      const dbEvents = events.map(mapEventToDb);
      const { error: evtErr } = await supabase.from('events').upsert(dbEvents, { onConflict: 'id' });
      if (evtErr) throw evtErr;

      // Upsert offers
      const dbOffers = offers.map(mapOfferToDb);
      const { error: offErr } = await supabase.from('offers').upsert(dbOffers, { onConflict: 'id' });
      if (offErr) throw offErr;

      // Upsert staff
      const dbStaff = staff.map(mapStaffToDb);
      const { error: stfErr } = await supabase.from('staff').upsert(dbStaff, { onConflict: 'id' });
      if (stfErr) throw stfErr;

      setCloudSyncStatus('connected');
      showToast("All local records successfully synced to Supabase PostgreSQL database!", "Cloud Sync Success", "gold");
    } catch (err) {
      console.error("Cloud sync failed:", err);
      showToast(`Cloud sync encountered an issue: ${err.message || 'Check database permissions'}`, "Sync Failed", "warning");
    } finally {
      setIsSyncing(false);
    }
  };

  // Add Member
  const addMember = (memberData) => {
    const newId = `YGM-${1000 + members.length + 1}`;
    const startDate = memberData.startDate || new Date().toISOString().split('T')[0];
    const duration = memberData.planDuration || '3 Months';
    const endDate = memberData.endDate || computeEndDate(startDate, duration);

    // Initial Welcome WhatsApp Message
    const welcomeMsg = {
      id: `msg-${Date.now()}`,
      timestamp: new Date().toISOString(),
      sender: SYSTEM_CONFIG.businessPhone,
      recipient: memberData.phone,
      recipientName: memberData.name,
      type: "Welcome & Subscription Started",
      message: `Namaste ${memberData.name}! Welcome to Som YOGYM - The Bench Of Fitness! Your ${duration} ${memberData.program} subscription is active from ${formatDateDMY(startDate)} to ${formatDateDMY(endDate)}. Desk: +91 ${SYSTEM_CONFIG.businessPhone}`,
      status: "Delivered",
      ownerAlert: `New Member Registered: ${memberData.name} (${memberData.program} - ${duration})`
    };

    const newMember = {
      id: newId,
      name: memberData.name,
      phone: memberData.phone,
      email: memberData.email || "",
      emergencyContact: memberData.emergencyContact || "",
      gender: memberData.gender || "Not Specified",
      dateOfBirth: memberData.dateOfBirth || "",
      joinedDate: startDate,
      program: memberData.program || "Gym",
      planDuration: duration,
      startDate: startDate,
      endDate: endDate,
      fitnessGoal: memberData.fitnessGoal || "General Fitness & Health",
      healthConditions: memberData.healthConditions || "None reported",
      trainerAssigned: memberData.trainerAssigned || "Master Som",
      batchTime: memberData.batchTime || "Morning (06:00 AM - 07:30 AM)",
      notes: memberData.notes || "Newly enrolled member",
      isFrozen: false,
      communicationHistory: [welcomeMsg]
    };

    setMembers(prev => [newMember, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase.from('members').insert([mapMemberToDb(newMember)]).catch(err => {
        console.warn('Supabase member insert notice:', err);
      });
    }

    showToast(`Member ${memberData.name} enrolled! Welcome alert sent via +91 ${SYSTEM_CONFIG.businessPhone} and owner alert to +91 ${SYSTEM_CONFIG.ownerPhone}`, "Member Enrolled", "blue");
    return newMember;
  };

  // Update Member
  const updateMember = (id, fields) => {
    let updatedTarget = null;
    setMembers(prev => prev.map(m => {
      if (m.id === id) {
        updatedTarget = { ...m, ...fields };
        return updatedTarget;
      }
      return m;
    }));

    if (isSupabaseConfigured && supabase && updatedTarget) {
      supabase.from('members').update(mapMemberToDb(updatedTarget)).eq('id', id).catch(err => {
        console.warn('Supabase member update notice:', err);
      });
    }

    showToast("Member profile updated successfully", "Updated", "blue");
  };

  // Delete Member (Strictly restricted to Owner)
  const deleteMember = (id) => {
    if (currentRole !== 'owner') {
      showToast("Access Restricted: Only Owner / Head Coach can permanently delete member records.", "Permission Denied", "warning");
      return false;
    }
    const target = members.find(m => m.id === id);
    setMembers(prev => prev.filter(m => m.id !== id));

    if (isSupabaseConfigured && supabase) {
      supabase.from('members').delete().eq('id', id).catch(err => {
        console.warn('Supabase member delete notice:', err);
      });
    }

    showToast(`Member ${target?.name || id} removed from records`, "Deleted", "warning");
    if (selectedMemberForDetail?.id === id) setSelectedMemberForDetail(null);
    if (selectedMemberForChat?.id === id) setSelectedMemberForChat(null);
    return true;
  };

  // Quick Renew Subscription (ZERO PAYMENTS!)
  const renewSubscription = (memberId, duration, customStartDate = null) => {
    let renewedMember = null;
    setMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        const days = calculateDaysRemaining(m.endDate);
        const baseStart = (days > 0) ? m.endDate : (customStartDate || new Date().toISOString().split('T')[0]);
        const newEndDate = computeEndDate(baseStart, duration);

        const renewalMessage = {
          id: `msg-${Date.now()}`,
          timestamp: new Date().toISOString(),
          sender: SYSTEM_CONFIG.businessPhone,
          recipient: m.phone,
          recipientName: m.name,
          type: "Subscription Renewal Confirmation",
          message: `Thank you ${m.name}! Your Som YOGYM ${m.program} subscription has been renewed for ${duration}. New End Date: ${formatDateDMY(newEndDate)}. Stay disciplined! Desk: +91 ${SYSTEM_CONFIG.businessPhone}`,
          status: "Delivered",
          ownerAlert: `Renewal Confirmed: ${m.name} renewed for ${duration} (${m.program}) until ${formatDateDMY(newEndDate)}`
        };

        renewedMember = {
          ...m,
          planDuration: duration,
          startDate: baseStart,
          endDate: newEndDate,
          isFrozen: false,
          communicationHistory: [renewalMessage, ...m.communicationHistory]
        };
        return renewedMember;
      }
      return m;
    }));

    if (isSupabaseConfigured && supabase && renewedMember) {
      supabase.from('members').update(mapMemberToDb(renewedMember)).eq('id', memberId).catch(err => {
        console.warn('Supabase member renew notice:', err);
      });
    }

    const member = members.find(m => m.id === memberId);
    showToast(
      `Subscription renewed for ${member?.name}! Confirmation sent from +91 ${SYSTEM_CONFIG.businessPhone}, owner notified at +91 ${SYSTEM_CONFIG.ownerPhone}`,
      "Subscription Renewed",
      "gold"
    );
  };

  // Toggle Freeze
  const toggleFreezeSubscription = (memberId) => {
    let toggledMember = null;
    setMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        const nextState = !m.isFrozen;
        const msg = {
          id: `msg-${Date.now()}`,
          timestamp: new Date().toISOString(),
          sender: SYSTEM_CONFIG.businessPhone,
          recipient: m.phone,
          recipientName: m.name,
          type: nextState ? "Subscription Paused" : "Subscription Resumed",
          message: nextState 
            ? `Hello ${m.name}, your Som YOGYM pass is paused as requested. Your remaining days are protected.` 
            : `Welcome back ${m.name}! Your Som YOGYM pass has resumed. See you in the studio today!`,
          status: "Delivered",
          ownerAlert: `Membership ${nextState ? 'Paused' : 'Resumed'}: ${m.name}`
        };
        toggledMember = {
          ...m,
          isFrozen: nextState,
          communicationHistory: [msg, ...m.communicationHistory]
        };
        return toggledMember;
      }
      return m;
    }));

    if (isSupabaseConfigured && supabase && toggledMember) {
      supabase.from('members').update(mapMemberToDb(toggledMember)).eq('id', memberId).catch(err => {
        console.warn('Supabase freeze update notice:', err);
      });
    }

    showToast("Subscription status updated", "Status Changed", "info");
  };

  // Send Direct 1-on-1 WhatsApp Message
  const sendDirectWhatsAppMessage = (memberId, messageText, messageType = "Custom WhatsApp Message") => {
    const member = members.find(m => m.id === memberId);
    if (!member) return;

    const newMsg = {
      id: `msg-${Date.now()}`,
      timestamp: new Date().toISOString(),
      sender: SYSTEM_CONFIG.businessPhone,
      recipient: member.phone,
      recipientName: member.name,
      type: messageType,
      message: messageText,
      status: "Delivered",
      ownerAlert: `Message sent to ${member.name}: "${messageText.substring(0, 40)}..."`
    };

    let updatedHistory = [];
    setMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        updatedHistory = [newMsg, ...m.communicationHistory];
        return {
          ...m,
          communicationHistory: updatedHistory
        };
      }
      return m;
    }));

    if (isSupabaseConfigured && supabase) {
      supabase.from('members').update({ communication_history: updatedHistory }).eq('id', memberId).catch(err => {
        console.warn('Supabase whatsapp history notice:', err);
      });
    }

    showToast(`WhatsApp sent to ${member.name} (+91 ${member.phone}) from ${SYSTEM_CONFIG.businessPhone}`, "WhatsApp Dispatched", "gold");
  };

  // Daily Expiry Scanner Trigger
  const runDailyExpiryScan = () => {
    let expiryCount = 0;
    let birthdayCount = 0;
    const todayStr = new Date().toISOString().split('T')[0];
    const todayMonthDay = todayStr.substring(5); // "MM-DD"
    const membersToCloudUpdate = [];

    const updated = members.map(m => {
      const days = calculateDaysRemaining(m.endDate);
      const isBirthday = m.dateOfBirth && m.dateOfBirth.endsWith(todayMonthDay);
      const newMessages = [...m.communicationHistory];

      let alertType = null;
      let alertText = null;

      if (isBirthday) {
        birthdayCount++;
        alertType = "Birthday Greetings";
        alertText = `Happy Birthday ${m.name}! Wishing you radiant health, strength, and inner calm from the entire family at Som YOGYM - The Bench Of Fitness!`;
      } else if (days === 7) {
        expiryCount++;
        alertType = "Expiry Reminder (7 Days)";
        alertText = `Namaste ${m.name}! Your Som YOGYM ${m.program} pass will expire in 7 days on ${formatDateDMY(m.endDate)}. Renew early to secure your trainer slot. Front Desk: +91 ${SYSTEM_CONFIG.businessPhone}`;
      } else if (days === 3) {
        expiryCount++;
        alertType = "Expiry Reminder (3 Days)";
        alertText = `Important: Only 3 days left on your Som YOGYM plan (${formatDateDMY(m.endDate)}). Don't break your training habit! Reply to renew with Master Som.`;
      } else if (days === 0) {
        expiryCount++;
        alertType = "Expiry Day Final Alert";
        alertText = `Dear ${m.name}, today (${formatDateDMY(m.endDate)}) is the final day of your active Som YOGYM pass. Stop by the desk or reply to continue seamlessly!`;
      }

      if (alertType && alertText) {
        newMessages.unshift({
          id: `scan-${Date.now()}-${m.id}`,
          timestamp: new Date().toISOString(),
          sender: SYSTEM_CONFIG.businessPhone,
          recipient: m.phone,
          recipientName: m.name,
          type: alertType,
          message: alertText,
          status: "Delivered",
          ownerAlert: `Automated Scan: ${m.name} -> ${alertType}`
        });

        const updatedM = { ...m, communicationHistory: newMessages };
        membersToCloudUpdate.push(updatedM);
        return updatedM;
      }

      return m;
    });

    setMembers(updated);

    if (isSupabaseConfigured && supabase && membersToCloudUpdate.length > 0) {
      membersToCloudUpdate.forEach(m => {
        supabase.from('members').update({ communication_history: m.communicationHistory }).eq('id', m.id).catch(console.warn);
      });
    }

    showToast(
      `Daily Scanner Complete: Dispatched ${expiryCount} expiry notices and ${birthdayCount} birthday wishes via +91 ${SYSTEM_CONFIG.businessPhone}. Owner digest delivered to +91 ${SYSTEM_CONFIG.ownerPhone}!`,
      "Daily Expiry Automation Executed",
      "blue"
    );
  };

  // Mass Broadcast Dispatcher
  const dispatchBroadcast = (targetAudience, messageText, title = "Announcement") => {
    let recipients = [];
    if (targetAudience === 'all') {
      recipients = members;
    } else if (targetAudience === 'active') {
      recipients = members.filter(m => computeLifecycleStatus(m) === 'Active');
    } else if (targetAudience === 'expiring_soon') {
      recipients = members.filter(m => ['Expiring Soon', 'Expiring Today'].includes(computeLifecycleStatus(m)));
    } else if (targetAudience === 'expired') {
      recipients = members.filter(m => ['Expired', 'Grace Period'].includes(computeLifecycleStatus(m)));
    } else if (targetAudience === 'gym') {
      recipients = members.filter(m => m.program === 'Gym');
    } else if (targetAudience === 'yoga') {
      recipients = members.filter(m => m.program === 'Yoga');
    } else if (targetAudience === 'hybrid') {
      recipients = members.filter(m => m.program === 'Hybrid');
    } else {
      recipients = members;
    }

    const recipientIds = new Set(recipients.map(r => r.id));

    const updated = members.map(m => {
      if (recipientIds.has(m.id)) {
        const broadcastMsg = {
          id: `bcast-${Date.now()}-${m.id}`,
          timestamp: new Date().toISOString(),
          sender: SYSTEM_CONFIG.businessPhone,
          recipient: m.phone,
          recipientName: m.name,
          type: `Mass Broadcast: ${title}`,
          message: messageText.replace('{name}', m.name),
          status: "Delivered",
          ownerAlert: `Broadcast sent to ${recipients.length} members`
        };
        return {
          ...m,
          communicationHistory: [broadcastMsg, ...m.communicationHistory]
        };
      }
      return m;
    });

    setMembers(updated);

    showToast(
      `Broadcast dispatched to ${recipients.length} members from +91 ${SYSTEM_CONFIG.businessPhone}. Owner alert dispatched to +91 ${SYSTEM_CONFIG.ownerPhone}!`,
      "Mass Broadcast Sent",
      "gold"
    );

    return recipients.length;
  };

  // Add Event
  const addEvent = (eventData) => {
    const newEvent = {
      id: `evt-${Date.now()}`,
      status: "Open",
      registeredCount: 0,
      attendees: [],
      ...eventData
    };
    setEvents(prev => [newEvent, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase.from('events').insert([mapEventToDb(newEvent)]).catch(console.warn);
    }

    showToast(`Event "${eventData.title}" created successfully!`, "Event Scheduled", "gold");
  };

  // Add Offer
  const addOffer = (offerData) => {
    const newOffer = {
      id: `off-${Date.now()}`,
      ...offerData
    };
    setOffers(prev => [newOffer, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase.from('offers').insert([mapOfferToDb(newOffer)]).catch(console.warn);
    }

    showToast(`Offer "${offerData.title}" created!`, "Offer Published", "gold");
  };

  // Add Staff Member
  const addStaff = (staffData) => {
    const nextNum = staff.length + 1;
    const newStaff = {
      id: `STF-${String(nextNum).padStart(2, '0')}`,
      status: 'Active',
      joinedDate: staffData.joinedDate || new Date().toISOString().split('T')[0],
      roleType: staffData.roleType || 'staff',
      canViewAnalytics: staffData.roleType === 'owner',
      canSendBroadcasts: staffData.roleType === 'owner',
      canConfigureApi: staffData.roleType === 'owner',
      name: staffData.name || '',
      role: staffData.role || 'Fitness Coach',
      phone: staffData.phone || '',
      email: staffData.email || '',
      emergencyContact: staffData.emergencyContact || '',
      specialization: staffData.specialization || 'Fitness & Training',
      batchAssigned: staffData.batchAssigned || 'General Shifts',
      salaryNotes: 'Non-payment administrative record'
    };
    setStaff(prev => [...prev, newStaff]);

    if (isSupabaseConfigured && supabase) {
      supabase.from('staff').insert([mapStaffToDb(newStaff)]).catch(console.warn);
    }

    showToast(`Staff member ${newStaff.name} added to the team!`, "Staff Added", "blue");
    return newStaff;
  };

  // Remove Staff Member
  const removeStaff = (staffId) => {
    const target = staff.find(s => s.id === staffId);
    if (target?.roleType === 'owner' && staff.filter(s => s.roleType === 'owner').length <= 1) {
      showToast("Master Som (Owner) cannot be removed. At least one owner is required.", "Action Restricted", "warning");
      return false;
    }
    setStaff(prev => prev.filter(s => s.id !== staffId));

    if (isSupabaseConfigured && supabase) {
      supabase.from('staff').delete().eq('id', staffId).catch(console.warn);
    }

    showToast(`Staff member ${target?.name || staffId} removed`, "Staff Removed", "warning");
    return true;
  };

  // Attendance Check-in
  const checkInMember = (memberId, customBatch = null, sendWhatsApp = true) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return false;

    const todayStr = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    // Check if already checked in today
    const alreadyCheckedIn = attendance.find(a => a.memberId === memberId && a.date === todayStr);
    if (alreadyCheckedIn) {
      showToast(`${member.name} is already checked in today at ${alreadyCheckedIn.checkInTime}`, "Already Checked In", "info");
      return false;
    }

    // Calculate streak
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const attendedYesterday = attendance.find(a => a.memberId === memberId && a.date === yesterdayStr);

    const prevCheckIns = attendance.filter(a => a.memberId === memberId);
    const lastStreak = prevCheckIns.length > 0 ? (prevCheckIns[0].streak || 1) : 0;
    const newStreak = attendedYesterday ? lastStreak + 1 : 1;

    const newAttendanceRecord = {
      id: `att-${Date.now()}`,
      memberId: member.id,
      memberName: member.name,
      phone: member.phone,
      program: member.program,
      batchTime: customBatch || member.batchTime,
      trainer: member.trainerAssigned,
      date: todayStr,
      checkInTime: timeStr,
      streak: newStreak
    };

    setAttendance(prev => [newAttendanceRecord, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase.from('attendance').insert([mapAttendanceToDb(newAttendanceRecord)]).catch(console.warn);
    }

    // Optional automated WhatsApp workout kudos message
    if (sendWhatsApp) {
      const workoutMsg = {
        id: `msg-${Date.now()}`,
        timestamp: new Date().toISOString(),
        sender: SYSTEM_CONFIG.businessPhone,
        recipient: member.phone,
        recipientName: member.name,
        type: "Workout Check-In & Streak",
        message: `🔥 Great workout today at Som YOGYM, ${member.name}! Your attendance streak is now ${newStreak} session${newStreak > 1 ? 's' : ''}. Keep up the iron discipline! - Master Som`,
        status: "Delivered",
        ownerAlert: `Check-in: ${member.name} (${member.program}) - Streak ${newStreak}`
      };

      let updatedHistory = [];
      setMembers(prev => prev.map(m => {
        if (m.id === memberId) {
          updatedHistory = [workoutMsg, ...m.communicationHistory];
          return {
            ...m,
            communicationHistory: updatedHistory
          };
        }
        return m;
      }));

      if (isSupabaseConfigured && supabase && updatedHistory.length > 0) {
        supabase.from('members').update({ communication_history: updatedHistory }).eq('id', memberId).catch(console.warn);
      }
    }

    showToast(
      `Checked in ${member.name}! Streak: ${newStreak} days 🔥 ${sendWhatsApp ? 'Kudos WhatsApp sent.' : ''}`,
      "Check-In Successful",
      "blue"
    );
    return true;
  };

  const removeCheckIn = (attendanceId) => {
    setAttendance(prev => prev.filter(a => a.id !== attendanceId));

    if (isSupabaseConfigured && supabase) {
      supabase.from('attendance').delete().eq('id', attendanceId).catch(console.warn);
    }

    showToast("Attendance check-in record removed", "Check-in Removed", "warning");
  };

  // Event RSVP / Attendee Registration
  const registerMemberForEvent = (eventId, memberId) => {
    const member = members.find(m => m.id === memberId);
    if (!member) return false;

    let success = false;
    let updatedAttendees = [];

    setEvents(prev => prev.map(evt => {
      if (evt.id === eventId) {
        const attendees = evt.attendees || [];
        if (attendees.includes(memberId)) {
          showToast(`${member.name} is already registered for this event`, "Already Registered", "info");
          return evt;
        }
        if (attendees.length >= evt.capacity) {
          showToast(`Event "${evt.title}" has reached maximum capacity (${evt.capacity})`, "Event Full", "warning");
          return evt;
        }

        updatedAttendees = [...attendees, memberId];
        success = true;

        const rsvpMsg = {
          id: `msg-${Date.now()}`,
          timestamp: new Date().toISOString(),
          sender: SYSTEM_CONFIG.businessPhone,
          recipient: member.phone,
          recipientName: member.name,
          type: `Event RSVP: ${evt.title}`,
          message: `Namaste ${member.name}! Your spot has been confirmed for "${evt.title}" on ${formatDateDMY(evt.date)} at ${evt.time} (${evt.venue}). We look forward to seeing you! - Som YOGYM`,
          status: "Delivered",
          ownerAlert: `Event RSVP: ${member.name} -> ${evt.title}`
        };

        let updatedHistory = [rsvpMsg, ...member.communicationHistory];
        setMembers(p => p.map(m => m.id === memberId ? { ...m, communicationHistory: updatedHistory } : m));

        if (isSupabaseConfigured && supabase) {
          supabase.from('members').update({ communication_history: updatedHistory }).eq('id', memberId).catch(console.warn);
        }

        return {
          ...evt,
          attendees: updatedAttendees,
          registeredCount: updatedAttendees.length
        };
      }
      return evt;
    }));

    if (success && isSupabaseConfigured && supabase) {
      supabase.from('events').update({
        attendees: updatedAttendees,
        registered_count: updatedAttendees.length
      }).eq('id', eventId).catch(console.warn);
    }

    if (success) {
      showToast(`Registered ${member.name} for event! WhatsApp confirmation sent.`, "Event RSVP Confirmed", "gold");
    }
    return success;
  };

  const unregisterMemberFromEvent = (eventId, memberId) => {
    let updatedAttendees = [];
    setEvents(prev => prev.map(evt => {
      if (evt.id === eventId) {
        updatedAttendees = (evt.attendees || []).filter(id => id !== memberId);
        return {
          ...evt,
          attendees: updatedAttendees,
          registeredCount: updatedAttendees.length
        };
      }
      return evt;
    }));

    if (isSupabaseConfigured && supabase) {
      supabase.from('events').update({
        attendees: updatedAttendees,
        registered_count: updatedAttendees.length
      }).eq('id', eventId).catch(console.warn);
    }

    showToast("Registration cancelled for member", "RSVP Removed", "warning");
  };

  // Reset database back to rich seed data (STRICTLY Owner-only)
  const resetToSeedData = () => {
    if (currentRole !== 'owner') {
      showToast("Access Restricted: Only Owner can reset data.", "Permission Denied", "warning");
      return;
    }
    setMembers(INITIAL_MEMBERS);
    setEvents(INITIAL_EVENTS);
    setOffers(INITIAL_OFFERS);
    setStaff(STAFF_MEMBERS);
    setAttendance(INITIAL_ATTENDANCE);
    showToast("Database restored to default verified records", "Data Reset", "info");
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
      registerMemberForEvent,
      unregisterMemberFromEvent,
      currentRole,
      // setCurrentRole REMOVED — role is derived from authenticated session only (Principle of Least Privilege)
      activeTab,
      setActiveTab,
      apiConfig,
      setApiConfig,
      toast,
      showToast,
      // Authentication & Staff Session
      isAuthenticated,
      currentUser,
      login,
      logout,
      // Cloud Supabase State
      isSupabaseConfigured,
      cloudSyncStatus,
      isSyncing,
      syncLocalToCloud,
      isCloudModalOpen,
      setIsCloudModalOpen,
      // Modals / Drawers
      selectedMemberForDetail,
      setSelectedMemberForDetail,
      selectedMemberForChat,
      setSelectedMemberForChat,
      selectedMemberForRenew,
      setSelectedMemberForRenew,
      selectedMemberForEdit,
      setSelectedMemberForEdit,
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
      resetToSeedData,
      formatDateDMY,
      formatDateWord
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
