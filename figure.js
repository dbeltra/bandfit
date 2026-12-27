import { store, bandOf } from './store.js';

// Lists use saved pictures. The live 3D figure loads after them and replaces one picture at a time.
export const figure = ex => `<span class="figure"><img src="img/${store.who}/${ex.id}.webp" alt="" width="360" height="360" decoding="async"></span>`;

let body;
import('./body.js').then(m => { body = m; m.prepare(store.who); }, err => console.warn('3D:', err.message));
export const draw = (host, ex, t, yaw) => { if (host) body?.draw(host, ex, t, { who: store.who, yaw, color: bandOf(ex.id)?.color }); };
