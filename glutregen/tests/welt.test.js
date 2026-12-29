import test from 'node:test';
import assert from 'node:assert/strict';
import { blockPlan, BLOCK, STRASSE, istKanal, imWasser, viertel } from '../src/welt/plan.js';
import { bewege } from '../src/spieler/bewegung.js';

const holen = (() => { const m = new Map(); return (x, z) => { const k = x + ',' + z; if (!m.has(k)) m.set(k, blockPlan(x, z)); return m.get(k); }; })();

test('gleicher Ort ergibt immer denselben Block', () => {
  for (const [x, z] of [[0, 0], [-7, 12], [300, -41]]) assert.deepEqual(blockPlan(x, z), blockPlan(x, z));
});
test('Häuser lassen die Straßen frei', () => {
  for (let x = -12; x < 12; x++) for (let z = -12; z < 12; z++) for (const h of holen(x, z).haeuser) {
    assert.ok(h.x0 >= STRASSE && h.z0 >= STRASSE && h.x1 <= BLOCK - STRASSE && h.z1 <= BLOCK - STRASSE);
    assert.ok(h.x1 > h.x0 && h.z1 > h.z0 && h.h > 2);
  }
});
test('alle vier Viertel kommen vor', () => {
  const s = new Set(); for (let x = -12; x < 12; x++) for (let z = -12; z < 12; z++) s.add(viertel(x, z));
  assert.equal(s.size, 4);
});
test('Kanal hat an Kreuzungen Brücken', () => {
  assert.ok(istKanal(1) && istKanal(-4));
  assert.ok(imWasser(64, 32)); assert.ok(!imWasser(64, 64)); assert.ok(!imWasser(0, 32));
});
test('niemand läuft durch Wände oder ins Wasser, auch nicht mit großen Schritten', () => {
  let r = 7; const zuf = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const p = { x: 2, z: 20 };
  for (let i = 0; i < 6000; i++) {
    const w = zuf() * 6.283, l = zuf() * 4;
    bewege(p, Math.cos(w) * l, Math.sin(w) * l, holen);
    assert.ok(!imWasser(p.x, p.z), `im Wasser ${p.x},${p.z}`);
    const cx = Math.floor(p.x / BLOCK), cz = Math.floor(p.z / BLOCK), lx = p.x - cx * BLOCK, lz = p.z - cz * BLOCK;
    for (const f of holen(cx, cz).fest) assert.ok(!(lx > f.x0 && lx < f.x1 && lz > f.z0 && lz < f.z1), `in Wand ${p.x},${p.z}`);
  }
});
test('an einer Wand gleitet man entlang', () => {
  const p = { x: 6.4, z: 30 }; bewege(p, 1, 1, holen);
  assert.ok(p.z > 30.5);
});
