import { byId, levels, steps, dayKey, target, mostReps } from './workouts.js';

const KEY = 'bandfit';
const empty = () => ({ log: [], level: 'normal', goal: 3, who: 'mujer', sound: true, warm: true, own: [], bands: {}, reps: {}, targets: {}, won: [], session: null });

// Also the gate for imported files: keeps only fields and ids that the app knows.
export function clean(raw) {
  const s = empty();
  if (!raw || typeof raw !== 'object') return s;
  const ids = list => Array.isArray(list) ? list.filter(id => Object.hasOwn(byId, id) && byId[id].area) : [];
  if (Array.isArray(raw.log)) s.log = raw.log
    .filter(w => w && !Number.isNaN(Date.parse(w.at)) && Number.isFinite(w.secs) && w.secs >= 0)
    .map(w => ({ at: new Date(w.at).toISOString(), id: String(w.id), secs: w.secs, done: ids(w.done) }))
    .filter(w => w.done.length);
  if (Object.hasOwn(levels, raw.level)) s.level = raw.level;
  if ([2, 3, 4, 5].includes(raw.goal)) s.goal = raw.goal;
  if (raw.who === 'hombre') s.who = 'hombre';
  s.sound = raw.sound !== false;
  s.warm = raw.warm !== false;
  // `own` are the bands the user has; `bands` says which one goes with each exercise.
  if (Array.isArray(raw.own)) s.own = raw.own
    .filter(b => b && /^[\w-]{1,40}$/.test(b.id) && typeof b.name === 'string' && b.name.trim() && /^#[0-9a-f]{6}$/i.test(b.color))
    .map(b => ({ id: b.id, name: b.name.trim().slice(0, 30), color: b.color }));
  for (const [id, band] of Object.entries(raw.bands ?? {}))
    if (Object.hasOwn(byId, id) && s.own.some(b => b.id === band)) s.bands[id] = band;
  // For each exercise, one [day, repetitions] pair for each day, oldest first.
  for (const [id, list] of Object.entries(raw.reps ?? {})) {
    if (!Object.hasOwn(byId, id) || !Array.isArray(list)) continue;
    const good = list.filter(r => Array.isArray(r) && /^\d{4}-\d\d-\d\d$/.test(r[0]) && !Number.isNaN(Date.parse(r[0])) && Number.isInteger(r[1]) && r[1] > 0 && r[1] <= 60);
    if (good.length) s.reps[id] = Object.entries(Object.fromEntries(good)).sort(([a], [b]) => a.localeCompare(b));
  }
  for (const [id, n] of Object.entries(raw.targets ?? {}))
    if (ids([id]).length && !byId[id].hold && Number.isInteger(n) && n >= 3 && n <= mostReps(byId[id])) s.targets[id] = n;
  if (Array.isArray(raw.won)) s.won = raw.won.filter(n => typeof n === 'string');
  const o = raw.session;
  if (o?.workout && ids(o.workout.list).length && Object.hasOwn(levels, o.level) && Number.isInteger(o.i) && o.i >= 0) {
    const rounds = Math.min(30, Math.max(1, Math.round(o.workout.rounds) || 1)), list = ids(o.workout.list);
    const workout = { id: String(o.workout.id), rounds, list, warm: o.workout.warm === true };
    if (o.i < steps(workout, o.level).length) s.session = {
      workout, level: o.level, i: o.i,
      secs: Number(o.secs) || 0, done: ids(o.done),
    };
  }
  return s;
}

function load() {
  try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return empty(); }
}
export const store = load();
export const bandOf = id => store.own.find(b => b.id === store.bands[id]);
export const targetOf = (id, level = store.level) => target(byId[id], level, store.targets[id]);
export const targetText = (id, level = store.level) => {
  const n = targetOf(id, level);
  return n ? `${n} ${byId[id].sides ? 'por lado' : 'repeticiones'}` : `${levels[level].work} segundos`;
};
export const repsOf = (id, day = '') => (store.reps[id] ?? []).findLast(([d]) => !day || d === day)?.[1];
export function noteReps(id, n) {
  const day = dayKey(new Date()), list = (store.reps[id] ?? []).filter(([d]) => d !== day);
  save({ reps: { ...store.reps, [id]: n ? [...list, [day, n]] : list } });
}
export const esc = text => text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export function save(change = {}) {
  Object.assign(store, change);
  try { localStorage.setItem(KEY, JSON.stringify(store)); return true; } catch { return false; }
}
