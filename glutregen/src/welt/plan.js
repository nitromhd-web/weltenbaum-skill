// Stadtplan von Morrhafen. Reine Rechnung ohne Grafik, damit er prüfbar bleibt.
import { hash, mod } from '../kern/zufall.js';

export const BLOCK = 64;      // Kantenlänge eines Blocks in Metern
export const STRASSE = 7;     // halbe Straßenbreite, Blockgrenze = Straßenmitte
export const WASSER = 5;      // halbe Kanalbreite
export const BRUECKE = 6;     // halbe Brückenbreite an Kreuzungen
export const V = { HANG: 0, MARKT: 1, KRONE: 2, TIEF: 3 };
export const V_NAME = ['Containerhang', 'Kranmarkt', 'Deichkrone', 'Tiefhof'];

export const istKanal = (k) => mod(k, 5) === 1;   // Grenze x = 64k ist ein Kanal
export const istBahn = (k) => mod(k, 4) === 3;    // über der Grenze z = 64k fährt die Hochbahn

export function viertel(cx, cz) {
  const x = cx + (hash(cx, cz, 91) - 0.5) * 1.2, z = cz + (hash(cx, cz, 92) - 0.5) * 1.2;
  if (Math.hypot(x, z) < 3.4) return V.MARKT;
  if (z < -Math.abs(x) * 0.5) return V.KRONE;
  return x < 0 ? V.HANG : V.TIEF;
}

export function imWasser(x, z, rand = 0) {
  const k = Math.round(x / BLOCK);
  if (!istKanal(k) || Math.abs(x - k * BLOCK) >= WASSER + rand) return false;
  return Math.abs(z - Math.round(z / BLOCK) * BLOCK) >= BRUECKE - rand;
}

// Portalkräne über Kreuzungen: das Wahrzeichen des Kranmarkts
export const istKran = (i, j) => !istKanal(i) && !istBahn(j) && viertel(i, j) < 2 && ((i === 0 && j === 0) || hash(i, j, 777) < .13);
export const KRANBEIN = [6.5, 6.95];

const STOCK = [[4, 9, 2.6], [4, 13, 3.2], [16, 46, 3.6], [2, 7, 3.1]];

export function blockPlan(cx, cz) {
  const v = viertel(cx, cz), r = (i, j = 0) => hash(cx, cz, i, j);
  const gx = 24 + r(1) * 16, gz = 24 + r(2) * 16, gasse = 1.4 + r(3) * 0.8;
  const a = STRASSE, b = BLOCK - STRASSE;
  const felder = [[a, a, gx - gasse, gz - gasse], [gx + gasse, a, b, gz - gasse], [a, gz + gasse, gx - gasse, b], [gx + gasse, gz + gasse, b, b]];
  const haeuser = [], plaetze = [];
  felder.forEach(([x0, z0, x1, z1], i) => {
    if (r(10, i) < 0.08) { plaetze.push({ x0, z0, x1, z1 }); return; }
    const [min, max, hoch] = STOCK[v], st = Math.floor(min + Math.pow(r(11, i), 1.6) * (max - min + 1));
    haeuser.push({ x0, z0, x1, z1, stock: st, hoch, h: 3.8 + st * hoch, samen: Math.floor(r(12, i) * 1e6), v });
  });
  const kisten = []; // abgestellte Container auf freien Plätzen
  plaetze.forEach((p, i) => { for (let k = 0; k < 3; k++) { const l = 5 + r(20 + k, i) * 1.5, x0 = p.x0 + .5 + r(30 + k, i) * (p.x1 - p.x0 - l - 1), z0 = p.z0 + .5 + k * (p.z1 - p.z0 - 3) / 3; kisten.push({ x0, z0, x1: x0 + l, z1: z0 + 2.3, f: Math.floor(r(40 + k, i) * 7), s: r(50 + k, i) }); } });
  const fest = [...haeuser, ...kisten].map(({ x0, z0, x1, z1 }) => ({ x0, z0, x1, z1 }));
  if (istBahn(cz)) for (const x of [24, 40]) fest.push({ x0: x - 0.7, z0: 0, x1: x + 0.7, z1: 0.7 });
  if (istBahn(cz + 1)) for (const x of [24, 40]) fest.push({ x0: x - 0.7, z0: BLOCK - 0.7, x1: x + 0.7, z1: BLOCK });
  const [ka, kb] = KRANBEIN; for (const i of [0, 1]) for (const j of [0, 1]) if (istKran(cx + i, cz + j)) fest.push({ x0: i ? BLOCK - kb : ka, x1: i ? BLOCK - ka : kb, z0: j ? BLOCK - kb : ka, z1: j ? BLOCK - ka : kb });
  return { cx, cz, v, haeuser, plaetze, kisten, fest };
}
