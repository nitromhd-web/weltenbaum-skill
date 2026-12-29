// Sechs Implantate mit je drei Stufen, bezahlt mit Bauteilen von besiegten Gegnern.
export const IMPLANTATE = {
  zeit: { name: 'Stauuhr', text: 'Zeit dehnen: länger pro Stufe' }, sprung: { name: 'Sprungsehnen', text: 'Schneller laufen und rennen' }, panzer: { name: 'Hautpanzer', text: 'Weniger Schaden' },
  leise: { name: 'Filzsohlen', text: 'Leisere Schritte' }, speicher: { name: 'Speicherknoten', text: 'Mehr Ladung zum Hacken' }, hand: { name: 'Ruhige Hand', text: 'Weniger Rückstoß, schneller laden' },
};
export const preis = (n) => [12, 26, 48][n] ?? Infinity;
export function werte(s) { const n = (k) => s.implantate[k] || 0; return { zeit: 2 + n('zeit') * 1.2, tempo: 1 + n('sprung') * .1, schutz: n('panzer') * .14, leise: 1 - n('leise') * .25, ladung: 100 + n('speicher') * 30, ruhe: 1 - n('hand') * .22, laden: 1 + n('hand') * .18 }; }
export function ausbauen(s, k) { const n = s.implantate[k] || 0, p = preis(n); if (!IMPLANTATE[k] || s.teile < p) return false; s.teile -= p; s.implantate[k] = n + 1; return true; }
