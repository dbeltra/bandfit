import { byId, levels, strengths } from './workouts.js';

const KEY = 'bandfit';
const empty = () => ({ log: [], level: 'normal', goal: 3, who: 'mujer', sound: true, bands: {}, won: [], session: null });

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
  for (const [id, n] of Object.entries(raw.bands ?? {}))
    if (Object.hasOwn(byId, id) && strengths[n]) s.bands[id] = Number(n);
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
export function save(change = {}) {
  Object.assign(store, change);
  try { localStorage.setItem(KEY, JSON.stringify(store)); return true; } catch { return false; }
}
