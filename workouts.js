import { exercises, warmups, areas } from './exercises.js';

export const byId = Object.fromEntries([...exercises, ...warmups].map(e => [e.id, e]));

// Every level is one minute per exercise, so the length of a workout never changes.
export const levels = {
  suave: { name: 'Suave', work: 30, rest: 30 },
  normal: { name: 'Normal', work: 40, rest: 20 },
  fuerte: { name: 'Fuerte', work: 50, rest: 10 },
};

// Repetitions for one set, for each side when the exercise has sides. Zero means that only the time counts.
// The number of `dose` is for 40 seconds, and no repetition is faster than 2.5 seconds unless the user asks for it.
export const mostReps = ex => ex.sides ? 10 : 20;
export const setSecs = (ex, level) => levels[level].work / (ex.sides ? 2 : 1);
export function target(ex, level, own) {
  if (ex.hold) return 0;
  const n = Number(ex.dose.match(/ de (\d+)/)[1]);
  return own ?? Math.min(Math.round(n * levels[level].work / 40), Math.floor(setSecs(ex, level) / 2.5));
}

export const workouts = [
  { id: 'entero', name: 'Cuerpo entero', rounds: 3, list: ['sentadilla', 'flexion', 'puente', 'plancha', 'zancada', 'superman'] },
  { id: 'entero-banda', name: 'Cuerpo entero con banda', rounds: 3, list: ['remo-inclinado', 'sentadilla-banda', 'press-hombros', 'flexion', 'curl-biceps', 'encogimiento'] },
  { id: 'siete', name: 'Siete minutos', rounds: 1, list: ['zancada', 'flexion', 'encogimiento', 'sentadilla', 'fondos', 'plancha', 'puente'] },
  { id: 'piernas', name: 'Piernas y glúteos', rounds: 3, list: ['sentadilla', 'puente', 'zancada', 'talones'] },
  { id: 'torso-banda', name: 'Espalda y brazos con banda', rounds: 3, list: ['remo-sentado', 'curl-biceps', 'press-hombros', 'remo-inclinado', 'extension-triceps'] },
  { id: 'abdomen', name: 'Abdomen', rounds: 3, list: ['plancha', 'encogimiento', 'elevacion-piernas', 'superman'] },
  { id: 'anclaje', name: 'Banda en la puerta', rounds: 3, list: ['jalon', 'curl-femoral', 'press-pecho', 'encogimiento-banda'] },
];
const anchored = e => !!e.needs?.startsWith('Anclaje');

// The next exercise for the same area that is not in the workout. It asks for a band or an anchor only if the old one did.
export function swap(list, id, hasBand) {
  const old = byId[id], at = exercises.indexOf(old);
  return [...exercises.slice(at + 1), ...exercises.slice(0, at)].find(e => e.area === old.area && !list.includes(e.id)
    && (!e.band || old.band || hasBand) && (!anchored(e) || anchored(old)))?.id;
}

// Same options and seed give the same workout, so it can live in the URL.
export function custom({ min = 20, zona = '', banda = true, seed = 1 }) {
  let s = seed * 7919 + 17;
  const random = () => (s = (s * 48271) % 2147483647) / 2147483647;
  // Take turns between areas, so the same muscles rarely work twice in a row.
  const mix = list => {
    const out = [], groups = Object.keys(areas).map(a => list.filter(e => e.area === a));
    while (groups.some(g => g.length)) for (const g of groups) if (g.length) out.push(g.shift());
    return out;
  };
  const pool = mix(exercises
    .filter(e => (banda || !e.band) && !anchored(e))
    .map(e => [random(), e]).sort((a, b) => a[0] - b[0]).map(([, e]) => e));
  // The chosen area goes first, then exercises with a band. Others fill the workout when there are few.
  const rank = e => (e.area === zona ? 2 : 0) + (banda && e.band ? 1 : 0);
  pool.sort((a, b) => rank(b) - rank(a));
  const size = min === 30 ? 6 : 5;
  return { id: 'medida', name: 'A tu medida', rounds: min / size, list: mix(pool.slice(0, size)).map(e => e.id) };
}

// A rest always announces the exercise that follows it.
export function steps(workout, level) {
  const { work, rest } = levels[level], out = [];
  if (workout.warm) out.push({ kind: 'rest', ex: warmups[0].id, secs: 10 }, ...warmups.map(e => ({ kind: 'warm', ex: e.id, secs: 30 })));
  for (let round = 1; round <= workout.rounds; round++) for (const id of workout.list) {
    out.push({ kind: 'rest', ex: id, round, secs: out.length ? rest : 10 }, { kind: 'work', ex: id, round, secs: work });
  }
  return out;
}

export const minutes = w => w.rounds * w.list.length;
export const gear = list => {
  const all = list.map(id => byId[id]);
  return [...new Set([all.some(e => e.band) && 'Banda elástica', ...all.map(e => anchored(e) ? 'Anclaje de puerta' : e.needs)])].filter(Boolean);
};

export const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const monday = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7);
export const mainArea = list => {
  const n = {};
  for (const id of list) if (byId[id]) n[byId[id].area] = (n[byId[id].area] ?? 0) + 1;
  return Object.keys(n).sort((a, b) => n[b] - n[a])[0];
};

export function stats(log, goal, now = new Date()) {
  const days = {}, weeks = {};
  for (const w of log) {
    const d = new Date(w.at), key = dayKey(d);
    if (!days[key]) { const m = dayKey(monday(d)); weeks[m] = (weeks[m] ?? 0) + 1; }
    (days[key] ??= []).push(w);
  }
  const week = monday(now), thisWeek = weeks[dayKey(week)] ?? 0;
  let streak = thisWeek >= goal ? 1 : 0;
  for (;;) {
    week.setDate(week.getDate() - 7);
    if ((weeks[dayKey(week)] ?? 0) < goal) break;
    streak++;
  }
  return {
    days, thisWeek, streak, total: log.length,
    minutes: Math.round(log.reduce((n, w) => n + w.secs, 0) / 60),
    tried: new Set(log.flatMap(w => w.done)).size,
    areas: new Set(log.flatMap(w => w.done.map(id => byId[id].area))).size,
  };
}

export const trophies = [
  { name: 'Primer entreno', ex: 'sentadilla', need: 1, of: s => s.total },
  { name: '10 entrenos', ex: 'flexion', need: 10, of: s => s.total },
  { name: '50 entrenos', ex: 'pica', need: 50, of: s => s.total },
  { name: '2 semanas seguidas', ex: 'zancada', need: 2, of: s => s.streak },
  { name: '8 semanas seguidas', ex: 'superman', need: 8, of: s => s.streak },
  { name: '5 horas entrenando', ex: 'plancha', need: 300, of: s => s.minutes },
  { name: 'Todas las zonas', ex: 'press-hombros', need: 5, of: s => s.areas },
  { name: '20 ejercicios distintos', ex: 'jalon', need: 20, of: s => s.tried },
];

// Suggest the workout that has waited longest, from those the user has the material for.
export function today(log, hasBand) {
  const last = w => log.reduce((t, l) => l.id === w.id ? Math.max(t, Date.parse(l.at)) : t, 0);
  return workouts.filter(w => w.list.every(id => (hasBand || !byId[id].band) && !anchored(byId[id]))).reduce((best, w) => last(w) < last(best) ? w : best);
}
