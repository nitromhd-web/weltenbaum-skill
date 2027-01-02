// Verbindet Gegner, Waffen, Hacks und Implantate mit der Welt.
import * as THREE from 'three';
import { BLOCK, viertel } from './welt/plan.js';
import { hash, mod } from './kern/zufall.js';
import { kameraOrt } from './welt/bauen.js';
import { strahl, sichtFrei } from './welt/sicht.js';
import { U } from './welt/stoffe.js';
import { ARTEN, neuerGegner, denke, treffer } from './gegner/hirn.js';
import { GegnerBild } from './gegner/bild.js';
import { WAFFEN, REIHE, neueWaffe, waffenTakt, nachladen, schaden } from './spieler/waffen.js';
import { werte } from './spieler/implantate.js';
import { HACKS, neuerHack, hackTakt } from './hacken/hacken.js';
import { Hand } from './spieler/hand.js';
import { TON } from './ton.js';

export const START = { x: 5.1, z: 27 }, MISCH = [['laeufer', 'laeufer', 'schwerer'], ['wache', 'laeufer'], ['wache', 'drohne', 'wache'], ['laeufer', 'laeufer', 'schwerer', 'drohne']], DICHTE = [.5, .3, .6, .75];
export class Kampf {
  constructor(S, scn, stoff, plan, ur) {
    Object.assign(this, { S, plan, ur }); S.leben = 100; S.teile = 0; S.implantate = {}; S.geduckt = false; S.tot = 0;
    this.gegner = []; this.bereit = new Set(); this.besiegt = new Set(); this.bild = new GegnerBild(scn, stoff); this.hand = new Hand(stoff); this.waffen = REIHE.map(neueWaffe); this.wi = 0; this.hand.wechsel('niet'); this.hack = neuerHack(); this.aus = []; this.zeit = { rest: 0, pause: 0 }; this.ruhe = 9; this.laut = 0; this.blitz = 0; this.rueck = 0; this.kamera = null; this.meld = []; this.marke = 0; this.hackZiel = null; this.zaehler = 0; this.funkenBau(scn);
  }
  get w() { return this.waffen[this.wi]; }
  funkenBau(scn) {
    const n = this.N = 260, g = new THREE.BufferGeometry(); this.fp = new Float32Array(n * 3); this.ff = new Float32Array(n * 4); this.fv = new Float32Array(n * 3); this.fl = new Float32Array(n); this.fi = 0; g.setAttribute('position', new THREE.BufferAttribute(this.fp, 3)); g.setAttribute('farbe', new THREE.BufferAttribute(this.ff, 4));
    const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'in vec4 farbe; out vec4 f; uniform vec2 uAufl; void main(){ f=farbe; vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=farbe.a>0.?clamp(uAufl.y*.05*(.4+farbe.a)/-p.z,1.5,40.):0.; }', fragmentShader: 'precision highp float; in vec4 f; out vec4 aus; void main(){ float r=length(gl_PointCoord-.5)*2.; aus=vec4(f.rgb*f.a*pow(max(0.,1.-r),2.)*3.,1.); }' });
    this.funken = new THREE.Points(g, mat); this.funken.frustumCulled = false; this.funken.renderOrder = 11; scn.add(this.funken);
    const l = this.lg = new THREE.BufferGeometry(); this.lp = new Float32Array(20 * 6); this.lf = new Float32Array(20 * 8); this.ll = new Float32Array(20); this.li = 0; l.setAttribute('position', new THREE.BufferAttribute(this.lp, 3)); l.setAttribute('farbe', new THREE.BufferAttribute(this.lf, 4));
    this.spur = new THREE.LineSegments(l, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'in vec4 farbe; out vec4 f; void main(){ f=farbe; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'precision highp float; in vec4 f; out vec4 aus; void main(){ aus=vec4(f.rgb*f.a*2.5,1.); }' })); this.spur.frustumCulled = false; this.spur.renderOrder = 11; scn.add(this.spur);
  }
  spruehe(x, y, z, n, f, kraft = 3) { for (let k = 0; k < n; k++) { const i = this.fi = (this.fi + 1) % this.N; this.fp.set([x, y, z], i * 3); this.fv.set([(Math.random() - .5) * kraft * 2, Math.random() * kraft, (Math.random() - .5) * kraft * 2], i * 3); this.ff.set([...f, 1], i * 4); this.fl[i] = .3 + Math.random() * .4; } }
  linie(a, b, f) { const i = this.li = (this.li + 1) % 20; this.lp.set([...a, ...b], i * 6); this.lf.set([...f, .05, ...f, 1], i * 8); this.ll[i] = .09; }
  verschiebe(dx, dz) { for (let i = 0; i < this.N; i++) { this.fp[i * 3] += dx; this.fp[i * 3 + 2] += dz; } this.ll.fill(0); this.setzeAus(); }
  setzeAus() { U.uAus.value.forEach((v, i) => { const l = this.aus[i]; if (l) v.set(l.x - this.ur.x * BLOCK, l.z - this.ur.z * BLOCK, 0, 1); else v.w = 0; }); }
  bevoelkere() {
    const { S } = this, cx = Math.floor(S.x / BLOCK), cz = Math.floor(S.z / BLOCK); this.gegner = this.gegner.filter((g) => Math.max(Math.abs(g.bx - cx), Math.abs(g.bz - cz)) <= 2 || (g.zustand === 'angriff' && Math.hypot(g.x - S.x, g.z - S.z) < 90)); const da = new Set(this.gegner.map((g) => g.id));
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) { const v = viertel(i, j); if (hash(i, j, 500) > DICHTE[v]) continue; const n = 1 + Math.floor(hash(i, j, 501) * (v === 1 ? 2 : 3));
      for (let k = 0; k < n; k++) { const id = `${i},${j},${k}`; if (da.has(id) || this.besiegt.has(id) || this.gegner.length >= 20) continue; const E = 6.05, F = BLOCK - E, e = [[E, E], [F, E], [F, F], [E, F]], s = Math.floor(hash(i, j, 510 + k) * 4), [ex, ez] = e[s], x = i * BLOCK + ex, z = j * BLOCK + ez; if (Math.hypot(x - S.x, z - S.z) < 20 || Math.hypot(x - START.x, z - START.z) < 24) continue;
        const g = neuerGegner(MISCH[v][Math.floor(hash(i, j, 520 + k) * MISCH[v].length)], x, z, Math.floor(hash(i, j, 530 + k) * 1000)); Object.assign(g, { id, bx: i, bz: j, uhr2: 0, gang: 0, markiert: 0 }); g.route = [0, 1, 2, 3].map((q) => { const [a, b] = e[(s + (hash(i, j, 540 + k) < .5 ? q : 4 - q)) % 4]; return [i * BLOCK + a, j * BLOCK + b]; }); g.ri = 1; this.gegner.push(g); } }
  }
  richtung(streu = 0) { const a = this.S.dreh, n = this.S.neig, r = Math.sqrt(Math.random()) * streu, t = Math.random() * 6.283; const y = a + Math.cos(t) * r, p = n + Math.sin(t) * r; return [-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)]; }
  auge() { return [this.S.x, this.S.auge || 1.68, this.S.z]; }
  mitte(g) { return g.art === 'drohne' ? 3 : g.art === 'schwerer' ? 1.45 : 1.2; }
  anvisiert(grad, weite) { const [x, y, z] = this.auge(), d = this.richtung(); let best = null, bw = grad; for (const g of this.gegner) { if (g.zustand === 'tot') continue; const v = [g.x - x, this.mitte(g) - y, g.z - z], l = Math.hypot(...v); if (l > weite) continue; const w = Math.acos(Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l)); if (w < bw && sichtFrei(x, z, g.x, g.z, this.plan)) { bw = w; best = g; } } return best; }
  schuss(touch) {
    const { S, w } = this, d = WAFFEN[w.id], [x, y, z] = this.auge(), W = werte(S), hilfe = touch && this.anvisiert(d.nahkampf ? .5 : .075, d.fern + 5); let hin = null; TON[w.id](); this.laut = d.laut; if (!d.nahkampf) this.knall = true; this.lautUhr = .15; this.hand.rueck = d.rueck * 1.4; if (d.nahkampf) this.hand.hieb = 1; else this.blitz = 1;
    if (hilfe) { const v = [hilfe.x - x, this.mitte(hilfe) - y, hilfe.z - z], l = Math.hypot(...v); hin = [v[0] / l, v[1] / l, v[2] / l]; } let getroffen = false, kopf = false; const summe = new Map();
    for (let k = 0; k < d.kugeln; k++) { let r = this.richtung(d.streu * (this.zielt ? .4 : 1) * (S.geduckt ? .8 : 1)); if (hin) { const o = this.richtung(); r = r.map((c, i) => c - o[i] + hin[i]); }
      const h = Math.hypot(r[0], r[2]) || 1e-6; let max = strahl(x, z, r[0] / h, r[2] / h, 120, this.plan) / h; if (r[1] < 0) max = Math.min(max, -y / r[1]); if (this.verkehr) max = this.verkehr.strahl([x, y, z], r, max); if (d.nahkampf) max = Math.min(max, d.fern); let ziel = null, kp = false;
      for (const g of this.gegner) { if (g.zustand === 'tot') continue; const gr = g.art === 'schwerer' ? 1.25 : 1, dr = g.art === 'drohne', t = ((g.x - x) * r[0] + (g.z - z) * r[2]) / (h * h); if (t < 0 || t > max) continue; const q = Math.hypot(x + r[0] * t - g.x, z + r[2] * t - g.z), hy = y + r[1] * t, br = d.nahkampf ? .9 : .32 * gr; if (dr ? Math.hypot(q, hy - 3) < (d.nahkampf ? 1.4 : .5) : q < br && hy > 0 && hy < 1.9 * gr) { max = t; ziel = g; kp = !dr && !d.nahkampf && hy > 1.52 * gr && q < .2 * gr; } }
      const e = [x + r[0] * max, y + r[1] * max, z + r[2] * max], ox = this.ur.x * BLOCK, oz = this.ur.z * BLOCK, s = Math.sin(S.dreh), c = Math.cos(S.dreh);
      if (ziel) { const heim = d.nahkampf && ziel.zustand !== 'angriff' ? 4 : 1; summe.set(ziel, (summe.get(ziel) || 0) + schaden(w.id, max, kp) * heim); getroffen = true; kopf ||= kp; this.spruehe(e[0] - ox, e[1], e[2] - oz, 5, [1, .45, .2], 2.4); } else if (max < 119 && !d.nahkampf) this.spruehe(e[0] - ox - r[0] * .05, e[1] + .02, e[2] - oz - r[2] * .05, 4, [1, .75, .45], 2);
      if (!d.nahkampf && k % 3 === 0) this.linie([x - ox + c * .16 - s * .6, y - .13, z - oz - s * .16 - c * .6], [e[0] - ox, e[1], e[2] - oz], w.id === 'harpune' ? [.66, .52, 1] : [1, .7, .35]); }
    for (const [g, n] of summe) if (treffer(g, n, S.x, S.z)) this.gefallen(g); if (getroffen) { this.marke = kopf ? 1.4 : 1; TON.treffer(); }
    this.rueck += d.rueck * W.ruhe; 
  }
  gefallen(g) { this.besiegt.add(g.id); this.zaehler++; g.uhr2 = 0; g.beute = ARTEN[g.art].teile; }
  wechsel() { if (this.w.ladung) this.w.ladung = 0; this.wi = (this.wi + 1) % this.waffen.length; this.hand.wechsel(this.w.id); TON.laden(); }
  dehne() { if (this.zeit.pause > 0 || this.S.tot) return; this.zeit.rest = werte(this.S).zeit; this.zeit.pause = 14; TON.hack(); }
  hackSuche() {
    const [x, y, z] = this.auge(), d = this.richtung(); let best = null, bw = .16; const pruef = (id, art, a, b, c, g) => { const v = [a - x, b - y, c - z], l = Math.hypot(...v); if (l > 42 || l < .5) return; const w = Math.acos(Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l)); if (w < bw && sichtFrei(x, z, a, c, this.plan)) { bw = w; best = { id, art, x: a, y: b, z: c, g }; } };
    for (const g of this.gegner) if (g.zustand !== 'tot' && g.blind <= 0) pruef('g' + g.id, 'gegner', g.x, this.mitte(g), g.z, g); const cx = Math.floor(x / BLOCK), cz = Math.floor(z / BLOCK);
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) { const k = kameraOrt(this.plan(i, j)); if (k) pruef(`k${i},${j}`, 'kamera', i * BLOCK + k[0], k[1], j * BLOCK + k[2]); for (const t of [16, 48]) for (const [a, b] of [[4.6, t], [BLOCK - 4.6, t], [t, 4.6], [t, BLOCK - 4.6]]) { const X = i * BLOCK + a, Z = j * BLOCK + b; if (!this.aus.some((l) => l.x === X && l.z === Z)) pruef(`l${X},${Z}`, 'licht', X, 6.1, Z); } } return best;
  }
  wirke(z) { TON.hack(); this.spruehe(z.x - this.ur.x * BLOCK, z.y, z.z - this.ur.z * BLOCK, 10, [.66, .52, 1], 2); if (z.art === 'licht') { this.aus.push({ x: z.x, z: z.z, rest: 45 }); if (this.aus.length > 8) this.aus.shift(); this.setzeAus(); } else if (z.art === 'gegner') { z.g.blind = 6; z.g.markiert = 12; } else { this.kamera = { x: z.x + .35, y: z.y - .1, z: z.z + .5, rest: 9 }; for (const g of this.gegner) if (Math.hypot(g.x - z.x, g.z - z.z) < 60) g.markiert = 16; } }
  dunkel() { const { S } = this; for (const t of [0, 1]) { const q = t ? S.z : S.x, l = t ? S.x : S.z, m = mod(q + 32, 64) - 32, a = q - m + (m < 0 ? -4.6 : 4.6), b = Math.floor(l / 32) * 32 + 16; if (Math.hypot(q - a, l - b) < 9 && !this.aus.some((o) => Math.abs((t ? o.z : o.x) - a) < .1 && Math.abs((t ? o.x : o.z) - b) < .1)) return false; } return true; }
  verletze(n) { const { S } = this; if (S.tot) return; S.leben -= n * (1 - werte(S).schutz); this.ruhe = 0; this.schmerz = 1; TON.aua(); if (S.leben <= 0) { S.leben = 0; S.tot = 2.6; this.kamera = null; } }
  auferstehe() { const { S } = this; Object.assign(S, START, { leben: 100, tot: 0, dreh: .1, neig: .06, geduckt: false }); this.gegner = []; this.w.ladung = 0; for (const w of this.waffen) if (w.id !== 'klinge') w.reserve = Math.max(w.reserve, WAFFEN[w.id].magazin); }
  takt(roh, E, bew) {
    const { S } = this, W = werte(S); this.zeit.pause = Math.max(0, this.zeit.pause - roh); this.zeit.rest = Math.max(0, this.zeit.rest - roh); const dt = roh * (this.zeit.rest > 0 ? .28 : 1);
    if (S.tot) { S.tot -= roh; if (S.tot <= 0) this.auferstehe(); } this.ruhe += roh; if (this.ruhe > 5 && !S.tot) S.leben = Math.min(100, S.leben + roh * 14); this.schmerz = Math.max(0, (this.schmerz || 0) - roh * 1.8); this.marke = Math.max(0, this.marke - roh * 5); this.zielt = E.zielt && !this.kamera;
    if (Math.random() < roh * 2 || !this.gegner.length) this.bevoelkere(); this.hack.max = W.ladung; if (!this.hackZiel || (this.hackUhr = (this.hackUhr || 0) + roh) > .12) { this.hackUhr = 0; this.hackZiel = this.kamera || S.tot ? null : this.hackSuche(); }
    if (this.kamera) { this.kamera.rest -= roh; if (this.kamera.rest <= 0 || (E.hack && !this.hackAlt && this.kamera.rest < 8.5)) { this.kamera = null; this.hack.sperre = true; } } const f = hackTakt(this.hack, roh, this.hackZiel, E.hack && !S.tot); if (f) this.wirke(f); this.hackAlt = E.hack;
    this.w.uhr += 0; const n = waffenTakt(this.w, roh * (this.w.ladung > 0 ? W.laden : 1), E.feuer && !S.tot && !this.kamera); for (let i = 0; i < n; i++) this.schuss(E.touch);
    this.lautUhr = (this.lautUhr || 0) - roh; if (this.lautUhr <= 0) this.laut = bew > 4.6 ? 15 * W.leise : bew > .4 && !S.geduckt ? 6 * W.leise : 0;
    const s = { x: S.x, z: S.z, laut: this.laut, geduckt: S.geduckt, dunkel: this.dunkel(), tot: S.tot > 0 || !S.los }, ox = this.ur.x * BLOCK, oz = this.ur.z * BLOCK; this.entdeckt = 0; this.wach = null;
    for (const g of this.gegner) { g.uhr2 += dt; g.gang += g.tempo * dt * 2.3; g.markiert = Math.max(0, g.markiert - roh); const w = Math.hypot(g.x - S.x, g.z - S.z);
      if (g.zustand === 'tot') { if (g.beute && w < 1.7) { S.teile += g.beute; this.meld.push(`+${g.beute} Bauteile`); g.beute = 0; const a = this.waffen[Math.floor(Math.random() * 3)]; a.reserve += Math.ceil(WAFFEN[a.id].magazin * .7); TON.beute(); } else if (g.beute && Math.random() < roh * 6) this.spruehe(g.x - ox, .3, g.z - oz, 1, [1, .7, .3], .8); continue; } if (w > 95) continue;
      for (const a of denke(g, dt, s, this.plan)) if (a.art === 'alarm') { for (const h of this.gegner) if (h !== g && h.zustand === 'streife' && Math.hypot(h.x - g.x, h.z - g.z) < 26) { h.ziel = [S.x, S.z]; h.gewahr = .6; h.zustand = 'verdacht'; h.uhr = 0; } }
        else { TON.feind(w); const y = this.mitte(g) + .15, t = Math.random() < a.trifft, m = t ? 0 : (Math.random() < .5 ? -1 : 1) * (.6 + Math.random()); this.linie([g.x - ox + Math.sin(g.dreh) * .8, y, g.z - oz + Math.cos(g.dreh) * .8], [S.x - ox + m, (S.auge || 1.6) - .15, S.z - oz + m], [1, .4, .3]); if (t) { this.verletze(a.schaden); this.von = g; } }
      if (g.gewahr > this.entdeckt && g.zustand !== 'tot') { this.entdeckt = g.gewahr; this.wach = g; } }
    if (this.aus.length) { const l = this.aus.length; this.aus.forEach((o) => { o.rest -= roh; }); this.aus = this.aus.filter((o) => o.rest > 0); if (l !== this.aus.length) this.setzeAus(); }
    for (let i = 0; i < this.N; i++) { if (this.fl[i] <= 0) { this.ff[i * 4 + 3] = 0; continue; } this.fl[i] -= dt; this.fv[i * 3 + 1] -= 9 * dt; for (let k = 0; k < 3; k++) this.fp[i * 3 + k] += this.fv[i * 3 + k] * dt; if (this.fp[i * 3 + 1] < .03) { this.fp[i * 3 + 1] = .03; this.fv[i * 3 + 1] *= -.35; } this.ff[i * 4 + 3] = Math.max(0, this.fl[i] * 2); } this.funken.geometry.attributes.position.needsUpdate = this.funken.geometry.attributes.farbe.needsUpdate = true;
    for (let i = 0; i < 20; i++) { this.ll[i] -= roh; const a = Math.max(0, this.ll[i] / .09); this.lf[i * 8 + 3] = a * .1; this.lf[i * 8 + 7] = a; } this.lg.attributes.position.needsUpdate = this.lg.attributes.farbe.needsUpdate = true;
    this.blitz = Math.max(0, this.blitz - roh * 16); return dt;
  }
}
export { HACKS, nachladen };
