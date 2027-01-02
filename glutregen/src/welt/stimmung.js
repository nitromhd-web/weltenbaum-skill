// Tageszeit, Viertel und Regen ergeben zusammen die Farben von Dunst und Himmel. Ein Umlauf dauert 14 Minuten.
import { mod } from '../kern/zufall.js';
export const TAG = 840;
const Z = [ // Anteil am Umlauf, warm, kalt, Dichte
  [0, [.135, .058, .030], [.012, .019, .050], .0105], [.42, [.120, .050, .034], [.010, .015, .046], .0115],
  [.56, [.088, .056, .066], [.022, .030, .070], .0125], [.68, [.120, .068, .064], [.028, .032, .070], .0112],
  [.82, [.185, .070, .050], [.046, .022, .076], .0098], [1, [.135, .058, .030], [.012, .019, .050], .0105]];
const VIERTEL = [[1.04, .92, .86, .95], [1.06, 1, .95, 1], [.66, .92, 1.5, .82], [.92, .78, 1.22, 1.15]]; // Hang rostig, Markt bernstein, Krone blau und klar, Tiefhof violett und dicht
export function stimmung(uhr, v) {
  const t = mod(uhr, TAG) / TAG; let i = 0; while (t > Z[i + 1][0]) i++; const a = Z[i], b = Z[i + 1]; let k = (t - a[0]) / (b[0] - a[0]); k = k * k * (3 - 2 * k); const m = (x, y) => x + (y - x) * k, f = VIERTEL[v];
  return { warm: a[1].map((x, n) => m(x, b[1][n]) * f[n]), kalt: a[2].map((x, n) => m(x, b[2][n]) * (n === 0 ? f[0] : n === 2 ? .6 + f[2] * .4 : 1)), dicht: m(a[3], b[3]) * f[3], regen: .55 + .45 * Math.sin(uhr * .021 + .9) };
}
