// Run: node test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { exercises, warmups, breather, areas } from './exercises.js';
import { custom, swap, gear, steps, target, setSecs, levels, stats, today, workouts, byId, minutes } from './workouts.js';
import { clean } from './store.js';
import { pose, phase, LEN } from './pose.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const bad = [], arm = LEN.arm[0] + LEN.arm[1], leg = LEN.leg[0] + LEN.leg[1];
for (const ex of [...exercises, ...warmups, breather]) for (let i = 0; i <= 10; i++) {
  const p = pose(ex, i / 10), at = `${ex.id} at ${i / 10}`;
  if (p.hand && dist(p.shoulder, p.hand) > arm + 2.5) bad.push(`${at}: hand ${(dist(p.shoulder, p.hand) - arm).toFixed(1)} out of reach`);
  for (const f of [p.foot, p.foot2]) if (dist(p.hip, f) > leg + 1.5) bad.push(`${at}: foot ${(dist(p.hip, f) - leg).toFixed(1)} out of reach`);
}
assert.deepEqual(bad, []);
assert.equal(new Set(exercises.map(e => e.id)).size, exercises.length);
for (const area of Object.keys(areas)) for (const band of [true, false])
  assert.ok(exercises.some(e => e.area === area && !!e.band === band), `empty filter: ${area}, band ${band}`);
assert.equal(phase(0), 0);
assert.equal(phase(1500 * 1.45, warmups[0]), -1);
assert.deepEqual(pose(warmups[0], -1).foot2, pose(warmups[0], 1).foot);
assert.equal(phase(3200 * 0.45), 1);

for (const w of workouts) for (const id of w.list) assert.ok(byId[id], `${w.id}: ${id}`);
for (const min of [10, 20, 30]) for (const zona of ['', ...Object.keys(areas)]) for (const banda of [true, false]) for (let seed = 1; seed < 20; seed++) {
  const w = custom({ min, zona, banda, seed });
  assert.ok(w.list.length && new Set(w.list).size === w.list.length, 'custom list');
  assert.equal(minutes(w), min);
  assert.ok(w.list.every(id => banda || !byId[id].band));
  if (banda) assert.ok(w.list.some(id => byId[id].band), `no band: ${zona} ${seed}`);
  if (zona) assert.equal(w.list.filter(id => byId[id].area === zona).length, Math.min(w.list.length,
    exercises.filter(e => e.area === zona && (banda || !e.band) && !e.needs?.startsWith('Anclaje')).length));
}
for (const e of exercises) for (const level in levels) {
  const n = target(e, level), pace = setSecs(e, level) / n;
  assert.ok(e.hold ? n === 0 : n >= 4 && pace >= 2.5 && pace <= 7.5, `${e.id} ${level}: ${n} repetitions, ${pace} s`);
}
assert.deepEqual([target(byId.sentadilla, 'normal'), target(byId.zancada, 'normal'), target(byId.flexion, 'suave'), target(byId.flexion, 'suave', 11)], [12, 8, 6, 11]);
assert.deepEqual(clean({ targets: { flexion: 11, zancada: 11, plancha: 9, marcha: 5, pica: 2 } }).targets, { flexion: 11 });
const reach = new Set(workouts.flatMap(w => w.list));
for (let seed = 1; seed < 200; seed++) for (const banda of [true, false]) custom({ seed, min: 30, banda }).list.forEach(id => reach.add(id));
assert.deepEqual(exercises.filter(e => !reach.has(e.id)).map(e => e.id), [], 'in no workout');
const whole = workouts[0].list.map(id => byId[id].area);
assert.ok(whole.every((a, i) => a !== whole[(i + 1) % whole.length]), 'same area twice in a row');
for (const w of workouts) for (const id of w.list) {
  const next = swap(w.list, id, false);
  if (next) assert.ok(byId[next].area === byId[id].area && !w.list.includes(next) && (!byId[next].band || byId[id].band), `swap ${id}`);
}
assert.equal(swap(workouts[0].list, 'flexion', false), 'flexion-inclinada');
assert.deepEqual(gear(workouts.at(-1).list), ['Banda elástica', 'Anclaje de puerta']);
const plan = steps(workouts[0], 'fuerte');
assert.equal(plan.length, 36);
assert.deepEqual(plan.slice(0, 3).map(s => [s.kind, s.ex, s.secs]), [['rest', 'sentadilla', 10], ['work', 'sentadilla', 50], ['rest', 'flexion', 10]]);

// Sunday 27 December 2026. Two days in each of the last two full weeks, one day in this one.
const on = (m, d) => ({ at: new Date(2026, m - 1, d, 9).toISOString(), id: 'entero', secs: 600, done: ['sentadilla'] });
const log = [on(12, 8), on(12, 10), on(12, 14), on(12, 14), on(12, 20), on(12, 22)], sunday = new Date(2026, 11, 27, 20);
assert.deepEqual([stats(log, 2, sunday).streak, stats(log, 2, sunday).thisWeek], [2, 1]);
assert.equal(stats([...log, on(12, 27)], 2, sunday).streak, 3);
assert.equal(stats(log, 3, sunday).streak, 0);
assert.notEqual(today(log).id, 'entero');
assert.ok(!today(log, false).list.some(id => byId[id].band));
assert.equal(today(log, true).id, 'entero-banda');

const dirty = clean({ log: [{ at: 'x' }, null, { at: log[0].at, id: '<b>', secs: 5, done: ['nope', 'constructor', 'flexion'] }], level: 'toString', goal: 99, own: [{ id: 'r1', name: ' Roja ', color: '#ff0000' }, { id: 'x', name: 'Mala', color: 'red;}' }], bands: { flexion: 'x', jalon: 'r1' }, session: { workout: { list: [] } } });
assert.deepEqual([dirty.log.length, dirty.log[0].done, dirty.level, dirty.goal, dirty.own, dirty.bands, dirty.session], [1, ['flexion'], 'normal', 3, [{ id: 'r1', name: 'Roja', color: '#ff0000' }], { jalon: 'r1' }, null]);
assert.deepEqual(clean({ reps: { flexion: [['2026-12-20', 9], ['2026-12-01', 8], ['2026-12-20', 10], ['x', 3], ['2026-12-21', 999]], jalon: 4, nope: [] } }).reps, { flexion: [['2026-12-01', 8], ['2026-12-20', 10]] });
const warm = steps({ ...workouts[0], warm: true }, 'normal');
assert.equal(warm.length, 41);
assert.deepEqual(warm.slice(0, 6).map(s => [s.kind, s.secs]), [['rest', 10], ...Array(4).fill(['warm', 30]), ['rest', 20]]);
assert.ok(clean({ session: { workout: { ...workouts[0], warm: true }, level: 'normal', i: 40 } }).session);
assert.equal(clean({ session: { workout: workouts[0], level: 'normal', i: 40 } }).session, null);
assert.deepEqual(clean(null).log, []);

// Everything must be on the offline list, and exist.
const sw = readFileSync(new URL('sw.js', import.meta.url), 'utf8');
const files = new Function('addEventListener', `${sw}; return FILES;`)(() => {});
for (const f of files) assert.ok(existsSync(new URL(f, import.meta.url)), `missing file: ${f}`);
for (const e of [...exercises, ...warmups, breather]) assert.ok(files.includes(`img/mujer/${e.id}.webp`), `not offline: ${e.id}`);
console.log(`ok: ${exercises.length} exercises`);
