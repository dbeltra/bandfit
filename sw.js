// Network first with a short limit, then the saved copy. New versions arrive without a version number.
// ponytail: a slow network just after a release can mix old and new files; a reload fixes it. Use a versioned cache if it matters.
const CACHE = 'bandfit';
const EXERCISES = `sentadilla zancada puente talones sentadilla-banda curl-femoral flexion flexion-inclinada flexion-banda press-pecho superman remo-sentado
  remo-inclinado jalon fondos pica curl-biceps patada-triceps extension-triceps press-hombros plancha encogimiento elevacion-piernas encogimiento-banda
  marcha talones-gluteo brazos-arriba inclinacion descanso`.split(/\s+/);
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'player.js', 'workouts.js', 'store.js', 'icons.js', 'figure.js', 'pose.js',
  'body.js', 'three.js', 'mujer.glb', 'hombre.glb', 'exercises.js', 'rubik.woff2', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'apple-touch-icon.png', ...EXERCISES.flatMap(id => [`img/mujer/${id}.webp`, `img/hombre/${id}.webp`])];

addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => skipWaiting()));
});
addEventListener('activate', e => e.waitUntil(clients.claim()));

addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(registration.scope)) return;
  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request.url, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.match(e.request.url, { ignoreSearch: true });
    if (!saved) return fresh;
    const slow = new Promise(done => setTimeout(done, 2000, saved));
    return Promise.race([fresh.then(r => r.ok ? r : saved).catch(() => saved), slow]);
  })());
});
