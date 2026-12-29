import test from 'node:test';
import assert from 'node:assert/strict';
import { WAFFEN, neueWaffe, waffenTakt, nachladen, schaden } from '../src/spieler/waffen.js';
import { strahl, sichtFrei, weg } from '../src/welt/sicht.js';
import { ARTEN, neuerGegner, denke, treffer } from '../src/gegner/hirn.js';
import { neuerHack, hackTakt, HACKS } from '../src/hacken/hacken.js';
import { IMPLANTATE, werte, ausbauen } from '../src/spieler/implantate.js';
import { blockPlan } from '../src/welt/plan.js';
import { frei } from '../src/spieler/bewegung.js';

const leer = () => ({ fest: [] });
const wand = (x, z) => ({ fest: x === 0 && z === 0 ? [{ x0: 20, z0: 10, x1: 22, z1: 40 }] : [] });
const plaene = new Map(), stadt = (x, z) => { const k = x + ',' + z; if (!plaene.has(k)) plaene.set(k, blockPlan(x, z)); return plaene.get(k); };

test('Feuerrate hängt nicht von der Bildrate ab', () => {
  for (const id of ['niet', 'schrot']) for (const fps of [30, 60, 144]) {
    const w = neueWaffe(id); w.magazin = 1e6; let n = 0; for (let i = 0; i < 10 * fps; i++) n += waffenTakt(w, 1 / fps, true);
    assert.ok(Math.abs(n - WAFFEN[id].rate * 10) <= 1, `${id} ${fps}: ${n}`);
  }
});
test('Pausen sparen keine Schüsse an', () => { const w = neueWaffe('niet'); for (let i = 0; i < 300; i++) waffenTakt(w, 1 / 60, false); assert.equal(waffenTakt(w, 1 / 60, true), 1); });
test('Nachladen nimmt nur, was da ist', () => {
  const w = neueWaffe('niet'); w.magazin = 2; w.reserve = 3; assert.ok(nachladen(w)); assert.equal(waffenTakt(w, .1, true), 0);
  for (let i = 0; i < 40; i++) waffenTakt(w, .1, false); assert.equal(w.magazin, 5); assert.equal(w.reserve, 0); assert.ok(!nachladen(w));
});
test('Kopftreffer zählen mehr, Entfernung schwächt', () => { assert.ok(schaden('niet', 10, true) > schaden('niet', 10, false) * 1.9); assert.ok(schaden('schrot', 30, false) < schaden('schrot', 4, false) * .5); });
test('Wände halten Blick und Kugeln auf', () => {
  assert.ok(Math.abs(strahl(10, 20, 1, 0, 50, wand) - 10) < 1e-6); assert.ok(!sichtFrei(10, 20, 30, 20, wand)); assert.ok(sichtFrei(10, 5, 30, 5, wand)); assert.equal(strahl(10, 20, -1, 0, 50, wand), 50);
});
test('Wegsuche geht um Häuser herum und bleibt auf freiem Boden', () => {
  const p = weg(2, 30, 30, 2, stadt); assert.ok(p.length > 3); for (const [x, z] of p) assert.ok(frei(x, z, stadt), `${x},${z}`);
  const e = p.at(-1); assert.ok(Math.hypot(e[0] - 30, e[1] - 2) < 2.5);
});
const spieler = (x, z, m = {}) => ({ x, z, laut: 0, geduckt: false, dunkel: false, ...m });
const lauf = (g, s, holen, t) => { const a = []; for (let i = 0; i < t * 30; i++) a.push(...denke(g, 1 / 30, s, holen)); return a; };
test('Gegner schießt nicht sofort und nicht durch Wände', () => {
  const g = neuerGegner('wache', 30, 20, 1); g.dreh = -Math.PI / 2; assert.equal(lauf(g, spieler(18, 20), leer, .3).length, 0); assert.ok(lauf(g, spieler(18, 20), leer, 5).some((a) => a.art === 'schuss')); assert.equal(g.zustand, 'angriff');
  const h = neuerGegner('wache', 30, 20, 2); h.dreh = -Math.PI / 2; assert.ok(!lauf(h, spieler(10, 20), wand, 3).some((a) => a.art === 'schuss'));
});
test('von hinten geduckt bleibt man unbemerkt, Lärm macht misstrauisch', () => {
  const g = neuerGegner('wache', 30, 20, 3); g.route = [[30, 20]]; g.dreh = Math.PI / 2; lauf(g, spieler(24, 20, { geduckt: true }), leer, 2); assert.equal(g.zustand, 'streife');
  lauf(g, spieler(24, 20, { laut: 40 }), leer, .2); assert.notEqual(g.zustand, 'streife');
});
test('verliert er den Spieler, sucht er und geht dann zurück', () => {
  const g = neuerGegner('wache', 30, 20, 4); g.dreh = -Math.PI / 2; lauf(g, spieler(18, 20), leer, 3); lauf(g, spieler(400, 400), leer, 6); /* erst zur letzten Stelle laufen */ assert.equal(g.zustand, 'suche'); lauf(g, spieler(400, 400), leer, 30); assert.equal(g.zustand, 'streife');
});
test('Treffer, Tod und Blendung', () => {
  const g = neuerGegner('wache', 0, 0, 5); treffer(g, 10, 5, 5); assert.equal(g.zustand, 'angriff'); g.blind = 4; assert.ok(!lauf(g, spieler(4, 0), leer, 2).some((a) => a.art === 'schuss')); treffer(g, 999, 5, 5); assert.equal(g.zustand, 'tot'); assert.deepEqual(lauf(g, spieler(4, 0), leer, 1), []); assert.equal(Object.keys(ARTEN).length, 4);
});
test('Hacken kostet Ladung, braucht Halten und lädt nach', () => {
  const h = neuerHack(), z = { id: 'a', art: 'licht' }; let f = null; for (let i = 0; i < 10; i++) f = hackTakt(h, .02, z, true) || f; assert.equal(f, null);
  for (let i = 0; i < 100 && !f; i++) f = hackTakt(h, .02, z, true); assert.equal(f, z); assert.ok(h.ladung <= h.max - HACKS.licht.kosten + .01);
  h.ladung = 0; h.sperre = false; for (let i = 0; i < 20; i++) assert.equal(hackTakt(h, .02, z, true), null); for (let i = 0; i < 6000; i++) hackTakt(h, .02, null, false); assert.equal(h.ladung, h.max);
});
test('sechs Implantate, Ausbau kostet und wirkt', () => {
  assert.equal(Object.keys(IMPLANTATE).length, 6); const s = { teile: 100, implantate: {} }, a = werte(s); assert.ok(ausbauen(s, 'panzer')); assert.ok(s.teile < 100); assert.ok(werte(s).schutz > a.schutz); s.teile = 0; assert.ok(!ausbauen(s, 'panzer'));
});
