import test from 'node:test';
import assert from 'node:assert/strict';
import * as w from '../src/lib/workouts.js';

test('rotation follows the programme', () => {
  assert.equal(w.nextSession('Gym', []).day, 'Push');
  assert.equal(w.nextSession('Gym', [{ exercises: [] }]).day, 'Pull');
  assert.equal(w.nextSession('Yoga', []).exercises[0].sets[0].minutes, 12);
  assert.equal(w.nextSession('Hybrid', [{ exercises: [] }]).day, 'Power Yoga');
});
test('last weights are carried over', () => {
  const past = [{ exercises: [] }, { exercises: [] }, { exercises: [{ name: 'Bench press', sets: [{ kg: 62.5, reps: 8 }] }] }];
  assert.equal(w.nextSession('Gym', past).exercises[0].sets[0].kg, 62.5);
});
test('sets read well', () => {
  assert.equal(w.setText({ kg: 50, reps: 10 }), '50 kg × 10');
  assert.equal(w.setText({ kg: 0, reps: 12 }), '12 reps');
  assert.equal(w.setText({ minutes: 20 }), '20 min');
});
test('only finished sets are saved', () => assert.deepEqual(
  w.finishedExercises([{ name: 'a', sets: [{ kg: 1, reps: 2, done: true }, { kg: 1, reps: 2, done: false }] }, { name: 'b', sets: [{ minutes: 3, done: false }] }]),
  [{ name: 'a', sets: [{ kg: 1, reps: 2 }] }]));
test('session length and hours', () => {
  assert.equal(w.sessionLength({ checkedInAt: '2026-12-24T01:00:00Z', checkedOutAt: '2026-12-24T02:10:00Z' }), '1 h 10 min');
  const h = w.checkInsByHour([{ checkInTime: '06:14 am' }, { checkInTime: '12:05 PM' }, { checkInTime: '7:30 PM' }, { checkInTime: '' }]);
  assert.deepEqual([h[6], h[12], h[19]], [1, 1, 1]);
});
