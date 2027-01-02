// Eigene Schilder für Morrhafen, zur Laufzeit gemalt: links 16 breite, rechts 16 hohe Felder.
import * as THREE from 'three';
const BREIT = ['TANGBAR', 'NUDELKAI', 'SALZ+STROM', 'ORTHA IMPLANT', 'LOTSE 24H', 'TRANHAUS', 'MORRFÄHRE', 'DEICHWERK AG', 'FLUT +2,1 M', 'KIEMEN & CO', 'ROSTLAUBE', 'PFAND EBBE', 'KRABBE HEISS', 'TIEFSCHLAF', 'SIEL FUNK', 'ANKERPLATZ'];
const HOCH = ['TANG', 'NUDEL', 'ORTHA', 'LOTSE', 'STROM', 'EBBE', 'SIEL', 'ROST', 'KRAN', 'FLUT', 'SALZ', 'TRAN', 'LUV', 'DOCK 9', 'MOLE', 'KOJE'];
export const FARBEN = ['#ffb04a', '#5aa0ff', '#ff6a4d', '#f4e6c8', '#a884ff', '#ffcf7a'];

function zeichen(g, i, x, y, s) { // schlichte eigene Symbole aus Bögen und Strichen
  g.save(); g.translate(x, y); g.lineWidth = s * 0.13; g.lineCap = 'round'; g.beginPath();
  if (i % 4 === 0) for (let k = -1; k < 2; k++) { g.moveTo(-s * .45, k * s * .28); g.bezierCurveTo(-s * .15, k * s * .28 - s * .25, s * .15, k * s * .28 + s * .25, s * .45, k * s * .28); }
  else if (i % 4 === 1) { g.arc(0, -s * .3, s * .13, 0, 7); g.moveTo(0, -s * .15); g.lineTo(0, s * .42); g.moveTo(-s * .4, s * .1); g.quadraticCurveTo(0, s * .72, s * .4, s * .1); }
  else if (i % 4 === 2) { g.arc(0, 0, s * .42, .6, 5.6); g.moveTo(-s * .1, 0); g.lineTo(s * .45, 0); }
  else { g.moveTo(-s * .4, s * .4); g.lineTo(-s * .4, -s * .4); g.lineTo(s * .4, -s * .4); g.lineTo(s * .4, -s * .05); }
  g.stroke(); g.restore();
}

export function schilderBild() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const g = c.getContext('2d'); g.fillStyle = '#050708'; g.fillRect(0, 0, 2048, 1024);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const schrift = (px) => `800 ${px}px "Big Shoulders Display","Arial Narrow","Roboto Condensed","Liberation Sans Narrow",Arial,sans-serif`;
  const feld = (x, y, w, h, i, malen) => {
    const f = FARBEN[i % FARBEN.length], voll = i % 3 === 0;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (voll) { g.fillStyle = f; g.globalAlpha = .82; g.fillRect(x + 5, y + 5, w - 10, h - 10); g.globalAlpha = 1; g.fillStyle = g.strokeStyle = '#0a0d0e'; }
    else { g.strokeStyle = f; g.lineWidth = 5; g.strokeRect(x + 9, y + 9, w - 18, h - 18); g.fillStyle = f; g.shadowColor = f; g.shadowBlur = 20; }
    malen(); g.restore();
  };
  BREIT.forEach((t, i) => { const x = (i % 2) * 512, y = (i >> 1) * 128;
    feld(x, y, 512, 128, i, () => { g.font = schrift(92); zeichen(g, i, x + 62, y + 64, 60); g.fillText(t, x + 295, y + 68, 375); }); });
  HOCH.forEach((t, i) => { const x = 1024 + (i % 8) * 128, y = (i >> 3) * 512;
    feld(x, y, 128, 512, i + 1, () => { zeichen(g, i + 1, x + 64, y + 66, 66); const n = t.length, s = Math.min(84, 370 / n); g.font = schrift(s);
      [...t].forEach((b, k) => g.fillText(b, x + 64, y + 128 + (k + .5) * 368 / n)); }); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}
export const uvBreit = (i) => { i = i % 16; const x = (i % 2) / 4, y = (i >> 1) / 8; return [x, 1 - y - 1 / 8, x + 1 / 4, 1 - y]; };
export const uvHoch = (i) => { i = i % 16; const x = .5 + (i % 8) / 16, y = (i >> 3) / 2; return [x, 1 - y - 1 / 2, x + 1 / 16, 1 - y]; };
