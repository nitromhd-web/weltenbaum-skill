// Vier eigene Waffen als reine Daten, Feuertakt auf fester Uhr.
export const WAFFEN = {
  niet: { name: 'Nietpistole', schaden: 24, kopf: 2.4, rate: 5, magazin: 14, reserve: 70, laden: 1.25, streu: .006, rueck: .018, nah: 22, fern: 55, rest: .6, laut: 26, kugeln: 1, auto: true },
  harpune: { name: 'Harpunengewehr', schaden: 95, kopf: 2.2, rate: .9, magazin: 4, reserve: 20, laden: 2, streu: .001, rueck: .06, nah: 60, fern: 110, rest: .8, laut: 14, kugeln: 1, auto: false },
  schrot: { name: 'Schrotwerfer', schaden: 13, kopf: 1.5, rate: 1.5, magazin: 6, reserve: 30, laden: 1.9, streu: .055, rueck: .07, nah: 7, fern: 22, rest: .2, laut: 42, kugeln: 9, auto: true },
  klinge: { name: 'Funkenklinge', schaden: 60, kopf: 1.3, rate: 1.8, magazin: Infinity, reserve: 0, laden: 0, streu: 0, rueck: 0, nah: 2.6, fern: 2.7, rest: 0, laut: 3, kugeln: 1, auto: true, nahkampf: true },
};
export const REIHE = Object.keys(WAFFEN);
export const neueWaffe = (id) => ({ id, magazin: WAFFEN[id].magazin, reserve: WAFFEN[id].reserve, uhr: 0, frei: 0, ladung: 0, alt: false });
export function nachladen(w) { const d = WAFFEN[w.id]; if (w.ladung > 0 || w.magazin >= d.magazin || w.reserve <= 0) return false; w.ladung = d.laden; return true; }
export function waffenTakt(w, dt, druck) {
  const d = WAFFEN[w.id], neu = druck && !w.alt; w.alt = druck; w.uhr += dt;
  if (w.ladung > 0) { w.ladung -= dt; if (w.ladung <= 0) { w.ladung = 0; const n = Math.min(d.magazin - w.magazin, w.reserve); w.magazin += n; w.reserve -= n; w.frei = w.uhr; } return 0; }
  if (!druck || (!d.auto && !neu)) return 0; if (w.magazin <= 0) { nachladen(w); return 0; }
  const takt = 1 / d.rate; let n = 0; if (w.frei < w.uhr - dt - 1e-9) w.frei = w.uhr;
  while (w.frei <= w.uhr + 1e-9 && w.magazin > 0) { n++; w.magazin--; w.frei += takt; if (!d.auto) break; } return n;
}
export function schaden(id, weite, kopf) { const d = WAFFEN[id], t = Math.min(1, Math.max(0, (weite - d.nah) / (d.fern - d.nah))); return d.schaden * (1 + (d.rest - 1) * t) * (kopf ? d.kopf : 1); }
