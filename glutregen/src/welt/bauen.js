// Baut aus dem Plan eines Blocks genau zwei Netze: feste Teile und weicher Schein.
import * as THREE from 'three';
import { hash, mod } from '../kern/zufall.js';
import { BLOCK, STRASSE, WASSER, BRUECKE, V, istKanal, istBahn } from './plan.js';
import { TYP } from './stoffe.js';
import { uvBreit, uvHoch, FARBEN } from './schilder.js';

export const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const SF = FARBEN.map(lin);
const KISTEN = ['#5c2c22', '#26344f', '#6e4a26', '#44474f', '#4a2c40', '#645f56', '#2b2f38'].map(lin);
const WAND = [['#57524c', '#45464c', '#63584a'], ['#4d4a4d', '#5c4f45', '#3e4049', '#66594c'], ['#2c313c', '#363b46', '#2a2b33'], ['#3f3a38', '#4a4038', '#33343a']].map((a) => a.map(lin));
const METALL = lin('#3a3d43'), DUNKEL = lin('#1b1d22'), BETON = lin('#5b5955');

export class Bau {
  constructor() { this.p = []; this.n = []; this.u = []; this.f = []; this.d = []; this.i = []; }
  quad(a, b, c, d, n, uv, f, dat) { // a unten links, b unten rechts, c oben rechts, d oben links (von außen gesehen)
    const o = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d);
    for (let k = 0; k < 4; k++) { this.n.push(...n); this.f.push(...f); this.d.push(...dat); }
    this.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  seite(s, x0, y0, z0, x1, y1, z1, typ, f, samen = 0, w = 1, uv) { // s: 0 +x, 1 -x, 2 +z, 3 -z, 4 oben, 5 unten
    const br = s < 2 ? z1 - z0 : x1 - x0, t = uv || [0, 0, br, y1 - y0], d = [typ, samen, w, br];
    if (s === 0) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], t, f, d);
    else if (s === 1) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], t, f, d);
    else if (s === 2) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], t, f, d);
    else if (s === 3) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], t, f, d);
    else if (s === 4) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [0, 0, x1 - x0, z1 - z0], f, d);
    else this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], [0, 0, x1 - x0, z1 - z0], f, d);
  }
  kiste(x0, y0, z0, x1, y1, z1, typ, f, samen = 0, w = 1, unten = true) {
    for (let s = 0; s < 4; s++) this.seite(s, x0, y0, z0, x1, y1, z1, typ, f, samen, w);
    const t = typ === TYP.LICHT ? typ : TYP.BETON; this.seite(4, x0, y0, z0, x1, y1, z1, t, f, samen, w); if (unten) this.seite(5, x0, y0, z0, x1, y1, z1, t, f, samen, w);
  }
  seil(a, b, durch, f, dicke = .035) {
    const q = [-(b[2] - a[2]), 0, b[0] - a[0]], l = Math.hypot(q[0], q[2]) || 1, n = [q[0] / l, 0, q[2] / l], m = [-n[0], 0, -n[2]], N = 7;
    const pt = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - durch * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    for (let k = 0; k < N; k++) { const A = pt(k / N), B = pt((k + 1) / N), h = (p) => [p[0], p[1] + dicke, p[2]], d = [TYP.METALL, 0, 1, 1];
      this.quad(A, B, h(B), h(A), n, [0, 0, 1, 1], f, d); this.quad(B, A, h(A), h(B), m, [0, 0, 1, 1], f, d); }
  }
  netz() {
    const g = new THREE.BufferGeometry(), a = (n, v, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(v), k));
    a('position', this.p, 3); a('normal', this.n, 3); a('uv', this.u, 2); a('farbe', this.f, 3); a('dat', this.d, 4);
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    g.computeBoundingSphere(); return g;
  }
}

