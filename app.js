import { exercises, areas } from './exercises.js';
import { figure, draw } from './figure.js';
import { phase } from './pose.js';
import { icons } from './icons.js';
import { byId, workouts, custom, minutes, gear, levels, stats, trophies, today, target, mostReps, dayKey, monday, mainArea } from './workouts.js';
import { store, save, clean, noteReps, targetText, esc } from './store.js';
import { play, active, askQuit, bandPicker } from './player.js';

const main = document.querySelector('main');
const tabs = document.querySelector('#tabs');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const gears = { sin: 'Sin banda', con: 'Con banda' };

// The hash holds the whole view, so refresh, back and shared links keep it.
const read = () => {
  const q = new URLSearchParams(location.hash.slice(1)), pick = (key, ok) => ok(q.get(key)) ? q.get(key) : '';
  return {
    ver: pick('ver', v => ['ejercicios', 'progreso'].includes(v)),
    zona: pick('zona', v => Object.hasOwn(areas, v)),
    banda: pick('banda', v => Object.hasOwn(gears, v)),
    entreno: pick('entreno', v => v === 'medida' || workouts.some(w => w.id === v)),
    min: pick('min', v => ['10', '20', '30'].includes(v)),
    mezcla: pick('mezcla', v => /^\d{1,4}$/.test(v)),
    mes: pick('mes', v => /^\d{4}-(0[1-9]|1[0-2])$/.test(v)),
    ejercicio: pick('ejercicio', v => Object.hasOwn(byId, v)),
  };
};
const link = params => '#' + new URLSearchParams(Object.entries(params).filter(([, v]) => v));
const workoutOf = v => v.entreno === 'medida'
  ? custom({ min: Number(v.min || 20), zona: v.zona, banda: v.banda !== 'sin', seed: Number(v.mezcla || 1) })
  : workouts.find(w => w.id === v.entreno);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const options = (label, name, view, labels) => `<nav aria-label="${label}">${Object.entries(labels).map(([value, text]) =>
  `<a class="${value}" href="${link({ ...view, [name]: value })}"${view[name] === value ? ' aria-current="true"' : ''}>${text}</a>`).join('')}</nav>`;
const strip = list => `<span class="strip">${list.map(id => `<span class="${byId[id].area}">${figure(byId[id])}</span>`).join('')}</span>`;
const facts = w => `<span class="facts"><span>${minutes(w)} min</span><span>${gear(w.list).join(' y ').toLowerCase().replace(/^./, c => c.toUpperCase()) || 'Sin material'}</span></span>`;

function week(s) {
  const start = monday(new Date()), names = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  return `<ol class="week">${names.map((n, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), key = dayKey(d), did = s.days[key];
    return `<li class="${did ? `did ${mainArea(did.at(-1).done)}` : ''}"${key === dayKey(new Date()) ? ' aria-current="date"' : ''}>` +
      `<abbr title="${d.toLocaleDateString('es', { weekday: 'long' })}${did ? ', entrenado' : ''}">${n}</abbr></li>`;
  }).join('')}</ol>`;
}

function home() {
  const w = today(store.log, store.own.length > 0), s = stats(store.log, store.goal), open = store.session;
  const rest = workouts.filter(o => o !== w);
  return `
  <h1 class="brand">bandfit</h1>
  ${open ? `<section class="resume"><p>Tienes un entreno a medias.</p>
    <button class="primary" data-do="resume">Seguir</button><button class="secondary" data-do="drop">Descartar</button></section>` : ''}
  <div class="home">
    <section class="hero ${byId[w.list[0]].area}" data-hero="${w.id}">
      <div class="hero-figure">${figure(byId[w.list[0]])}</div>
      <div class="hero-text"><h2><a href="${link({ entreno: w.id })}">${w.name}</a></h2><p>${facts(w)}</p>
      <button class="${open ? 'secondary' : 'primary'}" data-do="start" data-id="${w.id}">Empezar</button></div>
    </section>
    <section class="side"><h2>Esta semana</h2>${week(s)}
      <p>${s.thisWeek >= store.goal ? 'Objetivo cumplido.' : `${s.thisWeek} de ${store.goal} días.`}
      ${s.streak > 1 ? `Llevas ${s.streak} semanas seguidas.` : ''}</p></section>
  </div>
  <section class="more"><h2>Más entrenos</h2><ul class="cards">
    ${rest.map(o => `<li><a href="${link({ entreno: o.id })}">${strip(o.list)}<b>${o.name}</b>${facts(o)}</a></li>`).join('')}
    <li><a href="${link({ entreno: 'medida' })}">${strip(custom({}).list)}<b>A tu medida</b></a></li>
  </ul></section>
  ${install()}`;
}

