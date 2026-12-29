// Bilder der echten Seite: node tests/bilder.mjs <zielordner>
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const { chromium } = createRequire('/')('playwright'); const ziel = process.argv[2] || '.';
const srv = spawn('npx', ['vite', 'preview', '--port', '4199', '--strictPort'], { stdio: 'ignore', detached: true }); await new Promise((r) => setTimeout(r, 2500));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const meld = [];
const orte = { pc: [[1280, 720], 3, [[2.4, 27, .1, .06], [68.5 - 11, 80, 3.5, .1], [58.2, 20, 3.5, 0], [30, 5.2, -1.3, .12]]], hoch: [[390, 844], 2, [[2.4, 27, .1, .1]]] };
try { for (const [n, [g, st, liste]] of Object.entries(orte)) {
  const p = await b.newPage({ viewport: { width: g[0], height: g[1] }, hasTouch: n === 'hoch' }); p.on('console', (m) => /error|warning/.test(m.type()) && meld.push(n + ': ' + m.text().slice(0, 900))); p.on('pageerror', (e) => meld.push(n + ' FEHLER ' + e.message));
  await p.goto('http://localhost:4199/'); await p.waitForFunction(() => window.GLUT, null, { timeout: 60000 }); await p.evaluate((s) => { GLUT.halt(); GLUT.stufe(s); }, st); await p.evaluate(() => document.querySelector('#los').click());
  let i = 0; for (const o of liste) { const info = await p.evaluate(([x, z, d, k]) => { Object.assign(GLUT.S, { x, z, dreh: d, neig: k }); GLUT.setzeUr(); GLUT.lade(true); GLUT.takt(.05); GLUT.takt(3); GLUT.zeichne(); const r = GLUT.ren.info; return { aufrufe: r.render.calls, dreiecke: r.render.triangles, geo: r.memory.geometries }; }, o); await p.waitForTimeout(900); await p.evaluate(() => GLUT.zeichne()); await p.screenshot({ path: `${ziel}/${n}${i++}.png`, timeout: 90000 }); console.log(n, i, JSON.stringify(info)); }
  await p.close(); } } finally { await b.close(); process.kill(-srv.pid); }
console.log(meld.length ? [...new Set(meld)].slice(0, 6).join('\n') : 'keine Fehler');
