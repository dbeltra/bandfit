import { figure, draw } from './figure.js';
import { phase } from './pose.js';
import { breather } from './exercises.js';
import { icons } from './icons.js';
import { byId, levels, steps, swap, stats, trophies, dayKey, setSecs } from './workouts.js';
import { store, save, bandOf, repsOf, targetOf, targetText, esc } from './store.js';

const box = document.querySelector('#player');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const $ = sel => box.querySelector(sel);
let run = null, audio, lock, onExit;

const jump = {
  id: 'salto',
  move: {
    reach: 0.32, flare: 0.6, stance: 0.15, kneeOut: 0.3,
    a: { hip: [82, 122], lean: 28, nod: -20, hand: [72, 118], foot: [100, 178] },
    b: { hip: [100, 78], lean: -4, nod: -12, hand: [108, -6], foot: [90, 154], toe: [6, 9] },
  },
};

function beep(freq, secs = 0.12, wait = 0) {
  if (!store.sound || !audio) return;
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + wait;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + secs);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + secs);
}
async function keepAwake() {
  try { lock = await navigator.wakeLock?.request('screen'); } catch { /* Low battery: the workout still runs. */ }
}

export const active = () => !!run;

export function start(session, exit) {
  onExit = exit;
  try {
    audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
    audio.resume();
  } catch { audio = null; }
  run = { ...session, plan: steps(session.workout, session.level), playing: true, last: performance.now() };
  box.innerHTML = `
    <div class="bar">
      <button class="round" data-p="quit" aria-label="Salir del entreno">${icons.close}</button>
      <progress max="${run.plan.length}" aria-label="Avance del entreno"></progress>
      <button class="round" data-p="sound"></button>
    </div>
    <div class="scene"></div>
    <div class="say" aria-live="polite"></div>
    <p class="clock" role="timer"></p>
    <svg class="stretch" viewBox="0 0 320 28" aria-hidden="true"><path d="M10 4V24"/><path class="rubber"/><circle r="9" cy="14"/></svg>
    <div class="extra"></div>
    <div class="controls">
      <button class="round" data-p="prev" aria-label="Paso anterior">${icons.prev}</button>
      <button class="round big" data-p="toggle"></button>
      <button class="round" data-p="next" aria-label="Paso siguiente">${icons.next}</button>
    </div>
    <dialog class="quit" aria-labelledby="quit-title">
      <h2 id="quit-title">¿Terminas aquí?</h2>
      <p></p>
      <button class="primary" data-p="stay">Seguir entrenando</button>
      <button class="secondary" data-p="finish">Terminar y guardar</button>
      <button class="secondary" data-p="discard">Salir sin guardar</button>
    </dialog>`;
  box.hidden = false;
  document.body.classList.add('busy');
  $('dialog').addEventListener('cancel', e => { e.preventDefault(); stay(); });
  paintSound();
  keepAwake();
  enter(run.i);
  $('[data-p=toggle]').focus();
}

const step = () => run.plan[run.i];

function enter(i) {
  run.i = i;
  run.left = step().secs * 1000;
  run.half = false;
  run.gone = run.rep = 0;
  const s = step(), ex = byId[s.ex], rest = s.kind === 'rest', goal = ex.area ? targetText(ex.id, run.level) : '';
  // The first step has nobody to rest, so it shows the exercise.
  run.show = rest && i ? breather : ex;
  run.reps = s.kind === 'work' ? targetOf(ex.id, run.level) : 0;
  run.pace = run.reps ? setSecs(ex, run.level) * 1000 / run.reps : 0;
  save({ session: { workout: run.workout, level: run.level, i, secs: run.secs, done: run.done } });
  box.className = `${ex.area ?? ''} ${s.kind}`;
  $('progress').value = i;
  $('.scene').innerHTML = figure(run.show) + (run.show === breather ? `<span class="next">${figure(ex)}${goal}</span>` : '');
  const round = run.workout.rounds > 1 ? `Ronda ${s.round} de ${run.workout.rounds}` : '';
  $('.say').innerHTML = rest
    ? `<h1>${i ? 'Descansa' : 'Prepárate'}</h1><p>Después, ${ex.name.toLowerCase()}</p>`
    : `<h1>${ex.name}</h1><p>${s.kind === 'warm' ? 'Calentamiento' : [round, repsOf(ex.id) && `La última vez, ${repsOf(ex.id)}`].filter(Boolean).join('. ')}</p>`;
  const before = run.plan[i - 1]?.kind === 'work' && run.plan[i - 1].ex;
  $('.extra').innerHTML = rest
    ? (before ? repsPicker(before) : '') + (ex.band ? bandPicker(ex.id) : '') + `<div class="row"><button class="secondary" data-p="more">Añadir 15 s</button>
      ${swapFor(ex.id) ? '<button class="secondary" data-p="swap">Cambiar ejercicio</button>' : ''}</div>`
    : `${run.reps ? `<p class="count"><b>1</b> de ${run.reps}</p>` : ''}<p class="tip">${ex.sides ? 'Cambia de lado a la mitad.' : ex.tip ?? ex.steps[2]}</p>`;
  if (rest) { beep(587, 0.25); beep(392, 0.45, 0.2); }
  else { beep(880, 0.35); navigator.vibrate?.(200); }
  paint();
}