// Wandkoordinaten: t läuft entlang der Seite, ab nach außen
const anWand = (h, s) => s < 2 ? { len: h.z1 - h.z0, ort: (t, ab) => [s === 0 ? h.x1 + ab : h.x0 - ab, h.z0 + t] } : { len: h.x1 - h.x0, ort: (t, ab) => [h.x0 + t, s === 2 ? h.z1 + ab : h.z0 - ab] };
function vorWand(b, h, s, t0, t1, y0, y1, ab0, ab1, typ, f, samen, w) {
  const a = anWand(h, s), p = a.ort(t0, ab0), q = a.ort(t1, ab1);
  b.kiste(Math.min(p[0], q[0]), y0, Math.min(p[1], q[1]), Math.max(p[0], q[0]), y1, Math.max(p[1], q[1]), typ, f, samen, w);
}
function schein(g, x, y, z, bx, bz, f, st) { g.quad([x - bx, y, z + bz], [x + bx, y, z + bz], [x + bx, y, z - bz], [x - bx, y, z - bz], [0, 1, 0], [0, 0, 1, 1], f, [0, 0, st, 1]); }
function wandSchein(g, h, s, t, y, bt, by, f, st) {
  const a = anWand(h, s), p = a.ort(t - bt, .06), q = a.ort(t + bt, .06), n = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]][s];
  g.quad([p[0], y - by, p[1]], [q[0], y - by, q[1]], [q[0], y + by, q[1]], [p[0], y + by, p[1]], n, [0, 0, 1, 1], f, [0, 0, st, 1]);
}

