// Renders img/ and the icons from the 3D models. Run it after a change in a pose: node tools/pictures.mjs
// Needs Google Chrome and playwright-core (npm i --no-save playwright-core).
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { exercises, warmups, breather } from '../exercises.js';

const root = new URL('../', import.meta.url);
const types = { js: 'text/javascript', css: 'text/css' };
const server = createServer(async (req, res) => {
  if (req.url === '/') return res.setHeader('content-type', 'text/html').end('<body>');
  try {
    const data = await readFile(new URL('.' + req.url, root));
    res.setHeader('content-type', types[req.url.split('.').pop()] ?? 'application/octet-stream').end(data);
  } catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));

const browser = await chromium.launch({ channel: 'chrome' }), page = await browser.newPage();
page.on('pageerror', err => { throw err; });
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const render = (who, id, size, color, zoom) => page.evaluate(async ([who, id, size, color, zoom]) => {
  const { exercises, warmups, breather } = await import('./exercises.js'), body = await import('./body.js');
  await body.prepare(who);
  body.draw(null, [...exercises, ...warmups, breather].find(e => e.id === id), 1, { who, size: size * 2 });
  const out = Object.assign(document.createElement('canvas'), { width: size, height: size }), c = out.getContext('2d');
  if (color) { c.fillStyle = color; c.fillRect(0, 0, size, size); }
  const s = size * zoom;
  c.imageSmoothingQuality = 'high';
  c.drawImage(body.shot(), (size - s) / 2, (size - s) * (color ? 0.86 : 0.5), s, s);
  return out.toDataURL(color ? 'image/png' : 'image/webp', 0.85).split(',')[1];
}, [who, id, size, color, zoom]);

for (const who of ['mujer', 'hombre']) {
  await mkdir(new URL(`img/${who}/`, root), { recursive: true });
  for (const e of [...exercises, ...warmups, breather]) await writeFile(new URL(`img/${who}/${e.id}.webp`, root), await render(who, e.id, 360, '', 1), 'base64');
}
for (const [file, size] of [['icon-512', 512], ['icon-192', 192], ['apple-touch-icon', 180]])
  await writeFile(new URL(`${file}.png`, root), await render('mujer', 'sentadilla', size, '#d6dce7', 1.25), 'base64');
await browser.close();
server.close();
