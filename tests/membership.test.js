import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../src/lib/membership.js';

const T = '2026-12-24';
const m = (x = {}) => ({ id: 'YGM-1001', phone: '9000000010', startDate: '2026-12-01', endDate: '2027-01-10', isFrozen: false, frozenOn: '', ...x });

test('studio date is right before 5:30 AM in India', () => assert.equal(r.todayStr(new Date('2026-12-23T23:00:00Z')), T));
test('month ends do not spill over', () => {
  assert.equal(r.computeEndDate('2027-01-31', '1 Month'), '2027-02-28');
  assert.equal(r.computeEndDate('2026-12-24', '12 Months'), '2027-12-24');
  assert.equal(r.computeEndDate('2026-11-30', '3 Months'), '2027-02-28');
});
test('resuming gives back the frozen days', () => {
  const f = r.freezeMember(m(), '2026-12-14');
  const back = r.resumeMember(f, T);
  assert.equal(back.endDate, '2027-01-20');
  assert.equal(back.isFrozen, false);
  assert.equal(r.resumeMember(r.freezeMember(m(), T), T).endDate, '2027-01-10');
});
test('renewing a frozen member keeps the frozen days', () => {
  const out = r.renewMember(r.freezeMember(m(), '2026-12-14'), '1 Month', null, T);
  assert.equal(out.endDate, '2027-02-20');
  assert.equal(out.isFrozen, false);
});
test('early renewal adds to the end and keeps the start', () => {
  const out = r.renewMember(m(), '3 Months', null, T);
  assert.equal(out.endDate, '2027-04-10');
  assert.equal(out.startDate, '2026-12-01');
});
test('expired renewal starts today', () => assert.equal(r.renewMember(m({ endDate: '2026-12-01' }), '1 Month', null, T).endDate, '2027-01-24'));
test('entry rules', () => {
  assert.equal(r.entryProblem(m(), T), '');
  assert.equal(r.entryProblem(m({ endDate: '2026-12-21' }), T), '');
  assert.match(r.entryProblem(m({ endDate: '2026-12-20' }), T), /expired/);
  assert.match(r.entryProblem(m({ isFrozen: true }), T), /frozen/);
  assert.match(r.entryProblem(m({ startDate: '2026-12-25' }), T), /not started/);
});
test('IDs are not reused after a removal', () => {
  assert.equal(r.nextId([{ id: 'YGM-1001' }, { id: 'YGM-1003' }], 'YGM-', 1001), 'YGM-1004');
  assert.equal(r.nextId([], 'YGM-', 1001), 'YGM-1001');
  assert.equal(r.nextId([{ id: 'STF-04' }], 'STF-', 1, 2), 'STF-05');
});
test('device upload skips cloud members and fixes clashing IDs', () => {
  const plan = r.planDeviceUpload(
    { members: [m({ phone: '9000000099' }), m({ id: 'YGM-1002', phone: '+91 90000 00010' })], attendance: [{ id: 'a1', memberId: 'YGM-1001', date: T }, { id: 'a2', memberId: 'YGM-1002', date: T }, { id: 'a3', memberId: 'gone', date: T }] },
    { members: [m()], attendance: [{ id: 'x', memberId: 'YGM-1001', date: T }] });
  assert.deepEqual(plan.members.map(x => x.id), ['YGM-1003']);
  assert.deepEqual(plan.attendance.map(x => x.memberId), ['YGM-1003']);
});