function haus(b, g, h, r) {
  const S = h.samen % 997 / 997, z = (i) => r(h.samen % 9973, i), fw = WAND[h.v][Math.floor(z(1) * WAND[h.v].length)];
  const strasse = [h.x1 > BLOCK - STRASSE - .1, h.x0 < STRASSE + .1, h.z1 > BLOCK - STRASSE - .1, h.z0 < STRASSE + .1];
  const an = [.34, .72, .5, .2][h.v];
  for (let s = 0; s < 4; s++) b.seite(s, h.x0, 0, h.z0, h.x1, 3.8, h.z1, TYP.LADEN, fw, S + s * .1, strasse[s] ? an : an * .2);
  if (h.v === V.HANG) { // gestapelte Container, leicht verschoben
    b.seite(4, h.x0, 3.7, h.z0, h.x1, 3.8, h.z1, TYP.BETON, BETON);
    const quer = h.x1 - h.x0 > h.z1 - h.z0, L = quer ? h.x1 - h.x0 : h.z1 - h.z0, B = quer ? h.z1 - h.z0 : h.x1 - h.x0, nl = Math.max(1, Math.round(L / 9)), nb = Math.max(1, Math.round(B / 3));
    for (let e = 0; e < h.stock; e++) for (let i = 0; i < nl; i++) for (let j = 0; j < nb; j++) {
      const k = e * 97 + i * 13 + j; if (e > 1 && r(k, 31, h.samen) < .13 + e * .025) continue;
      const v = (r(k, 32, h.samen) - .35) * 1.3, l0 = i * L / nl + (i === 0 ? -Math.max(0, v) : .06) , l1 = (i + 1) * L / nl - (i === nl - 1 ? -Math.max(0, v) : .06), b0 = j * B / nb + .05, b1 = (j + 1) * B / nb - .05, y = 3.8 + e * 2.6;
      const c = KISTEN[Math.floor(r(k, 33, h.samen) * KISTEN.length)];
      if (quer) b.kiste(h.x0 + l0, y, h.z0 + b0, h.x0 + l1, y + 2.52, h.z0 + b1, TYP.CONTAINER, c, r(k, 34, h.samen)); else b.kiste(h.x0 + b0, y, h.z0 + l0, h.x0 + b1, y + 2.52, h.z0 + l1, TYP.CONTAINER, c, r(k, 34, h.samen));
    }
  } else {
    const typ = h.v === V.KRONE ? TYP.GLAS : TYP.WAND; let y = 3.8, rest = h.stock, x0 = h.x0, x1 = h.x1, z0 = h.z0, z1 = h.z1, k = 0;
    while (rest > 0) {
      const n = k > 2 || rest < 5 ? rest : Math.ceil(rest * (.4 + z(40 + k) * .35)), y1 = y + n * h.hoch;
      b.kiste(x0, y, z0, x1, y1, z1, typ, fw, S + k * .13, 1, false);
      b.kiste(x0 - .25, y1 - .12, z0 - .25, x1 + .25, y1 + .5, z1 + .25, TYP.BETON, fw, S);
      if (h.v === V.KRONE) b.kiste(x0 - .3, y1 + .1, z0 - .3, x1 + .3, y1 + .22, z1 + .3, TYP.LICHT, SF[(h.samen + k) % 2 ? 0 : 1], 0, 1.3);
      y = y1; rest -= n; k++; const e = 1.2 + z(50 + k) * 2; if (x1 - x0 > 9) { x0 += e; x1 -= e; } if (z1 - z0 > 9) { z0 += e; z1 -= e; }
    }
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; // Dach: Tank, Technik, Mast mit Warnlicht
    b.kiste(mx - 1.6, y + .4, mz - 1.2, mx + 1.4, y + 2.6, mz + 1.4, TYP.METALL, METALL); b.kiste(mx + 2, y + .4, mz - .06, mx + 2.12, y + 7, mz + .06, TYP.METALL, DUNKEL);
    b.kiste(mx + 1.94, y + 7, mz - .12, mx + 2.18, y + 7.2, mz + .12, TYP.LICHT, [1, .16, .08], 0, 3);
  }
  for (let s = 0; s < 4; s++) {
    const a = anWand(h, s), q = (i) => z(100 + s * 40 + i), n = Math.floor(a.len / 3.2);
    for (let i = 0; i < n; i++) { // Klimakästen und Rohre
      if (h.v === V.KRONE) break; const t = 1 + i * 3.2, y = 4.6 + Math.floor(q(i) * Math.min(6, h.stock)) * h.hoch;
      if (q(i + 12) < .55 && h.v !== V.HANG) vorWand(b, h, s, t, t + 1.1, y, y + .8, 0, .55, TYP.METALL, METALL);
      if (q(i + 24) < .3) vorWand(b, h, s, t - .7, t - .54, .1, 3.8 + Math.min(h.stock, 5) * h.hoch * q(i + 25), 0, .17, TYP.METALL, DUNKEL);
    }
    if (h.v === V.MARKT || h.v === V.TIEF) for (let i = 0; i < n; i++) for (let e = 1; e < Math.min(h.stock, 7); e++) if (r(h.samen % 9973, 400 + s * 90 + i * 9 + e) < .16) {
      const nz = Math.max(1, Math.floor(a.len / 2.6)), zb = a.len / nz, k = Math.min(nz - 1, i), t = k * zb + .15, t1 = (k + 1) * zb - .15, y = 3.8 + e * h.hoch + .3; if (e > h.stock * .38) break;
      vorWand(b, h, s, t, t1, y - .14, y, 0, 1.15, TYP.BETON, fw); for (const yy of [.5, .98]) vorWand(b, h, s, t, t1, y + yy, y + yy + .045, 1.08, 1.13, TYP.METALL, DUNKEL);
      for (let u = t; u <= t1; u += (t1 - t - .04) / 5) vorWand(b, h, s, u, u + .04, y, y + 1, 1.08, 1.12, TYP.METALL, DUNKEL); if (q(i + 5) < .5) vorWand(b, h, s, t + .2, t + .9, y, y + .7, .1, .6, TYP.METALL, KISTEN[(i + e) % 7]); }
    if (!strasse[s]) { if (q(36) < .7) { const t = 2 + q(37) * (a.len - 4); vorWand(b, h, s, t, t + .5, 2.7, 2.85, 0, .22, TYP.LICHT, SF[2], 0, 2); wandSchein(g, h, s, t + .25, 2.2, 2.2, 2, SF[2], .22); } continue; }
    vorWand(b, h, s, 0, a.len, 3.55, 3.8, 0, .4, TYP.BETON, fw);
    const menge = [.4, .95, .28, .22][h.v];
    for (let i = 0; i < Math.floor(a.len / 5); i++) {
      const t = 2.6 + i * 5; 
      if (q(60 + i) < menge * .75) { // breites Schild über dem Laden
        const k = Math.floor(q(70 + i) * 16), f = SF[k % 6], bw = 1.9, y = 2.98; vorWand(b, h, s, t - bw - .06, t + bw + .06, y - .06, y + 1.01, 0, .46, TYP.METALL, DUNKEL);
        const A = a.ort(t - bw, .48), B = a.ort(t + bw, .48); b.seite(s, Math.min(A[0], B[0]), y, Math.min(A[1], B[1]), Math.max(A[0], B[0]), y + .95, Math.max(A[1], B[1]), TYP.SCHILD, f, q(80 + i), 1.5, uvBreit(k));
        const p = a.ort(t, 1.7); schein(g, p[0], .03, p[1], 3, 3, f, .16); wandSchein(g, h, s, t, y + .5, 3.4, 2.1, f, .16);
      }
      if (q(90 + i) < menge * .6 && h.h > 11) { // hohes Schild, ragt in die Straße
        const k = Math.floor(q(94 + i) * 16), f = SF[(k + 1) % 6], y = 4.7 + q(98 + i) * Math.min(6, h.h - 11), H = 4.8, W = 1.2, tt = t + 2.2, o = a.ort(tt, .35), o2 = a.ort(tt, .35 + W);
        const x0 = Math.min(o[0], o2[0]), z0 = Math.min(o[1], o2[1]), x1 = Math.max(o[0], o2[0]), z1 = Math.max(o[1], o2[1]), d = .11, uv = uvHoch(k), sa = q(99 + i);
        if (s < 2) { b.kiste(x0 - .06, y - .06, z0 - d + .01, x1 + .06, y + H + .06, z1 + d - .01, TYP.METALL, DUNKEL); b.seite(2, x0, y, z0 - d, x1, y + H, z1 + d, TYP.SCHILD, f, sa, 1.7, uv); b.seite(3, x0, y, z0 - d, x1, y + H, z1 + d, TYP.SCHILD, f, sa, 1.7, uv); }
        else { b.kiste(x0 - d + .01, y - .06, z0 - .06, x1 + d - .01, y + H + .06, z1 + .06, TYP.METALL, DUNKEL); b.seite(0, x0 - d, y, z0, x1 + d, y + H, z1, TYP.SCHILD, f, sa, 1.7, uv); b.seite(1, x0 - d, y, z0, x1 + d, y + H, z1, TYP.SCHILD, f, sa, 1.7, uv); }
        wandSchein(g, h, s, tt, y + H / 2, 3.2, 4.4, f, .3); const p = a.ort(tt, 1.6); schein(g, p[0], .035, p[1], 3.4, 3.4, f, .1);
      }
      if (q(110 + i) < menge * .4) { const f = KISTEN[Math.floor(q(115 + i) * 7)]; vorWand(b, h, s, t - 1.9, t + 1.9, 2.72, 2.8, 0, 1.35, TYP.METALL, f); }
      if (q(120 + i) < .35) { const w = .7 + q(121 + i) * .6; const H = .85 + q(122 + i) * .35, f = KISTEN[3 + Math.floor(q(123 + i) * 4)]; vorWand(b, h, s, t + 1.4, t + 1.4 + w, .1, H, .08, .66, TYP.METALL, f); vorWand(b, h, s, t + 1.36, t + 1.44 + w, H, H + .07, .04, .72, TYP.METALL, DUNKEL); vorWand(b, h, s, t + 1.36, t + 1.44 + w, H * .62, H * .67, .05, .7, TYP.METALL, DUNKEL); for (const k of [.08, w - .18]) vorWand(b, h, s, t + 1.4 + k, t + 1.5 + k, 0, .1, .5, .62, TYP.METALL, DUNKEL); }
    }
    if (q(130) < menge * .55 && h.h > 19 && a.len > 9) { // große Werbetafel
      const k = Math.floor(q(131) * 16), f = SF[k % 6], bw = Math.min(5.4, a.len / 2 - 1), y = 11 + q(132) * 4, H = bw * .5; vorWand(b, h, s, a.len / 2 - bw - .2, a.len / 2 + bw + .2, y - .2, y + H + .2, 0, .5, TYP.METALL, DUNKEL);
      const A = a.ort(a.len / 2 - bw, .53), B = a.ort(a.len / 2 + bw, .53); b.seite(s, Math.min(A[0], B[0]), y, Math.min(A[1], B[1]), Math.max(A[0], B[0]), y + H, Math.max(A[1], B[1]), TYP.SCHILD, f, q(133), 4.5, uvBreit(k)); wandSchein(g, h, s, a.len / 2, y + H / 2, bw * 1.7, H * 1.8, f, .32);
    }
  }
}

