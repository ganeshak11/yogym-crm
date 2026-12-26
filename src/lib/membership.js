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

// The 10-digit number, whatever way it was typed.
export const phoneKey = (phone) => String(phone || '').replace(/\D/g, '').slice(-10);

// Plan status in plain words. tone: good, soon, bad or idle.
export const planStatus = (member, today = todayStr()) => {
  const days = calculateDaysRemaining(member.endDate, today);
  const count = (n) => `${n} day${n === 1 ? '' : 's'}`;
  if (member.isFrozen) return { text: 'Frozen', tone: 'idle' };
  if (member.startDate && daysBetween(today, member.startDate) > 0) return { text: `Starts in ${count(daysBetween(today, member.startDate))}`, tone: 'idle' };
  if (days < 0) return { text: `Ended ${count(-days)} ago`, tone: 'bad' };
  if (days === 0) return { text: 'Ends today', tone: 'soon' };
  if (days <= 7) return { text: `Ends in ${count(days)}`, tone: 'soon' };
  return { text: 'Active', tone: 'good' };
};
