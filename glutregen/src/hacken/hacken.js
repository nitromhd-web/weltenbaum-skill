// Hacken: Ziel ansehen, Knopf halten, Ladung zahlen.
export const HACKS = { licht: { name: 'Laterne löschen', kosten: 20, dauer: .5 }, kamera: { name: 'Kamera übernehmen', kosten: 25, dauer: .8 }, gegner: { name: 'Augen blenden', kosten: 40, dauer: .9 } };
export const neuerHack = () => ({ ladung: 100, max: 100, schub: 5, fort: 0, ziel: null, sperre: false });
export function hackTakt(h, dt, ziel, druck) {
  if (!druck) h.sperre = false; const k = ziel && HACKS[ziel.art];
  if (!druck || !k || h.sperre || h.ladung < k.kosten || (h.ziel !== null && h.ziel !== ziel.id && h.fort > 0)) { h.fort = 0; h.ziel = null; h.ladung = Math.min(h.max, h.ladung + h.schub * dt); return null; }
  h.ziel = ziel.id; h.fort += dt / k.dauer; if (h.fort < 1) return null; h.fort = 0; h.ziel = null; h.sperre = true; h.ladung -= k.kosten; return ziel;
}