let installEvent;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const install = () => installed() ? '' : installEvent
  ? '<section class="install"><p>Instala bandfit para usarla sin conexión.</p><button class="secondary" data-do="install">Instalar</button></section>'
  : /iPhone|iPad/.test(navigator.userAgent)
    ? '<section class="install"><p>Para instalar bandfit, pulsa Compartir y después «Añadir a pantalla de inicio».</p></section>' : '';

function workoutPage(view) {
  const w = workoutOf(view), own = w.id === 'medida';
  return `
  <article class="workout">
    <a class="back" href="#">Volver a entrenos</a>
    <h1 tabindex="-1">${w.name}</h1>
    <p class="dose">${facts(w)}</p>
    ${own ? `<div class="top">
      ${options('Tiempo', 'min', { ...view, min: view.min || '20' }, { 10: '10 min', 20: '20 min', 30: '30 min' })}
      ${options('Zona del cuerpo', 'zona', view, { '': 'Todo', ...areas })}
      ${options('Material', 'banda', { ...view, banda: view.banda || 'con' }, gears)}
      <a class="button secondary" href="${link({ ...view, mezcla: String((Number(view.mezcla || 1) % 999) + 1) })}">Cambiar ejercicios</a></div>` : ''}
    <fieldset class="levels"><legend>Nivel</legend>${Object.entries(levels).map(([id, l]) => `
      <label><input type="radio" name="level" value="${id}"${store.level === id ? ' checked' : ''}><b>${l.name}</b><span>${l.work} s activo<br>${l.rest} s pausa</span></label>`).join('')}
    </fieldset>
    <label class="check"><input type="checkbox" data-warm${store.warm ? ' checked' : ''}>Calentar antes, 2 min más</label>
    <h2>${w.rounds > 1 ? `${w.rounds} rondas de ${w.list.length} ejercicios` : `${w.list.length} ejercicios`}</h2>
    <ul class="mats small">${w.list.map(id => mat(byId[id], view, 'h3', targetText(id))).join('')}</ul>
    <div class="go"><button class="primary" data-do="start" data-id="${w.id}">Empezar</button></div>
  </article>`;
}

const mat = (e, view, h = 'h3', goal = '') => `<li class="mat ${e.area}"><a href="${link({ ...view, ejercicio: e.id })}">${figure(e)}<${h}>${e.name}</${h}>${goal && `<span class="goal">${goal}</span>`}</a></li>`;

const library = view => `
  <h1 class="brand">Ejercicios</h1>
  <div class="top">
    ${options('Zona del cuerpo', 'zona', view, { '': 'Todo', ...areas })}
    ${options('Material', 'banda', view, { '': 'Todo', ...gears })}
  </div>
  <ul class="mats">${exercises
    .filter(e => (!view.zona || e.area === view.zona) && (!view.banda || !!e.band === (view.banda === 'con')))
    .map(e => mat(e, view, 'h2')).join('')}</ul>`;

