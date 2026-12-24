/** Workout plans and helpers. Gym work is weight and reps; yoga is minutes. */
const GYM = [
  { day: 'Push', exercises: [['Bench press', 40, 10], ['Shoulder press', 20, 10], ['Triceps pushdown', 20, 12]] },
  { day: 'Pull', exercises: [['Lat pulldown', 35, 10], ['Seated row', 35, 10], ['Biceps curl', 10, 12]] },
  { day: 'Legs', exercises: [['Squat', 40, 8], ['Leg press', 80, 10], ['Calf raise', 30, 15]] }
];
const YOGA = [
  { day: 'Power Yoga', exercises: [['Sun salutations', 12], ['Standing poses', 18], ['Pranayama', 10]] },
  { day: 'Hatha Yoga', exercises: [['Seated poses', 20], ['Balance poses', 12], ['Pranayama', 12]] }
];

// The next session in the member's rotation, starting from what they did last time.
export const nextSession = (program, history = []) => {
  const n = history.length;
  const yoga = program === 'Yoga' || (program === 'Hybrid' && n % 2 === 1);
  const turn = program === 'Hybrid' ? Math.floor(n / 2) : n;
  const plan = yoga ? YOGA[turn % YOGA.length] : GYM[turn % GYM.length];
  const last = (name) => history.flatMap(w => w.exercises).find(e => e.name === name); // newest first
  return {
    day: plan.day,
    exercises: plan.exercises.map(([name, amount, reps]) => {
      const before = last(name);
      return yoga
        ? { name, sets: [{ minutes: before?.sets[0]?.minutes ?? amount, done: false }] }
        : { name, sets: [0, 1, 2].map(i => ({ kg: before?.sets[i]?.kg ?? amount, reps, done: false })) };
    })
  };
};

export const setText = (s) => (s.minutes != null ? `${s.minutes} min` : Number(s.kg) ? `${s.kg} kg × ${s.reps}` : `${s.reps} reps`);

// Only finished sets are saved.
export const finishedExercises = (exercises) => exercises
  .map(e => ({ name: e.name, sets: e.sets.filter(s => s.done).map(({ done: _done, ...s }) => s) }))
  .filter(e => e.sets.length);

// Best set per workout, oldest first.
export const progressPoints = (history, name) => history
  .flatMap(w => w.exercises.filter(e => e.name === name).map(e => ({ date: w.date, value: Math.max(0, ...e.sets.map(s => Number(s.minutes ?? s.kg) || 0)) })))
  .filter(p => p.value > 0).reverse().slice(-10);

export const sessionLength = (visit, now = Date.now()) => {
  if (!visit.checkedInAt) return '';
  const minutes = Math.max(0, Math.round((new Date(visit.checkedOutAt || now) - new Date(visit.checkedInAt)) / 60000));
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
};

// Check-ins per hour of day, from times like "06:14 AM".
export const checkInsByHour = (visits) => {
  const hours = Array(24).fill(0);
  visits.forEach(v => {
    const m = /^(\d{1,2}):\d{2}\s*([ap])m/i.exec(v.checkInTime || '');
    if (m) hours[(Number(m[1]) % 12) + (m[2].toLowerCase() === 'p' ? 12 : 0)]++;
  });
  return hours;
};
