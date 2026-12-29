// Sichtlinien und Wege durch die Stadt, im Grundriss gerechnet.
import { BLOCK } from './plan.js';
import { frei } from '../spieler/bewegung.js';
export function strahl(x, z, dx, dz, max, holen) {
  let best = max; const ex = x + dx * max, ez = z + dz * max, c = (v) => Math.floor(v / BLOCK);
  for (let i = c(Math.min(x, ex)); i <= c(Math.max(x, ex)); i++) for (let j = c(Math.min(z, ez)); j <= c(Math.max(z, ez)); j++) for (const f of holen(i, j).fest) {
    let a = 0, b = best; const ax = [[x, dx, i * BLOCK + f.x0, i * BLOCK + f.x1], [z, dz, j * BLOCK + f.z0, j * BLOCK + f.z1]];
    for (const [o, d, lo, hi] of ax) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) a = Infinity; } else { const p = (lo - o) / d, q = (hi - o) / d; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } }
    if (a < b) best = a;
  } return best;
}
export function sichtFrei(ax, az, bx, bz, holen) { const l = Math.hypot(bx - ax, bz - az); return l < .01 || strahl(ax, az, (bx - ax) / l, (bz - az) / l, l, holen) >= l - 1e-6; }
const G = 1.5, N = 64;
export function weg(ax, az, bx, bz, holen) { // Breitensuche auf kleinem Raster um Start und Ziel
  const mx = Math.floor((ax + bx) / 2 / G) - N / 2, mz = Math.floor((az + bz) / 2 / G) - N / 2, z = (v, m) => Math.floor(v / G) - m, sx = z(ax, mx), sz = z(az, mz), tx = z(bx, mx), tz = z(bz, mz);
  const inn = (i, j) => i >= 0 && j >= 0 && i < N && j < N; if (!inn(sx, sz) || !inn(tx, tz)) return [];
  const von = new Int32Array(N * N).fill(-1), q = [sz * N + sx], mitte = (i, m) => (i + m + .5) * G; von[q[0]] = q[0]; let best = q[0], bd = Infinity;
  for (let k = 0; k < q.length; k++) { const c = q[k], i = c % N, j = (c - i) / N, d = Math.hypot(i - tx, j - tz); if (d < bd) { bd = d; best = c; if (!d) break; }
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + u, b = j + v, n = b * N + a; if (inn(a, b) && von[n] < 0 && frei(mitte(a, mx), mitte(b, mz), holen)) { von[n] = c; q.push(n); } } }
  const p = []; for (let c = best; c !== von[c]; c = von[c]) p.push([mitte(c % N, mx), mitte(Math.floor(c / N), mz)]); return p.reverse();
}
