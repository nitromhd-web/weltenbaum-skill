// Passanten: vier eigene Figuren mit Beinbewegung im Shader. Sie laufen die Gehwege entlang und fliehen vor Schüssen.
import * as THREE from 'three';
import { hash, mod } from '../kern/zufall.js';
import { BLOCK, viertel } from './plan.js';
import { Bau, lin } from './bauen.js';
import { huelle, oval, fase } from './formen.js';
import { imBlick } from '../kern/blick.js';
import { TYP } from './typen.js';
const I = [-1, 1, 0], ID = [-1, .6, 0], H = [-2, 0, 0], D = lin('#14161d'), G = lin('#2c303b'), L = TYP.LICHT, ST = TYP.STOFF;
const JACKEN = ['#6a2a1e', '#23324f', '#7a5a34', '#3e2f52', '#6f6a64', '#1f222b', '#592436', '#3a4660', '#8a4722'].map((c) => new THREE.Color(c));
function koerper(b, { hose = G, arm = I, weit = 1, schuh = D } = {}) {
  for (const [s, k] of [[-1, 1], [1, 2]]) { huelle(b, [oval(.08, .045, .05, s * .09, 0, 8), oval(.3, .055, .062, s * .09, 0, 8), oval(.47, .058, .066, s * .09, 0, 8), oval(.68, .078, .088, s * .09, 0, 8), oval(.88, .09, .1, s * .085, 0, 8)], hose, ST, { samen: k }); fase(b, s * .09 - .05, 0, -.09, s * .09 + .05, .1, .17, schuh, ST, .025, { samen: k }); }
  for (const [s, k] of [[-1, 3], [1, 4]]) { huelle(b, [oval(.86, .036, .04, s * .25, 0, 8), oval(1.1, .046 * weit, .05 * weit, s * .25, 0, 8), oval(1.3, .058 * weit, .062 * weit, s * .24, 0, 8), oval(1.41, .05, .055, s * .2, 0, 8)], arm, ST, { samen: k }); huelle(b, [oval(.76, .024, .034, s * .25, 0, 7), oval(.84, .034, .042, s * .25, 0, 7), oval(.88, .03, .034, s * .25, 0, 7)], H, ST, { samen: k }); }
}
const kopf = (b) => { huelle(b, [oval(1.44, .055, .06), oval(1.54, .052, .058)], H, ST, { zu: false }); huelle(b, [oval(1.5, .03, .04, 0, .02), oval(1.55, .062, .078, 0, .012), oval(1.62, .076, .094), oval(1.7, .078, .098), oval(1.76, .06, .08), oval(1.79, .02, .03)], H); fase(b, -.012, 1.6, .085, .012, 1.65, .112, H, ST, .006); };
const haar = (b, f, tief = 1.62) => huelle(b, [oval(tief, .07, .07, 0, -.035), oval(1.69, .088, .096, 0, -.018), oval(1.77, .075, .088, 0, -.01), oval(1.82, .025, .03, 0, -.01)], f);
const FIGUR = [
  (b) => { koerper(b); huelle(b, [oval(.5, .25, .22), oval(.8, .19, .15), oval(1.05, .165, .12), oval(1.3, .205, .125), oval(1.42, .16, .105), oval(1.49, .07, .07)], I); huelle(b, [oval(1.42, .1, .1), oval(1.52, .085, .09)], ID, ST, { zu: false }); kopf(b); haar(b, D, 1.5); // Schirm mit Leuchtrand
    b.kiste(.2, 1.2, .1, .222, 2.06, .122, TYP.METALL, G); const r = [oval(1.95, .68, .68, .08, .05, 12), oval(2.06, .48, .48, .08, .05, 12), oval(2.14, .2, .2, .08, .05, 12), oval(2.17, .015, .015, .08, .05, 12)]; huelle(b, r, ID, TYP.LACK, { zu: false }); huelle(b, [oval(1.94, .66, .66, .08, .05, 12), oval(2.12, .2, .2, .08, .05, 12)].map((q) => [...q].reverse()), D, ST, { zu: false }); huelle(b, [oval(1.925, .685, .685, .08, .05, 12), oval(1.955, .685, .685, .08, .05, 12)], lin('#ffcf9a'), L, { w: 1.3, zu: false }); },
  (b) => { koerper(b, { hose: I, weit: 1.15 }); huelle(b, [oval(.82, .17, .13), oval(1, .18, .13), oval(1.28, .22, .14), oval(1.42, .17, .11), oval(1.49, .08, .08)], I); for (const y of [1.0, 1.22]) huelle(b, [oval(y, .198 + (y - 1) * .09, .147), oval(y + .035, .2 + (y - 1) * .09, .149)], lin('#ffb04a'), L, { w: .7, zu: false }); kopf(b); // Hafenarbeiter mit Helm und Kiste
    huelle(b, [oval(1.69, .115, .135), oval(1.72, .105, .12), oval(1.8, .085, .1), oval(1.85, .03, .035)], lin('#b06a22'), TYP.LACK); fase(b, -.03, 1.73, .1, .03, 1.79, .15, lin('#ffe2b8'), L, .01, { w: 3 }); fase(b, -.22, .98, -.46, .22, 1.44, -.14, lin('#4a3626'), ST, .03); fase(b, -.23, 1.16, -.47, .23, 1.2, -.13, D, ST, .005); },
  (b) => { koerper(b, { hose: D, weit: 1.3, schuh: lin('#8f8a82') }); huelle(b, [oval(.9, .17, .13), oval(.97, .205, .155), oval(1.25, .235, .155), oval(1.42, .17, .12), oval(1.5, .09, .09)], I); huelle(b, [oval(1.5, .08, .09), oval(1.58, .115, .13), oval(1.7, .125, .145), oval(1.8, .095, .115), oval(1.85, .03, .04)], ID, TYP.LACK); fase(b, -.095, 1.61, .09, .095, 1.7, .155, lin('#a884ff'), L, .03, { w: 1.2 }); // Kurier mit Leuchttasche
    fase(b, -.24, .9, -.5, .24, 1.42, -.15, D, ST, .03); b.kiste(-.2, 1.0, -.512, .2, 1.33, -.5, L, lin('#ff6a4d'), 0, .8); b.kiste(-.14, 1.08, -.516, .14, 1.12, -.512, L, lin('#ffe2b8'), 0, 1.5); },
  (b) => { koerper(b, { hose: D }); huelle(b, [oval(.28, .27, .25, 0, -.02), oval(.7, .2, .16), oval(1.05, .165, .12), oval(1.3, .215, .13), oval(1.42, .18, .12), oval(1.49, .1, .09)], I); huelle(b, [oval(1.4, .15, .13, 0, -.01), oval(1.6, .16, .15, 0, -.03)], ID, ST, { zu: false }); huelle(b, [oval(1.57, .14, .13, 0, -.03), oval(1.585, .14, .13, 0, -.03)], lin('#5aa0ff'), L, { w: 1.3, zu: false }); kopf(b); // Kragenmantel mit Hut
    huelle(b, [oval(1.735, .25, .26), oval(1.75, .25, .26), oval(1.765, .11, .125), oval(1.87, .095, .11), oval(1.89, .05, .06)], D); huelle(b, [oval(1.77, .113, .128), oval(1.795, .11, .125)], lin('#ff6a4d'), L, { w: .7, zu: false }); fase(b, .2, .5, -.14, .3, .74, .2, lin('#3a2a1e'), ST, .02, { samen: 4 }); },
];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), O = new THREE.Vector3(), S3 = new THREE.Vector3(), HOCH = new THREE.Vector3(0, 1, 0);
export class Leute {
  constructor(scn, stoff, n = 52) {
    this.w = Array.from({ length: n }, (_, i) => ({ i, art: i % 4, t: hash(i, 1) * 212, v: .95 + hash(i, 2) * .6, r: hash(i, 3) < .5 ? -1 : 1, g: .94 + hash(i, 4) * .12, a: 5.2 + hash(i, 5) * .75, bx: i % 3 - 1, bz: Math.floor(i / 3) % 3 - 1, ph: hash(i, 6) * 6, angst: 0, tempo: 1, dreh: 0, steh: 0 }));
    this.n = FIGUR.map((f) => { const b = new Bau(); f(b); const g = b.netz(), m = new THREE.InstancedMesh(g, stoff, Math.ceil(n / 4)); m.gang = new THREE.InstancedBufferAttribute(new Float32Array(Math.ceil(n / 4) * 4), 4); g.setAttribute('gang', m.gang); m.setColorAt(0, JACKEN[0]); m.frustumCulled = false; scn.add(m); return m; });
  }
  erschrecke(x, z, weit = 42) { for (const p of this.w) if (Math.hypot(p.x - x, p.z - z) < weit) { if (!p.angst) { const a = this.ort(p, 1), b = this.ort(p, -1); p.r = Math.hypot(a[0] - x, a[1] - z) > Math.hypot(b[0] - x, b[1] - z) ? 1 : -1; } p.angst = 5 + hash(p.i, 8) * 3; } }
  ort(p, vor = 0) { const len = BLOCK - 2 * p.a, t = mod(p.t + vor, len * 4), s = Math.floor(t / len), u = t - s * len, q = s === 0 ? [p.a + u, p.a] : s === 1 ? [BLOCK - p.a, p.a + u] : s === 2 ? [BLOCK - p.a - u, BLOCK - p.a] : [p.a, BLOCK - p.a - u]; return [p.bx * BLOCK + q[0], p.bz * BLOCK + q[1], [Math.PI / 2, 0, -Math.PI / 2, Math.PI][s]]; }
  takt(dt, sp, ur, blick = null) {
    const cx = Math.floor(sp.x / BLOCK), cz = Math.floor(sp.z / BLOCK), z = [0, 0, 0, 0];
    for (const p of this.w) {
      if (p.bx < cx - 1) p.bx += 3; if (p.bx > cx + 1) p.bx -= 3; if (p.bz < cz - 1) p.bz += 3; if (p.bz > cz + 1) p.bz -= 3; p.angst = Math.max(0, p.angst - dt);
      const vor = this.ort(p, p.r * 1.1), eng = !p.angst && Math.hypot(vor[0] - sp.x, vor[1] - sp.z) < .9; p.tempo += ((eng ? 0 : p.angst ? 3.1 : 1) - p.tempo) * Math.min(1, dt * 5); if (eng && (p.steh += dt) > 1.4) { p.r = -p.r; p.steh = 0; } const w = p.v * p.tempo * dt; p.t += p.r * w; p.ph += w * 4.4 / (p.angst ? 1.7 : 1);
      const [x, y, d0] = this.ort(p); p.x = x; p.z = y; const d = d0 + (p.r < 0 ? Math.PI : 0); let u = mod(d - p.dreh + Math.PI, 6.28319) - Math.PI; p.dreh += u * Math.min(1, dt * 7);
      if (!imBlick(blick, x, y, 6, 110) || (viertel(p.bx, p.bz) !== 1 && hash(p.i, 9) < .45) || Math.hypot(x - sp.x, y - sp.z) < .55) continue; const m = this.n[p.art], i = z[p.art]++, am = Math.min(1, p.tempo) * (p.angst ? .95 : .5);
      O.set(x - ur.x * BLOCK, Math.abs(Math.cos(p.ph)) * .03 * Math.min(1, p.tempo), y - ur.z * BLOCK); m.setMatrixAt(i, M.compose(O, Q.setFromAxisAngle(HOCH, p.dreh), S3.setScalar(p.g))); m.setColorAt(i, JACKEN[Math.floor(hash(p.i, 10) * 9)]); m.gang.setXYZW(i, mod(p.ph, 6.28319), am, hash(p.i, 11), p.angst ? 1 : .1);
    }
    this.n.forEach((m, k) => { m.count = z[k]; m.visible = z[k] > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.gang.needsUpdate = true; });
  }
}