// Every bar has its number and date, so the chart needs no axis.
function repsChart(id) {
  const list = (store.reps[id] ?? []).slice(-7), most = Math.max(...list.map(([, n]) => n));
  return list.length ? `<h2>Tus repeticiones</h2><ol class="reps">${list.map(([day, n]) => {
    const [y, m, d] = day.split('-').map(Number);
    return `<li><b>${n}</b><i style="height:${n / most * 6}rem"></i><span>${new Date(y, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</span></li>`;
  }).join('')}</ol>` : '';
}

const detail = (e, view) => `
  <article class="detail ${e.area}">
    <div class="stage"><a class="back" href="${link({ ...view, ejercicio: '' })}">${view.entreno ? 'Volver al entreno' : 'Volver a la lista'}</a>${figure(e)}
      <button class="round turn" data-do="turn" aria-label="Girar la figura">${icons.turn}</button></div>
    <div class="info">
      <h1 tabindex="-1">${e.name}</h1>
      <p class="dose">Por separado, ${e.dose}</p>

      <dl>
        <dt>Músculos</dt><dd>${e.muscles}</dd>
        <dt>Material</dt><dd>${[e.band && 'Banda elástica', e.needs].filter(Boolean).join('. ') || 'Ninguno'}</dd>
      </dl>
      ${e.hold ? '' : `<label class="picker">${e.sides ? 'Objetivo por lado' : 'Objetivo por serie'}
        <select data-target="${e.id}"><option value="">Automático, ${target(e, store.level)}</option>${Array.from({ length: mostReps(e) - 2 }, (_, i) =>
          `<option${store.targets[e.id] === i + 3 ? ' selected' : ''}>${i + 3}</option>`).join('')}</select></label>`}
      ${e.band ? bandPicker(e.id) || `<p><a href="${link({ ver: 'progreso' })}">Añade tus bandas</a> para guardar cuál usas aquí.</p>` : ''}
      <ol>${e.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <h2>Error común</h2><p>${e.mistake}</p>
      ${repsChart(e.id)}
    </div>
  </article>`;

function progressPage(view) {
  const s = stats(store.log, store.goal), now = new Date();
  const [y, m] = view.mes ? view.mes.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const first = new Date(y, m - 1, 1), blanks = (first.getDay() + 6) % 7, size = new Date(y, m, 0).getDate();
  const month = n => link({ ver: 'progreso', mes: dayKey(new Date(y, m - 1 + n, 1)).slice(0, 7) });
  const later = y * 12 + m < now.getFullYear() * 12 + now.getMonth() + 1;
  return `
  <h1 class="brand">Progreso</h1>
  <div class="progress">
    <section>
      <div class="month"><h2>${first.toLocaleDateString('es', { month: 'long', year: 'numeric' })}</h2>
        <a class="round" href="${month(-1)}" aria-label="Mes anterior">${icons.back}</a>
        ${later ? `<a class="round" href="${month(1)}" aria-label="Mes siguiente">${icons.forward}</a>` : ''}</div>
      <div class="weekdays" aria-hidden="true">${[...'LMXJVSD'].map(d => `<span>${d}</span>`).join('')}</div>
      <ol class="floor" style="--blanks:${blanks + 1}">${Array.from({ length: size }, (_, i) => {
        const did = s.days[dayKey(new Date(y, m - 1, i + 1))];
        return `<li class="${did ? `did ${mainArea(did.at(-1).done)}` : ''}">${did ? figure(byId[did.at(-1).done[0]]) : ''}<span>${i + 1}</span></li>`;
      }).join('')}</ol>
      ${s.total ? '' : '<p>Cada día que entrenas pone una pieza en este suelo.</p>'}
    </section>
    <section>
      <h2>En total</h2>
      <dl class="totals"><div><dt>Entrenos</dt><dd>${s.total}</dd></div><div><dt>Minutos</dt><dd>${s.minutes}</dd></div>
        <div><dt>Semanas seguidas</dt><dd>${s.streak}</dd></div></dl>
      <label class="picker">Objetivo semanal
        <select data-goal>${[2, 3, 4, 5].map(n => `<option value="${n}"${n === store.goal ? ' selected' : ''}>${n} días</option>`).join('')}</select></label>
      <label class="picker">Atleta
        <select data-who>${['mujer', 'hombre'].map(n => `<option value="${n}"${n === store.who ? ' selected' : ''}>${n === 'mujer' ? 'Mujer' : 'Hombre'}</option>`).join('')}</select></label>
    </section>
    <section class="wide"><h2>Trofeos</h2><ul class="trophies">${trophies.map(t => {
      const won = store.won.includes(t.name) || t.of(s) >= t.need, e = byId[t.ex];
      return `<li class="${won ? `won ${e.area}` : ''}">${figure(e)}<b>${t.name}</b><span>${won ? 'Conseguido' : `${Math.min(t.of(s), t.need)} de ${t.need}`}</span></li>`;
    }).join('')}</ul></section>
    <section><h2>Tus bandas</h2>
      ${store.own.length ? `<ul class="bands">${store.own.map(b => {
        const uses = exercises.filter(e => store.bands[e.id] === b.id).map(e => e.name);
        return `<li data-own="${b.id}"><input type="color" value="${b.color}" aria-label="Color de ${esc(b.name)}">
          <input type="text" value="${esc(b.name)}" maxlength="30" aria-label="Nombre de ${esc(b.name)}">
          <button class="round" data-do="removeBand" aria-label="Quitar ${esc(b.name)}">${icons.close}</button>
          ${uses.length ? `<p>${uses.join(', ')}</p>` : ''}</li>`;
      }).join('')}</ul>` : '<p>Añade las bandas que tienes y elige cuál usas en cada ejercicio.</p>'}
      <form class="add-band"><label>Color<input type="color" name="color" value="#b8325e"></label>
        <label>Nombre<input type="text" name="name" maxlength="30" required placeholder="Roja, 15 kg"></label>
        <button class="secondary">Añadir banda</button></form></section>
    <section><h2>Copia de seguridad</h2>
      <p>Tus datos solo están en este dispositivo.</p>
      <div class="row"><button class="secondary" data-do="export">Guardar copia</button>
      <label class="button secondary">Recuperar copia<input type="file" accept="application/json,.json" data-import></label></div>
      <p role="status" class="note"></p></section>
  </div>`;
}

let view = read(), scrolls = {}, note = '';
const screenOf = v => v.ejercicio ? `e${v.ejercicio}` : v.entreno ? `w${v.entreno}` : v.ver;
function paint() {
  const e = byId[view.ejercicio];
  main.innerHTML = e ? detail(e, view) : view.entreno ? workoutPage(view)
    : view.ver === 'ejercicios' ? library(view) : view.ver === 'progreso' ? progressPage(view) : home();
  const title = main.querySelector('h1').textContent;
  document.title = title === 'bandfit' ? title : `${title}, bandfit`;
  tabs.innerHTML = [['', 'Entrenar', 'play'], ['ejercicios', 'Ejercicios', 'mats'], ['progreso', 'Progreso', 'calendar']].map(([ver, name, icon]) =>
    `<a href="${link({ ver })}"${(view.ver === ver) ? ' aria-current="page"' : ''}>${icons[icon]}${name}</a>`).join('');
}
let playing = '';
function navigate() {
  if (active()) { if (location.hash !== playing) { history.pushState(null, '', playing || '#'); askQuit(); } return; }
  const old = screenOf(view);
  yaw.now = yaw.to = 38;
  view = read();
  const now = screenOf(view), focused = document.activeElement?.closest('nav') && document.activeElement.getAttribute('href');
  paint();
  // Filters keep the place; a new screen starts at the top, a visited one where you left it.
  if (now === old) { if (focused) main.querySelector('[aria-current=true]')?.focus({ preventScroll: true }); return; }
  scrollTo(0, view.ejercicio ? 0 : scrolls[now] ?? 0);
  main.querySelector('h1[tabindex]')?.focus({ preventScroll: true });
}

function begin(session) {
  playing = location.hash;
  play(session, () => { paint(); scrollTo(0, 0); });
}
const actions = {
  start(b) {
    const w = b.dataset.id === 'medida' ? workoutOf(view) : workouts.find(o => o.id === b.dataset.id);
    begin({ workout: { id: w.id, rounds: w.rounds, list: w.list, warm: store.warm }, level: store.level, i: 0, secs: 0, done: [] });
  },
  resume() { begin(structuredClone(store.session)); },
  turn() { yaw.to += 90; },
  drop() { save({ session: null }); paint(); },
  removeBand(b) {
    const { own: id } = b.closest('[data-own]').dataset, used = Object.values(store.bands).includes(id);
    if (used && !confirm('Esta banda está elegida en algún ejercicio. ¿Quieres quitarla?')) return;
    save({ own: store.own.filter(o => o.id !== id), bands: Object.fromEntries(Object.entries(store.bands).filter(([, o]) => o !== id)) });
    paint();
    main.querySelector('.add-band [name=name]').focus();
  },
  async install() { await installEvent.prompt(); installEvent = null; paint(); },
  export() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(store)], { type: 'application/json' }));
    a.download = `bandfit-${dayKey(new Date())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
};
main.addEventListener('click', e => {
  if (e.target.closest('a[href]')) scrolls[screenOf(view)] = scrollY;
  const b = e.target.closest('[data-do]');
  if (b) actions[b.dataset.do](b);
});
main.addEventListener('submit', e => {
  e.preventDefault();
  const form = new FormData(e.target), name = form.get('name').trim();
  if (!name) return;
  save({ own: [...store.own, { id: Date.now().toString(36), name, color: form.get('color') }] });
  paint();
  main.querySelector('.add-band [name=name]').focus();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.warm !== undefined) save({ warm: t.checked });
  if (t.name === 'level') { save({ level: t.value }); paint(); main.querySelector('[name=level]:checked').focus({ preventScroll: true }); }
  if (t.dataset.target) {
    const targets = { ...store.targets };
    if (t.value) targets[t.dataset.target] = Number(t.value); else delete targets[t.dataset.target];
    save({ targets });
  }
  if (t.dataset.goal !== undefined) { save({ goal: Number(t.value) }); paint(); main.querySelector('[data-goal]').focus(); }
  if (t.dataset.who !== undefined) { save({ who: t.value }); paint(); main.querySelector('[data-who]').focus(); }
  const own = t.closest('[data-own]');
  if (own) {
    const key = t.type === 'color' ? 'color' : 'name', value = t.value.trim();
    // An empty name would leave a band that nobody can pick.
    if (value) save({ own: store.own.map(b => b.id === own.dataset.own ? { ...b, [key]: value } : b) });
    // No repaint here: it would take the focus from the next field.
    const { name } = store.own.find(b => b.id === own.dataset.own);
    if (key === 'name') t.value = name;
    for (const [i, label] of ['Color de', 'Nombre de', 'Quitar'].entries()) own.querySelectorAll('input, button')[i].setAttribute('aria-label', `${label} ${name}`);
  }
  if (t.dataset.reps) noteReps(t.dataset.reps, Number(t.value));
  if (t.dataset.band) {
    const bands = { ...store.bands };
    if (t.value === '') delete bands[t.dataset.band]; else bands[t.dataset.band] = t.value;
    save({ bands });
  }
  if (t.dataset.import !== undefined && t.files[0]) {
    let text = 'Este archivo no es una copia de bandfit. Elige otro.';
    try {
      const raw = JSON.parse(await t.files[0].text());
      if (Array.isArray(raw?.log)) {
        const next = clean(raw), known = new Set(store.log.map(w => w.at));
        // Merge, so an old copy never deletes newer workouts.
        next.log = [...store.log, ...next.log.filter(w => !known.has(w.at))].sort((a, b) => a.at.localeCompare(b.at));
        next.own = [...store.own, ...next.own.filter(b => !store.own.some(o => o.id === b.id))];
        next.bands = { ...next.bands, ...store.bands };
        for (const id in store.reps) next.reps[id] = [...(next.reps[id] ?? []), ...store.reps[id]];
        next.reps = clean({ reps: next.reps }).reps;
        next.targets = { ...next.targets, ...store.targets };
        next.won = [...new Set([...store.won, ...next.won])];
        text = save({ log: next.log, own: next.own, bands: next.bands, reps: next.reps, targets: next.targets, won: next.won })
          ? `Copia recuperada. Tienes ${plural(store.log.length, 'entreno', 'entrenos')}.` : 'No se ha podido guardar. Libera espacio en el navegador.';
        paint();
      }
    } catch { /* The message below covers it. */ }
    main.querySelector('.note').textContent = text;
  }
});

// Drag sideways, or use the button, to see the exercise from every side.
const yaw = { now: 38, to: 38, x: null };
main.addEventListener('pointerdown', e => { if (e.target.closest('.stage .figure')) { yaw.x = e.clientX; e.target.setPointerCapture?.(e.pointerId); } });
main.addEventListener('pointermove', e => { if (yaw.x !== null) { yaw.to += (e.clientX - yaw.x) * 0.6; yaw.now = yaw.to; yaw.x = e.clientX; } });
for (const name of ['pointerup', 'pointercancel']) main.addEventListener(name, () => { yaw.x = null; });

let heroStep = -1;
function tick(ms) {
  if (!active()) {
    const ex = byId[view.ejercicio];
    if (ex) {
      yaw.now += still.matches ? yaw.to - yaw.now : (yaw.to - yaw.now) * 0.15;
      draw(main.querySelector('.stage .figure'), ex, still.matches ? 1 : phase(ms), yaw.now);
    }
    const hero = main.querySelector('[data-hero]');
    if (hero && !still.matches && hero.getBoundingClientRect().bottom > 0) {
      // Two repetitions of each exercise, then the next one.
      const w = workouts.find(o => o.id === hero.dataset.hero), n = Math.floor(ms / 6400) % w.list.length, now = byId[w.list[n]];
      if (heroStep !== n || !hero.classList.contains(now.area)) {
        heroStep = n;
        hero.className = `hero ${now.area}`;
        hero.querySelector('img').src = `img/${store.who}/${now.id}.webp`;
      }
      draw(hero.querySelector('.figure'), now, phase(ms));
    }
  }
  requestAnimationFrame(tick);
}

history.scrollRestoration = 'manual';
addEventListener('hashchange', navigate);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if (!active() && screenOf(view) === '') paint(); });
addEventListener('appinstalled', () => { installEvent = null; if (!active()) paint(); });
paint();
requestAnimationFrame(tick);
navigator.serviceWorker?.register('sw.js').catch(err => console.warn('Service worker:', err));
