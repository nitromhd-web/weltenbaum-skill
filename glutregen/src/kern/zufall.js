// Fester Zufall je Ort: gleiche Eingaben ergeben immer denselben Wert in [0,1).
export function hash(a, b, c = 0, d = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1440662683) ^ Math.imul(d | 0, 951274213);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const mod = (a, n) => ((a % n) + n) % n;
