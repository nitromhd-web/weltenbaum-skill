// Verkehr als reine Rechnung: Spuren aus dem Straßenraster, Ampeln, Abstand, Bremsen. Keine Grafik.
import { mod } from '../kern/zufall.js';
import { BLOCK, istKanal } from './plan.js';
export const SPUR = 2.1, HALT = 11.2, ZYKLUS = 20;
export const WAGEN = { kabine: { l: 2.3, b: .97, h: 1.6, v: [9, 13] }, karren: { l: 3.9, b: 1.12, h: 3.3, v: [7, 9.5] }, schlitten: { l: 1.5, b: .6, h: 1.7, v: [10, 14] } };
const ARTEN = ['kabine', 'kabine', 'kabine', 'schlitten', 'schlitten', 'karren'];
// Blau heißt in Morrhafen fahren, Korallenrot warten
export const frei = (t, achse) => { const q = mod(t, ZYKLUS); return achse === 'x' ? q < 6.4 : q >= 10 && q < 16.4; };

export class Verkehr {
  constructor(n, samen = 11) { this.r = samen; this.w = []; this.t = 0; this.menge = n; this.spuren = new Map(); }
  zuf() { this.r = (this.r * 48271) % 2147483647; return this.r / 2147483647; }
  ort(w) { const q = w.a === 'z' ? [w.k * BLOCK - w.r * SPUR, w.s] : [w.s, w.k * BLOCK + w.r * SPUR]; w.x = q[0]; w.z = q[1]; w.dreh = w.a === 'z' ? (w.r > 0 ? 0 : Math.PI) : w.r * Math.PI / 2; return w; }
  neu(sp, nah) {
    const u = this.zuf.bind(this);
    for (let i = 0; i < 12; i++) {
      const a = u() < .5 ? 'x' : 'z', quer = a === 'z' ? sp.x : sp.z, lang = a === 'z' ? sp.z : sp.x, k = Math.round(quer / BLOCK) + [0, 0, 0, 0, 1, -1, 1, -1, 2, -2][Math.floor(u() * 10)]; if (a === 'z' && istKanal(k)) continue;
      const r = u() < .5 ? 1 : -1, s = lang + (nah ? (u() - .5) * 240 : (u() < .5 ? -1 : 1) * (100 + u() * 45)), art = ARTEN[Math.floor(u() * ARTEN.length)], d = WAGEN[art];
      if (Math.hypot(s - lang, k * BLOCK - quer) < 16) continue; const u0 = mod(s * r, BLOCK); if (u0 < 13 + d.l || u0 > BLOCK - HALT - d.l - 15) continue; // genug Bremsweg bis zur Haltelinie
      if (this.w.some((w) => w.a === a && w.k === k && w.r === r && Math.abs(w.s - s) < w.l + d.l + 7)) continue;
      const soll = d.v[0] + u() * (d.v[1] - d.v[0]); return this.ort({ a, k, r, s, art, l: d.l, b: d.b, h: d.h, soll, v: soll * .8, f: Math.floor(u() * 9), id: Math.floor(u() * 1e6), steht: 0, hup: 0, brems: 0 });
    } return null;
  }
  // sp = Spielerort, hind = [{x,z,r}] Dinge, vor denen gebremst wird
  takt(dt, t, sp, hind = []) {
    const mel = []; this.w = this.w.filter((w) => { const l = w.a === 'z' ? sp.z : sp.x, q = w.a === 'z' ? sp.x : sp.z; return Math.abs(w.s - l) < 160 && Math.abs(w.k * BLOCK - q) < 200; });
    for (let i = 0; i < 3 && this.w.length < this.menge; i++) { const n = this.neu(sp, !this.voll); if (n) this.w.push(n); } if (!this.voll) { for (let i = 0; i < this.menge * 2 && this.w.length < this.menge; i++) { const n = this.neu(sp, true); if (n) this.w.push(n); } this.voll = true; }
    const S = this.spuren; for (const l of S.values()) l.length = 0; for (const w of this.w) { const k = w.a + w.k + ',' + w.r; let l = S.get(k); if (!l) S.set(k, l = []); l.push(w); } if (S.size > 200) S.clear();
    for (const l of S.values()) { l.sort((a, b) => b.s * b.r - a.s * a.r); l.forEach((w, i) => {
      const u = w.s * w.r, vorn = u + w.l; let platz = i ? l[i - 1].s * w.r - l[i - 1].l - vorn - 1.8 : 999, not = false;
      const c = Math.ceil((vorn + HALT - .02) / BLOCK) * BLOCK, linie = c - HALT - vorn, kr = c / BLOCK * w.r; if (!frei(t, w.a) && !(w.a === 'x' && istKanal(kr)) && w.v * w.v / 12 <= linie + .6) platz = Math.min(platz, linie);
      for (const h of hind) { const q = w.a === 'z' ? h.x - w.x : h.z - w.z, e = (w.a === 'z' ? h.z : h.x) * w.r - u; if (Math.abs(q) > w.b + h.r || e < -w.l - h.r) continue; if (e < w.l + h.r) { if (w.v > 3) mel.push({ art: 'stoss', w, h, v: w.v }); w.v = 0; platz = 0; not = true; } else { const g = e - w.l - h.r - 1.2; if (g < platz) { platz = g; not = true; } } }
      const darf = Math.min(w.soll, Math.sqrt(Math.max(0, platz) * 10)), alt = w.v; w.v += Math.max(-(not ? 16 : 9) * dt, Math.min(3.4 * dt, darf - w.v)); if (w.v < .02) w.v = 0; w.brems += ((w.v < alt - .01 || w.v < .1 ? 1 : 0) - w.brems) * Math.min(1, dt * 8);
      w.s += Math.min(w.v * dt, Math.max(0, platz + 1.2)) * w.r; w.hup = Math.max(0, w.hup - dt); w.steht = not && w.v < .5 ? w.steht + dt : 0; if (w.steht > 1.3 && !w.hup) { w.hup = 3.5; mel.push({ art: 'hupe', w }); } this.ort(w);
    }); } return mel;
  }
  kaesten(x, z, weit = 14) { const l = []; for (const w of this.w) { if (Math.abs(w.x - x) > weit || Math.abs(w.z - z) > weit) continue; const q = w.a === 'z'; l.push({ x0: w.x - (q ? w.b : w.l), x1: w.x + (q ? w.b : w.l), z0: w.z - (q ? w.l : w.b), z1: w.z + (q ? w.l : w.b), h: w.h }); } return l; }
  strahl(o, d, max) { for (const k of this.kaesten(o[0], o[2], max + 5)) { let a = 0, e = max; for (const [p, r, u, v] of [[o[0], d[0], k.x0, k.x1], [o[1], d[1], .2, k.h], [o[2], d[2], k.z0, k.z1]]) { if (Math.abs(r) < 1e-7) { if (p < u || p > v) e = -1; continue; } const m = (u - p) / r, n = (v - p) / r; a = Math.max(a, Math.min(m, n)); e = Math.min(e, Math.max(m, n)); } if (a <= e && a < max) max = a; } return max; }
}
