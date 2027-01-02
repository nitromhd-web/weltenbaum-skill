// Eigenes Schwebemotorrad: rufen, aufsteigen, fahren. Reine Rechnung.
import { BLOCK, istKanal } from '../welt/plan.js';
import { bewege, frei } from './bewegung.js';
export const RAD = { voll: 22, schub: 31, zug: 11, bremse: 20 };
export const neuesRad = () => ({ da: false, auf: false, x: 0, z: 0, dreh: 0, v: 0, lage: 0, kommt: 0, von: [0, 0] });
// Platz am Straßenrand neben dem Spieler
export function parkplatz(p, holen) {
  const kx = Math.round(p.x / BLOCK), kz = Math.round(p.z / BLOCK), dx = p.x - kx * BLOCK, dz = p.z - kz * BLOCK, liste = [];
  for (const v of [0, 3, -3, 6, -6]) { if (!istKanal(kx)) liste.push({ x: kx * BLOCK + (dx < 0 ? -3.65 : 3.65), z: p.z + v, a: 'z' }); liste.push({ x: p.x + v, z: kz * BLOCK + (dz < 0 ? -3.65 : 3.65), a: 'x' }); }
  return liste.filter((o) => frei(o.x, o.z, holen)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] || null;
}
export function rufe(r, p, holen) {
  if (r.auf || r.kommt > 0) return false; const o = parkplatz(p, holen); if (!o) return false; const s = (o.a === 'z' ? -Math.cos(p.dreh) : -Math.sin(p.dreh)) < 0 ? -1 : 1;
  Object.assign(r, { da: true, x: o.x, z: o.z, v: 0, lage: 0, kommt: 1, dreh: o.a === 'z' ? (s < 0 ? 0 : Math.PI) : (s < 0 ? Math.PI / 2 : -Math.PI / 2) }); r.von = o.a === 'z' ? [0, -s * 42] : [-s * 42, 0]; return true;
}
export const anzeigeOrt = (r) => { const k = r.kommt * r.kommt; return [r.x + r.von[0] * k, r.z + r.von[1] * k]; };
export const nahe = (r, p) => r.da && !r.auf && r.kommt <= 0 && Math.hypot(r.x - p.x, r.z - p.z) < 3.2;
export function steigAuf(r, p) { if (!nahe(r, p)) return false; r.auf = true; r.v = 0; p.x = r.x; p.z = r.z; p.dreh = r.dreh; p.neig = -.04; p.geduckt = false; return true; }
export function steigAb(r, p, holen) { if (!r.auf || Math.abs(r.v) > 7) return false; r.auf = false; r.v = 0; r.lage = 0; for (const s of [1, -1]) { const x = r.x + Math.cos(r.dreh) * 1.1 * s, z = r.z - Math.sin(r.dreh) * 1.1 * s; if (frei(x, z, holen)) { p.x = x; p.z = z; break; } } return true; }
// quer -1..1, vor -1..1 (1 = Gas). Gibt die Wucht eines Aufpralls zurück.
export function fahre(r, p, dt, quer, vor, schub, holen, hind) {
  const q = Math.abs(quer) < .12 ? 0 : (quer - Math.sign(quer) * .12) / .88, max = (schub ? RAD.schub : RAD.voll) * Math.max(0, vor), v0 = r.v;
  if (vor > .08) r.v += Math.max(-7 * dt, Math.min(RAD.zug * (schub ? 1.35 : 1) * dt, max - r.v)); else if (vor < -.15) r.v = Math.max(-4, r.v - (r.v > 0 ? RAD.bremse : 5) * dt); else r.v -= Math.sign(r.v) * Math.min(Math.abs(r.v), 4.5 * dt);
  const lenk = -q * Math.min(1, Math.abs(r.v) / 4) * (2.1 / (1 + Math.abs(r.v) / 26)) * Math.sign(r.v || 1) * dt; r.dreh += lenk; p.dreh += lenk; r.lage += (q * Math.min(1, Math.abs(r.v) / 14) * .42 - r.lage) * Math.min(1, dt * 6);
  const x = r.x, z = r.z, w = r.v * dt; bewege(r, -Math.sin(r.dreh) * w, -Math.cos(r.dreh) * w, holen, hind); p.x = r.x; p.z = r.z; const ist = Math.hypot(r.x - x, r.z - z), soll = Math.abs(w); let wucht = 0;
  if (soll > 1e-4 && ist < soll * .97) { const t = ist / soll, neu = r.v * Math.max(.0, t * t); wucht = Math.abs(r.v - neu); r.v = neu; } return wucht > 1.5 ? wucht : 0;
}
