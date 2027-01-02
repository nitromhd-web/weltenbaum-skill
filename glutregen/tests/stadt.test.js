import test from 'node:test'; import assert from 'node:assert/strict';
import { Verkehr, SPUR } from '../src/welt/verkehr.js';
import { blockPlan, BLOCK, imWasser } from '../src/welt/plan.js';
import { neuesRad, rufe, steigAuf, steigAb, fahre, nahe } from '../src/spieler/rad.js';
import { packe, pruefe, lade, schreibe } from '../src/speicher.js';
import { stimmung } from '../src/welt/stimmung.js';
const holen = (() => { const m = new Map(); return (x, z) => { const k = x + ',' + z; if (!m.has(k)) m.set(k, blockPlan(x, z)); return m.get(k); }; })();
const box = (w) => w.a === 'z' ? [w.x - w.b, w.x + w.b, w.z - w.l, w.z + w.l] : [w.x - w.l, w.x + w.l, w.z - w.b, w.z + w.b];

test('Fahrzeuge bleiben auf der Spur, aus dem Wasser und stoßen nie zusammen', () => {
  for (const s of [3, 11, 77, 5, 901, 4242, 31337, 8]) { const v = new Verkehr(26, s), sp = { x: 2, z: 27 }; let t = 0, weg = 0;
    for (let i = 0; i < 6000; i++) { t += 1 / 30; v.takt(1 / 30, t, sp); const B = v.w.map(box);
      v.w.forEach((w, n) => { weg += w.v / 30; const q = w.a === 'z' ? w.x : w.z; assert.ok(Math.abs(Math.abs(q - w.k * BLOCK) - SPUR) < 1e-6); assert.ok(!imWasser(w.x, w.z), 'im Wasser');
        for (let m = n + 1; m < B.length; m++) { const a = B[n], b = B[m]; assert.ok(!(a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2]), `Zusammenstoß ${s} ${i}`); } }); }
    assert.ok(weg / 6000 / (1 / 30) / v.w.length > 2.5, 'der Verkehr fließt'); }
});
test('Fahrzeuge halten vor einer Person und hupen', () => {
  const v = new Verkehr(1); v.voll = true; v.w = [v.ort({ a: 'z', k: 0, r: 1, s: -45, art: 'kabine', l: 2.3, b: .97, h: 1.6, soll: 12, v: 12, steht: 0, hup: 0, brems: 0 })]; const p = { x: -2.1, z: -20, r: .35 }; let hupe = 0;
  for (let i = 0; i < 180; i++) for (const m of v.takt(1 / 30, 10, { x: 0, z: 0 }, [p])) { assert.notEqual(m.art, 'stoss'); hupe++; } assert.ok(v.w[0].v === 0 && v.w[0].s + 2.3 < p.z - .3); assert.ok(hupe > 0);
});
test('Schüsse enden an Fahrzeugen', () => { const v = new Verkehr(0); v.w = [v.ort({ a: 'z', k: 0, r: 1, s: 0, l: 2, b: 1, h: 1.6 })]; assert.ok(Math.abs(v.strahl([-2.1, 1, 10], [0, 0, -1], 50) - 8) < 1e-6); assert.equal(v.strahl([-2.1, 2.5, 10], [0, 0, -1], 50), 50); });
test('Motorrad: rufen, aufsteigen, mit Vollgas nie durch Wände, absteigen', () => {
  let r = 5; const zuf = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (const st of [[2.4, 27], [30, 5.5], [58.5, 90], [-120, 70]]) { const p = { x: st[0], z: st[1], dreh: .1, neig: 0 }, m = neuesRad(); assert.ok(rufe(m, p, holen)); m.kommt = 0; p.x = m.x + 1; p.z = m.z; assert.ok(nahe(m, p)); assert.ok(steigAuf(m, p)); let max = 0, q = 0;
    for (let i = 0; i < 4000; i++) { if (i % 40 === 0) q = zuf() * 2 - 1; fahre(m, p, .05, q, 1, true, holen); max = Math.max(max, m.v); assert.ok(!imWasser(m.x, m.z)); const cx = Math.floor(m.x / BLOCK), cz = Math.floor(m.z / BLOCK), lx = m.x - cx * BLOCK, lz = m.z - cz * BLOCK; for (const f of holen(cx, cz).fest) assert.ok(!(lx > f.x0 && lx < f.x1 && lz > f.z0 && lz < f.z1), 'in der Wand'); }
    assert.ok(max > 12); m.v = 0; assert.ok(steigAb(m, p, holen)); assert.ok(!m.auf); }
});
test('Motorrad fährt geradeaus so schnell wie angegeben und bremst', () => { const p = { x: 0, z: 0, dreh: 0 }, m = { ...neuesRad(), auf: true }; for (let i = 0; i < 120; i++) fahre(m, p, 1 / 30, 0, 1, false, holen); assert.ok(Math.abs(m.v - 22) < .5); assert.ok(!steigAb(m, p, holen), 'nicht bei voller Fahrt'); for (let i = 0; i < 40; i++) fahre(m, p, 1 / 30, 0, -1, false, holen); assert.ok(m.v <= 0); });
const lager = (d = {}) => ({ d, getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = v; }, removeItem: (k) => { delete d[k]; } });
const S = { teile: 31, implantate: { panzer: 2 }, x: 5, z: 9, dreh: 1 }, K = { waffen: [{ id: 'niet', magazin: 3, reserve: 40 }, { id: 'klinge', magazin: Infinity, reserve: 0 }], wi: 0, besiegt: new Set(['1,1,0']) };
test('Spielstand übersteht Speichern und Laden', () => { const o = lager(); assert.ok(schreibe(o, packe(S, K, 12))); const s = lade(o).stand; assert.equal(s.teile, 31); assert.equal(s.implantate.panzer, 2); assert.equal(s.waffen[0].magazin, 3); assert.equal(s.waffen[3].magazin, Infinity); assert.deepEqual(s.besiegt, ['1,1,0']); });
test('kaputter Stand fällt auf die Sicherung zurück, gesperrter Speicher stört nicht', () => {
  const o = lager(); schreibe(o, packe(S, K, 1)); schreibe(o, packe({ ...S, teile: 50 }, K, 2)); o.d['glutregen.stand'] = '{kaputt'; const r = lade(o); assert.ok(r.sicherung); assert.equal(r.stand.teile, 31); schreibe(o, packe(S, K, 3)); assert.ok(o.d['glutregen.sicherung'].includes('31'));
  const zu = { getItem() { throw new Error(); }, setItem() { throw new Error(); } }; assert.equal(lade(zu).stand, null); assert.equal(schreibe(zu, {}), false);
});
test('gefälschte Werte werden begrenzt, fremde Versionen abgelehnt', () => { const s = pruefe({ version: 1, x: 1, z: 1, teile: -5, implantate: { panzer: 99, quatsch: 3 }, waffen: [{ id: 'niet', magazin: 1e9 }], wi: 77 }); assert.equal(s.teile, 0); assert.deepEqual(s.implantate, { panzer: 3 }); assert.equal(s.waffen[0].magazin, 14); assert.equal(s.wi, 3); assert.equal(pruefe({ version: 9, x: 1, z: 1 }), null); });
test('nie Grün: Dunst und Himmel bleiben warm, blau oder violett', () => { for (let v = 0; v < 4; v++) for (let t = 0; t < 840; t += 7) { const s = stimmung(t, v); for (const c of [s.warm, s.kalt]) assert.ok(c[1] < Math.max(c[0], c[2])); assert.ok(s.regen > 0 && s.regen <= 1); } });

test('Blickfeld: vorn sichtbar, hinten und weit weg nicht, Nahes immer', async () => {
  const { imBlick } = await import('../src/kern/blick.js'), b = { x: 0, z: 0, dreh: 0 };
  assert.ok(imBlick(b, 0, -50)); assert.ok(!imBlick(b, 0, 50)); assert.ok(imBlick(b, 0, 5)); assert.ok(!imBlick(b, 0, -500)); assert.ok(imBlick(null, 0, 500)); assert.ok(imBlick(b, 40, -25)); assert.ok(imBlick({ ...b, dreh: Math.PI / 2 }, -50, 0));
});