export const kameraOrt = (p) => { const h = p.haeuser[0]; return h && h.x0 === STRASSE && h.z0 === STRASSE && hash(p.cx, p.cz, 700) < .7 ? [STRASSE - .6, 4.6, STRASSE + 1] : null; };

export function baueBlock(plan) {
  const { cx, cz, v } = plan, b = new Bau(), g = new Bau(), r = (i, j, k = 0) => hash(cx * 31 + k, cz, i, j);
  for (const h of plan.haeuser) haus(b, g, h, r);
  for (const k of plan.kisten) { b.kiste(k.x0, 0, k.z0, k.x1, 2.5, k.z1, TYP.CONTAINER, KISTEN[k.f], k.s); if (k.s < .5) b.kiste(k.x0 + .2, 2.55, k.z0 + .08, k.x1 + .15, 5, k.z1, TYP.CONTAINER, KISTEN[(k.f + 2) % 7], k.s + .3); }
  // Laternen, passend zum Raster im Shader
  const L = lin('#ffb468'), laterne = (x, z, ax, az) => {
    b.kiste(x - .07, 0, z - .07, x + .07, 6.3, z + .07, TYP.METALL, DUNKEL); b.kiste(x - .16, 0, z - .16, x + .16, .7, z + .16, TYP.METALL, METALL);
    const ex = x + ax * 1.3, ez = z + az * 1.3; b.kiste(Math.min(x, ex) - .05, 6.2, Math.min(z, ez) - .05, Math.max(x, ex) + .05, 6.32, Math.max(z, ez) + .05, TYP.METALL, DUNKEL);
    const w = az ? .16 : .42, d = az ? .42 : .16; b.kiste(ex - w, 6.1, ez - d, ex + w, 6.2, ez + d, TYP.LICHT, L, 99, 4.2);
    for (const [ux, uz] of [[1.9, 0], [0, 1.9]]) g.quad([ex - ux, .2, ez - uz], [ex + ux, .2, ez + uz], [ex + ux, 6.1, ez + uz], [ex - ux, 6.1, ez - uz], [0, 0, 1], [0, 0, 1, 1], L, [1, 0, .085, 1]);
  };
  for (const t of [16, 48]) { laterne(5.9, t, -1, 0); laterne(BLOCK - 5.9, t, 1, 0); laterne(t, 5.9, 0, -1); laterne(t, BLOCK - 5.9, 0, 1); }
  const kp = kameraOrt(plan); if (kp) { const [x, y, z] = kp; b.kiste(x - .05, y + .1, z - .05, x + .75, y + .18, z + .05, TYP.METALL, DUNKEL); b.kiste(x - .16, y - .14, z - .3, x + .16, y + .14, z + .3, TYP.METALL, lin('#8d8a86')); b.kiste(x - .07, y - .06, z - .33, x + .07, y + .06, z - .29, TYP.LICHT, SF[2], 0, 3); }
  // Kabel über den Straßen
  for (let i = 0; i < [5, 7, 1, 3][v]; i++) { const t = 9 + r(i, 60) * 46, y = 5.5 + r(i, 61) * 6; b.seil([-7, y, t], [7, y + r(i, 62) * 2 - 1, t + r(i, 63) * 5 - 2.5], .7, DUNKEL); if (!istBahn(cz)) b.seil([t, y + .5, -7], [t + r(i, 64) * 5 - 2.5, y + r(i, 65), 7], .8, DUNKEL); }
  // Dampf aus Schächten
  for (let i = 0; i < 2; i++) if (r(i, 70) < .6) { const x = istKanal(cx) ? 14 + r(i, 71) * 30 : 1.5 + r(i, 71), z = istKanal(cx) ? 2 : 12 + r(i, 72) * 38; for (const [ux, uz] of [[1, 0], [0, 1]]) g.quad([x - ux, .02, z - uz], [x + ux, .02, z + uz], [x + ux, 4.6, z + uz], [x - ux, 4.6, z - uz], [0, 0, 1], [0, 0, 1, 1], lin('#ffd2a6'), [2, r(i, 73), .2, 1]); }
  // Kanal an der linken Blockkante: Kaimauern, Geländer, Boote
  const kanal = (x0, s) => { const a = BRUECKE, e = BLOCK - BRUECKE, x = x0 + s * WASSER; 
    b.seite(s > 0 ? 1 : 0, x, -2, a, x, 0, e, TYP.BETON, BETON); for (const z of [a, e]) b.seite(z === a ? 2 : 3, Math.min(x0, x), -2, z, Math.max(x0, x), 0, z, TYP.BETON, BETON);
    for (const y of [.5, 1]) b.kiste(x + s * .1, y, a, x + s * .16, y + .05, e, TYP.METALL, METALL); for (let z = a; z <= e; z += 2.6) b.kiste(x + s * .1, 0, z, x + s * .16, 1.05, z + .06, TYP.METALL, METALL);
    for (const z of [a, e]) b.kiste(Math.min(x0, x), .95, z - .05, Math.max(x0, x), 1.02, z + .02, TYP.METALL, METALL);
    if (r(5, 80 + s) < .75) { const z = 14 + r(6, 80 + s) * 30, x1 = x - s * 1.4; b.kiste(x1 - 1, -1.5, z, x1 + 1, -.75, z + 6, TYP.METALL, KISTEN[1]); b.kiste(x1 - .7, -.75, z + 2.4, x1 + .7, .6, z + 5, TYP.METALL, KISTEN[5]); b.kiste(x1 - .5, .05, z + 2.36, x1 + .5, .4, z + 2.4, TYP.LICHT, SF[0], 0, 1.4); schein(g, x1, -1.1, z + 1, 2, 2, SF[0], .2); } };
  if (istKanal(cx)) kanal(0, 1); if (istKanal(cx + 1)) kanal(BLOCK, -1);
  if (istBahn(cz)) { // Hochbahn
    b.kiste(0, 8.6, -2.6, BLOCK, 9.4, 2.6, TYP.BETON, BETON); for (const z of [-2.6, 2.5]) { b.kiste(0, 9.4, z, BLOCK, 10.1, z + .1, TYP.METALL, METALL); b.kiste(0, 8.5, z, BLOCK, 8.58, z + .1, TYP.LICHT, SF[1], 0, .9); }
    for (const x of [24, 40]) { b.kiste(x - .7, 0, -.7, x + .7, 7.6, .7, TYP.BETON, BETON); b.kiste(x - .9, 7.6, -2.3, x + .9, 8.6, 2.3, TYP.BETON, BETON); }
  }
  return { fest: b.netz(), schein: g.netz() };
}

