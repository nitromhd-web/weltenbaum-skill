// Finger, Maus und Tastatur. Links laufen, rechts umsehen.
export const EIN = { x: 0, y: 0, dreh: 0, neig: 0, renn: false };
export function eingabe(el, knauf) {
  const f = new Map(), t = new Set(); let lauf = null; const R = 62;
  const stelle = () => { knauf.hidden = !lauf; if (lauf) { knauf.style.transform = `translate(${lauf.sx}px,${lauf.sy}px)`; knauf.firstElementChild.style.transform = `translate(${EIN.x * R}px,${EIN.y * R}px)`; } };
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture?.(e.pointerId); const s = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .45 && !lauf) lauf = s; f.set(e.pointerId, s); stelle(); });
  el.addEventListener('pointermove', (e) => { const s = f.get(e.pointerId); if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; s.x = e.clientX; s.y = e.clientY;
    if (s === lauf) { let x = (s.x - s.sx) / R, y = (s.y - s.sy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } EIN.x = x; EIN.y = y; EIN.renn = l > 1.35; stelle(); }
    else { const k = e.pointerType === 'mouse' ? .0032 : .0056; EIN.dreh -= dx * k; EIN.neig -= dy * k; } });
  const weg = (e) => { const s = f.get(e.pointerId); f.delete(e.pointerId); if (s && s === lauf) { lauf = null; EIN.x = EIN.y = 0; EIN.renn = false; stelle(); } };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, weg);
  const tasten = () => { const a = (...k) => k.some((c) => t.has(c)) ? 1 : 0; EIN.x = a('KeyD', 'ArrowRight') - a('KeyA', 'ArrowLeft'); EIN.y = a('KeyS', 'ArrowDown') - a('KeyW', 'ArrowUp'); EIN.renn = !!a('ShiftLeft', 'ShiftRight'); };
  addEventListener('keydown', (e) => { if (/^(Key[WASD]|Arrow|Shift)/.test(e.code)) { t.add(e.code); tasten(); if (e.code.startsWith('Arrow')) e.preventDefault(); } });
  addEventListener('keyup', (e) => { if (t.delete(e.code)) tasten(); }); addEventListener('blur', () => { t.clear(); tasten(); });
}
