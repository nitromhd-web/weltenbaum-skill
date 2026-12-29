// Verhalten der Gegner als Zustände: streife, verdacht, suche, angriff, rueckzug, tot.
import { sichtFrei, weg } from '../welt/sicht.js';
import { bewege } from '../spieler/bewegung.js';
export const ARTEN = {
  wache: { name: 'Deichwache', leben: 90, tempo: 2.9, sicht: 32, reichweite: 24, salve: 3, pause: 1.5, schaden: 7, teile: 6 },
  laeufer: { name: 'Bandenläufer', leben: 65, tempo: 4.7, sicht: 28, reichweite: 9, salve: 2, pause: .85, schaden: 6, teile: 5 },
  drohne: { name: 'Spürdrohne', leben: 40, tempo: 3.9, sicht: 38, reichweite: 18, salve: 4, pause: 1.9, schaden: 4, teile: 7, fliegt: true },
  schwerer: { name: 'Schleusenbrecher', leben: 260, tempo: 1.9, sicht: 28, reichweite: 16, salve: 6, pause: 2.3, schaden: 8, teile: 14 },
};
export const neuerGegner = (art, x, z, samen) => ({ art, x, z, samen, dreh: 0, leben: ARTEN[art].leben, zustand: 'streife', gewahr: 0, uhr: 0, ziel: null, pfad: [], pfadUhr: 0, route: [[x, z]], ri: 0, warte: .5, salve: 0, blind: 0, schmerz: 0, tempo: 0, zurueck: false });
const drehZu = (g, w, dt, v = 6) => { const d = Math.atan2(Math.sin(w - g.dreh), Math.cos(w - g.dreh)); g.dreh += Math.max(-v * dt, Math.min(v * dt, d)); };
const setze = (g, z) => { if (g.zustand !== z) { g.zustand = z; g.uhr = 0; g.pfad = []; g.pfadUhr = 0; } };
function gehe(g, x, z, v, dt, holen) {
  if (Math.hypot(x - g.x, z - g.z) < .6) { g.tempo = 0; return true; } let tx = x, tz = z;
  if (!ARTEN[g.art].fliegt && !sichtFrei(g.x, g.z, x, z, holen)) { g.pfadUhr -= dt; if (g.pfadUhr <= 0) { g.pfad = weg(g.x, g.z, x, z, holen); g.pfadUhr = 1.2 + (g.samen % 7) * .1; }
    while (g.pfad.length && Math.hypot(g.pfad[0][0] - g.x, g.pfad[0][1] - g.z) < .7) g.pfad.shift(); if (!g.pfad.length) { g.tempo = 0; return true; } [tx, tz] = g.pfad[0]; }
  const dx = tx - g.x, dz = tz - g.z, l = Math.hypot(dx, dz) || 1, s = Math.min(l, v * dt), ox = g.x, oz = g.z; bewege(g, dx / l * s, dz / l * s, holen); drehZu(g, Math.atan2(dx, dz), dt); g.tempo = Math.hypot(g.x - ox, g.z - oz) / dt; return false;
}
export function denke(g, dt, s, holen) {
  if (g.zustand === 'tot') return []; const A = ARTEN[g.art], aus = [], dx = s.x - g.x, dz = s.z - g.z, w = Math.hypot(dx, dz), zu = Math.atan2(dx, dz); g.uhr += dt; g.schmerz = Math.max(0, g.schmerz - dt * 4);
  if (g.blind > 0) { g.blind -= dt; g.tempo = 0; g.salve = 0; return aus; }
  const weite = A.sicht * (g.zustand === 'angriff' ? 1.4 : 1) * (s.geduckt ? .55 : 1) * (s.dunkel ? .5 : 1), win = Math.abs(Math.atan2(Math.sin(zu - g.dreh), Math.cos(zu - g.dreh)));
  const sieht = !s.tot && w < weite && (g.zustand === 'angriff' || win < 1.05 || w < 1.6) && sichtFrei(g.x, g.z, s.x, s.z, holen); 
  g.gewahr = Math.max(0, Math.min(1, g.gewahr + (sieht ? dt * (.8 + 1.8 * (1 - w / weite)) : -dt * .22))); if (sieht) g.ziel = [s.x, s.z];
  if (s.laut > w && g.zustand !== 'angriff') { g.ziel = [s.x, s.z]; g.gewahr = Math.max(g.gewahr, .5); if (g.zustand === 'streife') setze(g, 'verdacht'); }
  if (g.gewahr >= 1 && sieht && g.zustand !== 'angriff' && g.zustand !== 'rueckzug') { setze(g, 'angriff'); g.warte = .45 + (g.samen % 5) * .08; g.salve = 0; aus.push({ art: 'alarm' }); }
  if (g.zustand === 'streife') { g.warte -= dt; const [x, z] = g.route[g.ri % g.route.length]; if (g.warte > 0) g.tempo = 0; else if (gehe(g, x, z, A.tempo * .42, dt, holen)) { g.ri++; g.warte = 1.5 + (g.samen % 4) * .5; } if (g.gewahr > .4) setze(g, 'verdacht'); }
  else if (g.zustand === 'verdacht') { if (g.uhr < .8) { g.tempo = 0; drehZu(g, Math.atan2(g.ziel[0] - g.x, g.ziel[1] - g.z), dt, 4); } else if (gehe(g, ...g.ziel, A.tempo * .55, dt, holen)) setze(g, 'suche'); if (g.uhr > 14) setze(g, 'suche'); }
  else if (g.zustand === 'suche') { const k = Math.floor(g.uhr / 3), a = g.samen * 1.7 + k * 2.2, r = k ? 7 : 0; if (gehe(g, g.ziel[0] + Math.sin(a) * r, g.ziel[1] + Math.cos(a) * r, A.tempo * .7, dt, holen)) drehZu(g, a + Math.sin(g.uhr * 1.6) * 1.2, dt, 2.2); if (g.uhr > 15) { setze(g, 'streife'); g.gewahr = 0; } }
  else if (g.zustand === 'angriff') {
    if (!g.zurueck && g.leben < A.leben * .3 && g.art !== 'drohne' && g.art !== 'schwerer') { g.zurueck = true; setze(g, 'rueckzug'); return aus; }
    if (sieht) { g.uhr = 0; g.warte -= dt; if (w > A.reichweite) gehe(g, s.x, s.z, A.tempo, dt, holen); else { const q = Math.sin(g.samen + (g.salve ? 0 : g.warte * 2)) * A.tempo * .35 * dt, ox = g.x, oz = g.z; if (!g.salve) bewege(g, Math.cos(zu) * q, -Math.sin(zu) * q, holen); g.tempo = Math.hypot(g.x - ox, g.z - oz) / dt; } drehZu(g, zu, dt, 7);
      if (g.warte <= 0 && w < A.reichweite * 1.25) { aus.push({ art: 'schuss', schaden: A.schaden, trifft: Math.max(.12, .62 - w * .014) * (g.salve === 0 ? .3 : 1) * (s.geduckt ? .75 : 1) }); g.salve++; if (g.salve >= A.salve) { g.salve = 0; g.warte = A.pause; } else g.warte = .14; } }
    else { g.salve = 0; if (gehe(g, ...g.ziel, A.tempo, dt, holen) || g.uhr > 6) setze(g, 'suche'); }
  } else if (g.zustand === 'rueckzug') { const l = w || 1; gehe(g, g.x - dx / l * 6, g.z - dz / l * 6, A.tempo * 1.1, dt, holen); if (g.uhr > 3.5) setze(g, sieht ? 'angriff' : 'suche'); }
  return aus;
}
export function treffer(g, n, x, z) { if (g.zustand === 'tot') return false; g.leben -= n; g.schmerz = 1; g.ziel = [x, z]; g.gewahr = 1; if (g.leben <= 0) { g.leben = 0; setze(g, 'tot'); g.tempo = 0; return true; } if (g.zustand !== 'rueckzug') setze(g, 'angriff'); g.warte = Math.max(g.warte, .3); return false; }