export function bauPassant() {
  const b = new Bau(), M = lin('#25262d');
  b.kiste(-.15, 0, -.09, -.03, .8, .09, TYP.METALL, DUNKEL); b.kiste(.03, 0, -.09, .15, .8, .09, TYP.METALL, DUNKEL);
  const ring = (y0, r0, y1, r1, f, typ = TYP.METALL, w = 1) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, c = (i + 1) / 8 * 6.2832, m = (a + c) / 2, p = (w, r, y) => [Math.sin(w) * r, y, Math.cos(w) * r * .8]; b.quad(p(a, r0, y0), p(c, r0, y0), p(c, r1, y1), p(a, r1, y1), [Math.sin(m), .2, Math.cos(m)], [0, 0, 1, 1], f, [typ, 0, w, 1]); } };
  ring(.45, .27, 1.15, .2, M); ring(1.15, .2, 1.45, .24, M); ring(1.45, .24, 1.53, .07, M); ring(1.5, .1, 1.64, .125, lin('#8a6450')); ring(1.64, .125, 1.78, .04, DUNKEL);
  b.kiste(.22, 1.1, .1, .25, 2.05, .13, TYP.METALL, METALL); ring(1.93, .66, 2.08, .4, lin('#30323c')); ring(2.08, .4, 2.15, .02, lin('#30323c')); ring(1.9, .665, 1.93, .665, [1, 1, 1], TYP.LICHT, 1.1); ring(2.05, .4, 1.92, .65, lin('#17181d'));
  return b.netz();
}
export function bauZug() {
  const b = new Bau();
  for (let i = 0; i < 4; i++) { const x = i * 15; b.kiste(x, 9.75, -1.5, x + 14.4, 12.6, 1.5, TYP.METALL, lin('#6a6260')); for (const s of [2, 3]) { for (let k = 0; k < 6; k++) b.seite(s, x + .8 + k * 2.25, 10.8, -1.52, x + 2.6 + k * 2.25, 11.9, 1.52, TYP.LICHT, lin('#ffd9a8'), 0, 1.3); b.seite(s, x + .3, 10.2, -1.52, x + 14.1, 10.3, 1.52, TYP.LICHT, SF[2], 0, 1.5); } }
  return b.netz();
}
