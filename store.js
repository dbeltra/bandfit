import { byId, levels } from './workouts.js';

const KEY = 'bandfit';
const empty = () => ({ log: [], level: 'normal', goal: 3, who: 'mujer', sound: true, own: [], bands: {}, reps: {}, won: [], session: null });

// Also the gate for imported files: keeps only fields and ids that the app knows.
export function clean(raw) {
  const s = empty();
  if (!raw || typeof raw !== 'object') return s;
  const ids = list => Array.isArray(list) ? list.filter(id => Object.hasOwn(byId, id)) : [];
  if (Array.isArray(raw.log)) s.log = raw.log
    .filter(w => w && !Number.isNaN(Date.parse(w.at)) && Number.isFinite(w.secs) && w.secs >= 0)
    .map(w => ({ at: new Date(w.at).toISOString(), id: String(w.id), secs: w.secs, done: ids(w.done) }))
    .filter(w => w.done.length);
  if (Object.hasOwn(levels, raw.level)) s.level = raw.level;
  if ([2, 3, 4, 5].includes(raw.goal)) s.goal = raw.goal;
  if (raw.who === 'hombre') s.who = 'hombre';
  s.sound = raw.sound !== false;
  // `own` are the bands the user has; `bands` says which one goes with each exercise.
  if (Array.isArray(raw.own)) s.own = raw.own
    .filter(b => b && /^[\w-]{1,40}$/.test(b.id) && typeof b.name === 'string' && b.name.trim() && /^#[0-9a-f]{6}$/i.test(b.color))
    .map(b => ({ id: b.id, name: b.name.trim().slice(0, 30), color: b.color }));
  for (const [id, band] of Object.entries(raw.bands ?? {}))
    if (Object.hasOwn(byId, id) && s.own.some(b => b.id === band)) s.bands[id] = band;
  // The repetitions of the last time, for each exercise.
  for (const [id, n] of Object.entries(raw.reps ?? {}))
    if (Object.hasOwn(byId, id) && Number.isInteger(n) && n > 0 && n <= 60) s.reps[id] = n;
  if (Array.isArray(raw.won)) s.won = raw.won.filter(n => typeof n === 'string');
  const o = raw.session;
  if (o?.workout && ids(o.workout.list).length && Object.hasOwn(levels, o.level) && Number.isInteger(o.i) && o.i >= 0) {
    const rounds = Math.min(30, Math.max(1, Math.round(o.workout.rounds) || 1)), list = ids(o.workout.list);
    if (o.i < rounds * list.length * 2) s.session = {
      workout: { id: String(o.workout.id), rounds, list }, level: o.level, i: o.i,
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
export const esc = text => text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export function save(change = {}) {
  Object.assign(store, change);
  try { localStorage.setItem(KEY, JSON.stringify(store)); return true; } catch { return false; }
}
