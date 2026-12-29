// Echte Finger im echten Browser: laufen, umsehen, Wand, weite Strecke.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import assert from 'node:assert/strict';
const { chromium, devices } = createRequire('/')('playwright');
const srv = spawn('npx', ['vite', 'preview', '--port', '4198', '--strictPort'], { stdio: 'ignore', detached: true }); await new Promise((r) => setTimeout(r, 2500));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try { for (const g of ['Pixel 7', 'Pixel 7 landscape']) {
  const p = await (await b.newContext(devices[g])).newPage(), fehler = []; p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await p.goto('http://localhost:4198/'); await p.waitForFunction(() => window.GLUT); await p.evaluate(() => { GLUT.halt(); GLUT.stufe(0); }); await p.locator('#los').tap();
  const { width: w, height: h } = p.viewportSize(), c = await p.context().newCDPSession(p), t = (type, ...pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const ort = () => p.evaluate(() => ({ x: GLUT.S.x, z: GLUT.S.z, d: GLUT.S.dreh })), lauf = (n) => p.evaluate((k) => { for (let i = 0; i < k; i++) GLUT.takt(.033); }, n); // Browser liefern Bewegungen erst mit dem nächsten Bild aus
  const bild = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const a = await ort();
  await t('touchStart', [w * .2, h * .7, 1]); await t('touchMove', [w * .2, h * .7 - 60, 1]); await t('touchStart', [w * .2, h * .7 - 60, 1], [w * .8, h * .5, 2]); await lauf(30); const m = await ort(); assert.ok(a.z - m.z > 2, 'läuft vorwärts');
  await t('touchMove', [w * .2, h * .7 - 60, 1], [w * .8 - 40, h * .5, 2]); await bild(); await lauf(5); const n = await ort(); assert.ok(n.d > m.d + .1, 'schaut um, während man läuft'); await t('touchEnd'); await lauf(2); const e = await ort(); await lauf(20); const e2 = await ort(); assert.ok(Math.hypot(e.x - e2.x, e.z - e2.z) < 1e-6, 'bleibt beim Loslassen stehen');
  await p.locator('#stufe').tap(); await p.waitForFunction(() => /Mittel/.test(document.querySelector('#stufe').textContent), null, { timeout: 5000 });
  const sp = await p.evaluate(() => { const r = []; for (let i = 0; i < 90; i++) { GLUT.S.x += 40; GLUT.takt(.03); GLUT.lade(true); if (i % 30 === 29) { GLUT.zeichne(); r.push(GLUT.ren.info.memory.geometries); } } return r; }); assert.ok(sp[2] < sp[0] * 1.3, 'Speicher wächst nicht: ' + sp);
  assert.deepEqual(fehler, []); console.log(g, 'gut, Netze im Speicher nach je 1,2 km:', sp.join(' ')); await p.close();
} } finally { await b.close(); process.kill(-srv.pid); }
