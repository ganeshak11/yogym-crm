/**
 * Membership rules: dates, freezing, renewals and entry.
 * Plain functions with no React or database, so they can be tested (npm test).
 * Dates are 'YYYY-MM-DD' strings in the studio's time zone.
 */
export const GRACE_DAYS = 3;

// Studio date in India. toISOString() would give yesterday before 5:30 AM.
export const todayStr = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

const toUtc = (dateStr) => Date.parse(`${String(dateStr).slice(0, 10)}T00:00:00Z`);
const fromUtc = (ms) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (dateStr, days) => fromUtc(toUtc(dateStr) + days * 86400000);
export const daysBetween = (from, to) => Math.round((toUtc(to) - toUtc(from)) / 86400000);

export const calculateDaysRemaining = (endDate, today = todayStr()) => (endDate ? daysBetween(today, endDate) : 0);

export const computeLifecycleStatus = (member, today = todayStr()) => {
  if (member.isFrozen) return 'Frozen';
  const days = calculateDaysRemaining(member.endDate, today);
  if (days > 7) return 'Active';
  if (days > 0) return 'Expiring Soon';
  if (days === 0) return 'Expiring Today';
  if (days >= -GRACE_DAYS) return 'Grace Period';
  return 'Expired';
};

const MONTHS = { '1 Month': 1, '3 Months': 3, '6 Months': 6, '12 Months': 12 };

// Adds calendar months. 31 January + 1 month is the last day of February, not 3 March.
export const computeEndDate = (startDate, duration) => {
  const [y, m, d] = String(startDate || todayStr()).slice(0, 10).split('-').map(Number);
  const month = m - 1 + (MONTHS[duration] ?? 3);
  const lastDay = new Date(Date.UTC(y, month + 1, 0)).getUTCDate();
  return fromUtc(Date.UTC(y, month, Math.min(d, lastDay)));
};

// End date once the days spent frozen are given back.
export const endDateAfterFreeze = (member, today = todayStr()) =>
  member.isFrozen && member.frozenOn ? addDays(member.endDate, Math.max(0, daysBetween(member.frozenOn, today))) : member.endDate;

export const freezeMember = (member, today = todayStr()) => ({ ...member, isFrozen: true, frozenOn: today });

export const resumeMember = (member, today = todayStr()) => ({
  ...member, endDate: endDateAfterFreeze(member, today), isFrozen: false, frozenOn: ''
});

export const renewalStart = (member, customStart = null, today = todayStr()) => {
  const end = endDateAfterFreeze(member, today);
  return calculateDaysRemaining(end, today) > 0 ? end : (customStart || today);
};

export const renewMember = (member, duration, customStart = null, today = todayStr()) => {
  const stillRunning = calculateDaysRemaining(endDateAfterFreeze(member, today), today) > 0;
  const from = renewalStart(member, customStart, today);
  return {
    ...member,
    planDuration: duration,
    startDate: stillRunning ? member.startDate : from,
    endDate: computeEndDate(from, duration),
    isFrozen: false,
    frozenOn: ''
  };
};

// Why this member may not enter today, or '' if they may. The database enforces the same rule.
export const entryProblem = (member, today = todayStr()) => {
  if (member.isFrozen) return 'This plan is frozen. Resume it before checking in.';
  if (member.startDate && daysBetween(today, member.startDate) > 0) return 'This plan has not started yet.';
  if (calculateDaysRemaining(member.endDate, today) < -GRACE_DAYS) return 'This plan has expired. Renew it before checking in.';
  return '';
};

// Next free ID. Counting rows would reuse an ID after someone is removed.
export const nextId = (rows, prefix, first, pad = 0) => {
  const used = rows.map(r => r.id).filter(id => String(id).startsWith(prefix)).map(id => parseInt(String(id).slice(prefix.length), 10)).filter(Number.isFinite);
  return prefix + String(Math.max(first - 1, ...used) + 1).padStart(pad, '0');
};

const phoneKey = (phone) => String(phone || '').replace(/\D/g, '').slice(-10);

/**
 * Records saved only in this browser by older versions, ready to upload.
 * A local ID already used in the cloud by someone else gets a new one, and visits follow it.
 */
export const planDeviceUpload = (local, cloud) => {
  const cloudPhones = new Map(cloud.members.map(m => [phoneKey(m.phone), m.id]));
  const taken = [...cloud.members];
  const idMap = new Map();
  const members = [];
  for (const m of local.members) {
    const existing = cloudPhones.get(phoneKey(m.phone));
    if (existing) { idMap.set(m.id, existing); continue; }
    const id = taken.some(t => t.id === m.id) ? nextId([...taken, ...local.members], 'YGM-', 1001) : m.id;
    idMap.set(m.id, id);
    const row = { ...m, id };
    members.push(row);
    taken.push(row);
    cloudPhones.set(phoneKey(m.phone), id);
  }
  const visit = (a) => `${a.memberId}|${a.date}`;
  const seen = new Set(cloud.attendance.map(visit));
  const usedIds = new Set(cloud.attendance.map(a => a.id));
  const attendance = [];
  for (const a of local.attendance) {
    if (!idMap.has(a.memberId)) continue;
    const row = { ...a, memberId: idMap.get(a.memberId) };
    if (seen.has(visit(row))) continue;
    if (usedIds.has(row.id)) row.id = `${row.id}-${row.memberId}`;
    seen.add(visit(row));
    usedIds.add(row.id);
    attendance.push(row);
  }
  // Same person, different end date: someone has to decide which one is right.
  const conflicts = local.members.flatMap(m => {
    const match = cloud.members.find(c => phoneKey(c.phone) === phoneKey(m.phone));
    return match && match.endDate !== m.endDate ? [{ name: match.name, id: match.id, cloudEnd: match.endDate, deviceEnd: m.endDate }] : [];
  });
  return { members, attendance, conflicts, idMap };
};
