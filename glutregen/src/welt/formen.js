// Runde und abgeschrägte Formen für Figuren, Fahrzeuge und Waffen. Weiche Kanten statt Klötze.
import { TYP } from './typen.js';
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ab = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const eins = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mitte = (r) => { const m = [0, 0, 0]; for (const p of r) for (let k = 0; k < 3; k++) m[k] += p[k] / r.length; return m; };

// Verbindet Ringe zu einer Hülle. hart = sichtbare Kanten, sonst weich gerundet.
export function huelle(b, ringe, f, typ = TYP.STOFF, { w = 1, samen = 0, hart = false, zu = true } = {}) {
  const N = ringe[0].length, M = ringe.map(mitte), fl = [], sum = ringe.map((r) => r.map(() => [0, 0, 0])), dat = [typ, samen, w, 1];
  for (let i = 0; i < ringe.length - 1; i++) for (let j = 0; j < N; j++) {
    const k = (j + 1) % N, A = ringe[i][j], B = ringe[i][k], C = ringe[i + 1][k], D = ringe[i + 1][j];
    let n = eins(kreuz(ab(C, A), ab(D, B))); const q = [0, 1, 2].map((t) => (A[t] + B[t] + C[t] + D[t]) / 4 - (M[i][t] + M[i + 1][t]) / 2), um = mal(n, q) < 0; if (um) n = n.map((v) => -v);
    fl.push({ i, j, k, n, um }); for (const [u, v] of [[i, j], [i, k], [i + 1, k], [i + 1, j]]) for (let t = 0; t < 3; t++) sum[u][v][t] += n[t];
  }
  for (const { i, j, k, n, um } of fl) {
    const P = [[i, j], [i, k], [i + 1, k], [i + 1, j]]; if (um) P.reverse();
    b.quad(...P.map(([u, v]) => ringe[u][v]), hart ? n : P.map(([u, v]) => eins(sum[u][v])), [0, 0, 1, 1], f, dat);
  }
  if (zu) for (const [r, m, o] of [[ringe[0], M[0], M[1]], [ringe.at(-1), M.at(-1), M.at(-2)]]) {
    const aus = eins(ab(m, o)); for (let j = 0; j < N; j++) { let p = r[j], q = r[(j + 1) % N]; if (mal(kreuz(ab(p, m), ab(q, m)), aus) < 0) [p, q] = [q, p]; b.quad(m, p, q, q, aus, [0, 0, 1, 1], f, dat); }
  }
}
export const oval = (y, rx, rz = rx, x = 0, z = 0, n = 10) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28319; return [x + Math.sin(a) * rx, y, z + Math.cos(a) * rz]; });
export const reif = (z, rx, ry = rx, x = 0, y = 0, n = 12) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28319; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, z]; });
// Schlauch entlang von Punkten, etwa Arme und Kabel
export function schlauch(b, punkte, f, typ, o = {}) {
  huelle(b, punkte.map(([x, y, z, r], i) => { const v = punkte[Math.max(0, i - 1)], n = punkte[Math.min(punkte.length - 1, i + 1)], d = eins(ab(n, v)), s = eins(kreuz(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), t = kreuz(s, d);
    return Array.from({ length: o.n || 8 }, (_, k) => { const a = k / (o.n || 8) * 6.28319, c = Math.cos(a) * r, e = Math.sin(a) * r; return [x + s[0] * c + t[0] * e, y + s[1] * c + t[1] * e, z + s[2] * c + t[2] * e]; }); }), f, typ, o);
}
// Kasten mit abgeschrägten Kanten
export function fase(b, x0, y0, z0, x1, y1, z1, f, typ = TYP.LACK, e = .008, o = {}) {
  e = Math.min(e, (x1 - x0) * .4, (y1 - y0) * .4, (z1 - z0) * .4); const r = (z, i) => { const a = x0 + i, c = x1 - i, u = y0 + i, v = y1 - i; return [[a + e, u, z], [c - e, u, z], [c, u + e, z], [c, v - e, z], [c - e, v, z], [a + e, v, z], [a, v - e, z], [a, u + e, z]]; };
  huelle(b, [r(z0, e * .7), r(z0 + e, 0), r(z1 - e, 0), r(z1, e * .7)], f, typ, { hart: true, ...o });
}
// Rumpf aus Spanten: [z, yUnten, yMitte, yOben, halbUnten, halbMitte, halbOben]
export const rumpf = (b, sp, f, typ = TYP.LACK, o = {}) => huelle(b, sp.map(([z, u, m, t, bu, bm, bt]) => [[-bu, u, z], [bu, u, z], [bm, m, z], [bt, t, z], [-bt, t, z], [-bm, m, z]]), f, typ, { hart: true, ...o });
// Dreht alles, was seit der Marke gebaut wurde. achse 0 = x, 1 = y, 2 = z
export const marke = (b) => b.p.length;
export function kippe(b, von, px, py, pz, achse, w) {
  const c = Math.cos(w), s = Math.sin(w), u = (achse + 1) % 3, v = (achse + 2) % 3, o = [px, py, pz];
  for (let i = von; i < b.p.length; i += 3) { const a = b.p[i + u] - o[u], d = b.p[i + v] - o[v]; b.p[i + u] = o[u] + a * c - d * s; b.p[i + v] = o[v] + a * s + d * c; const e = b.n[i + u], g = b.n[i + v]; b.n[i + u] = e * c - g * s; b.n[i + v] = e * s + g * c; }
}
