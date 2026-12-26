import test from 'node:test';
import assert from 'node:assert/strict';
import { monthKeys, monthlyFigures, currentFigures } from '../src/lib/analytics.js';

const T = '2026-02-10';
const m = (x) => ({ id: 'a', program: 'Gym', planDuration: '1 Month', joinedDate: '2026-01-05', startDate: '2026-01-05', endDate: '2026-03-01', isFrozen: false, communicationHistory: [], ...x });
test('months cross the year end', () => assert.deepEqual(monthKeys(3, T), ['2025-12', '2026-01', '2026-02']));
test('counts come from records', () => {
  const rows = monthlyFigures({
    members: [m(), m({ id: 'b', joinedDate: '2020-01-01', communicationHistory: [{ type: 'Subscription Renewal Confirmation', timestamp: '2026-01-31T20:00:00Z' }] })],
    attendance: [{ date: '2026-02-01' }, { date: '2026-02-02' }], workouts: [{ date: '2025-12-31' }]
  }, 3, T);
  assert.deepEqual(rows.map(r => [r.joined, r.renewed, r.visits, r.workouts]), [[0, 0, 0, 1], [1, 0, 0, 0], [0, 1, 2, 0]]);
});
test('current figures', () => {
  const now = currentFigures({ members: [m(), m({ id: 'b', isFrozen: true }), m({ id: 'c', endDate: '2026-01-01' }), m({ id: 'd', startDate: '2026-02-05' })], attendance: [] }, T);
  assert.deepEqual([now.active, now.frozen, now.ended, now.absent.map(x => x.id)], [2, 1, 1, ['a']]);
});
test('an empty gym gives zeros', () => assert.equal(currentFigures({ members: [], attendance: [] }, T).active, 0));