export const bandPicker = id => store.own.length ? `
  <label class="picker">Tu banda
    <select data-band="${id}"><option value="">Sin elegir</option>${store.own.map(b =>
      `<option value="${b.id}"${bandOf(id) === b ? ' selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
  </label>` : '';

const swapFor = id => byId[id].area && swap(run.workout.list, id, store.own.length > 0);
function repsPicker(id) {
  if (byId[id].hold) return '';
  const today = repsOf(id, dayKey(new Date())), last = repsOf(id), goal = targetOf(id, run?.level);
  return `
  <label class="picker">Repeticiones hechas
    <select data-reps="${id}" aria-label="Repeticiones hechas, ${byId[id].name.toLowerCase()}"><option value="">Sin apuntar</option>
      ${today ? '' : `<option value="${goal}">Objetivo, ${goal}</option>`}
      ${last && !today && last !== goal ? `<option value="${last}">Igual que la última vez, ${last}</option>` : ''}${Array.from({ length: 60 }, (_, n) =>
      `<option${today === n + 1 ? ' selected' : ''}>${n + 1}</option>`).join('')}</select>
  </label>`;
}

function paint() {
  const secs = Math.max(0, Math.ceil(run.left / 1000)), total = step().secs * 1000;
  const gone = Math.min(1, Math.max(0, 1 - run.left / total));
  if ($('.clock').textContent !== String(secs)) $('.clock').textContent = secs;
  const x = 44 + gone * 262;
  $('.rubber').setAttribute('d', `M10 14H${x.toFixed(1)}`);
  $('.rubber').setAttribute('stroke-width', (15 - gone * 11).toFixed(1));
  $('.stretch circle').setAttribute('cx', x.toFixed(1));
  const label = run.playing ? 'Pausar' : 'Continuar', button = $('[data-p=toggle]');
  if (button.ariaLabel !== label) { button.setAttribute('aria-label', label); button.innerHTML = run.playing ? icons.pause : icons.play; }
}
function paintSound() {
  const b = $('[data-p=sound]');
  b.innerHTML = store.sound ? icons.sound : icons.mute;
  b.setAttribute('aria-label', store.sound ? 'Quitar sonido' : 'Activar sonido');
}

function advance() {
  const s = step();
  // A skipped exercise counts when at least half of it is done.
  if (s.kind === 'work' && run.left <= s.secs * 500) run.done.push(s.ex);
  if (run.i + 1 < run.plan.length) enter(run.i + 1);
  else finish();
}

function frame(now) {
  if (!run) return;
  const dt = now - run.last;
  run.last = now;
  if (run.playing) {
    const before = Math.ceil(run.left / 1000), s = step(), ex = byId[s.ex];
    run.left -= dt;
    run.secs += dt / 1000;
    run.gone += dt;
    const after = Math.ceil(run.left / 1000);
    if (after !== before && after > 0 && after <= 3) beep(520);
    if (s.kind === 'work' && ex.sides && !run.half && run.left <= s.secs * 500) {
      run.half = true;
      beep(700, 0.15); beep(700, 0.25, 0.2);
      $('.tip').textContent = 'Ahora, el otro lado.';
    }
    if (run.reps && run.left > 0) {
      const all = Math.floor(run.gone / run.pace), rep = all % run.reps + 1;
      if (all !== run.rep) {
        run.rep = all;
        $('.count b').textContent = rep;
        // The change of side has its own sound.
        if (rep > 1) beep(330, 0.18);
        if (rep === run.reps) beep(494, 0.25, 0.15);
      }
    }
    if (run.left <= 0) advance();
    if (!run) return;
    paint();
  }
  const t = still.matches ? 1 : phase(run.gone, run.pace ? { period: run.pace } : run.show);
  draw($('.scene .figure'), run.show, run.half ? -Math.max(t, 1e-4) : t);
  requestAnimationFrame(frame);
}

function pause() { if (run) { run.playing = false; paint(); } }
function resume() { run.playing = true; run.last = performance.now(); paint(); }
function stay() { $('dialog').close(); resume(); }

export function askQuit() {
  if (!run || $('dialog').open) return;
  pause();
  const any = run.done.length > 0;
  $('.quit p').textContent = any ? `Llevas ${count(run.done.length, 'serie hecha', 'series hechas')}.` : 'Todavía no has completado ninguna serie.';
  $('[data-p=finish]').hidden = !any;
  $('dialog').showModal();
}
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function close() {
  run = null;
  lock?.release().catch(() => {});
  lock = null;
}
function leave() {
  close();
  box.hidden = true;
  box.innerHTML = '';
  document.body.classList.remove('busy');
  onExit();
}

function finish() {
  const { workout, done, secs, level } = run;
  close();
  if (!done.length) { save({ session: null }); return leave(); }
  const log = [...store.log, { at: new Date().toISOString(), id: workout.id, secs: Math.round(secs), done }];
  const s = stats(log, store.goal);
  const fresh = trophies.filter(t => t.of(s) >= t.need && !store.won.includes(t.name));
  const saved = save({ log, session: null, won: [...store.won, ...fresh.map(t => t.name)] });
  beep(660, 0.2); beep(880, 0.4, 0.18);
  const left = store.goal - s.thisWeek;
  box.className = 'party abdomen';
  box.innerHTML = `
    <div class="confetti" aria-hidden="true">${Array.from({ length: 26 }, (_, n) =>
      `<i style="left:${Math.random() * 96}%;animation-delay:${Math.random() * 1.4}s;--c:${['#b8325e', '#fff', '#8fa3c2'][n % 3]}"></i>`).join('')}</div>
    <div class="scene">${figure(byId.talones)}</div>
    <h1 tabindex="-1">¡Entreno hecho!</h1>
    <p class="sum">${count(Math.max(1, Math.round(secs / 60)), 'minuto', 'minutos')} y ${count(done.length, 'serie', 'series')}.
      ${left > 0 ? `Te ${left === 1 ? 'falta' : 'faltan'} ${count(left, 'día', 'días')} para tu objetivo de esta semana.` : 'Has cumplido tu objetivo de esta semana.'}</p>
    ${saved ? '' : '<p role="alert">No se ha podido guardar. Libera espacio en el navegador.</p>'}
    ${fresh.length ? `<p class="won">Trofeo nuevo: ${fresh.map(t => t.name).join(', ')}.</p>` : ''}
    ${repsPicker(done.at(-1))}
    <fieldset><legend>¿Cómo ha ido?</legend>
      <button class="secondary" data-feel="1">Fácil</button>
      <button class="secondary" data-feel="0">Bien</button>
      <button class="secondary" data-feel="-1">Duro</button>
    </fieldset>
    <p class="next-level" role="status"></p>
    <button class="primary" data-p="leave">Cerrar</button>`;
  const order = Object.keys(levels);
  box.querySelectorAll('[data-feel]').forEach(b => b.addEventListener('click', () => {
    const next = order[Math.min(2, Math.max(0, order.indexOf(level) + Number(b.dataset.feel)))];
    save({ level: next });
    box.querySelectorAll('[data-feel]').forEach(o => o.setAttribute('aria-pressed', o === b));
    $('.next-level').textContent = `El próximo entreno será en nivel ${levels[next].name.toLowerCase()}.`;
  }));
  $('h1').focus();
  const host = $('.scene .figure');
  requestAnimationFrame(function hop(ms) {
    if (!host.isConnected) return;
    draw(host, jump, still.matches ? 1 : phase(ms, { period: 1300 }));
    requestAnimationFrame(hop);
  });
}

const actions = {
  quit: askQuit, stay, finish, leave,
  discard() { save({ session: null }); leave(); },
  toggle() { run.playing ? pause() : resume(); },
  next: advance,
  prev() { enter(Math.max(0, run.i - 1)); },
  swap() {
    const id = step().ex, next = swapFor(id), { left } = run;
    run.workout = { ...run.workout, list: run.workout.list.map(o => o === id ? next : o) };
    run.plan = steps(run.workout, run.level);
    enter(run.i);
    run.left = left;
    paint();
    ($('[data-p=swap]') ?? $('[data-p=toggle]')).focus();
  },
  more() { run.left += 15000; paint(); },
  sound() { save({ sound: !store.sound }); paintSound(); },
};
box.addEventListener('click', e => {
  const name = e.target.closest('[data-p]')?.dataset.p;
  if (name) actions[name]();
});
addEventListener('keydown', e => {
  if (!run || $('dialog').open || e.target.closest('select')) return;
  if (e.key === 'ArrowRight') advance();
  else if (e.key === 'ArrowLeft') actions.prev();
  else if (e.key === 'Escape') { e.preventDefault(); askQuit(); }
  else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); actions.toggle(); }
});
document.addEventListener('visibilitychange', () => {
  if (!run) return;
  if (document.hidden) pause(); else keepAwake();
});

export const play = (session, exit) => { start(session, exit); requestAnimationFrame(now => { run.last = now; frame(now); }); };
