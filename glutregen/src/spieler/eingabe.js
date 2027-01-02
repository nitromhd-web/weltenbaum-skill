// Finger, Maus und Tastatur. Links laufen, rechts umsehen.
export const EIN = { x: 0, y: 0, dreh: 0, neig: 0, renn: false };
export const KNOPF = { feuer: false, schub: false, zielen: false, zielt: false, hack: false, touch: false };
// Knopf, der beim Halten auch das Umsehen weiterführt, damit ein Daumen reicht
export function taste(el, name, tipp, schalter) { let id = null, x = 0, y = 0;
  el.addEventListener('pointerdown', (e) => { if (id !== null) return; e.preventDefault(); id = e.pointerId; el.setPointerCapture?.(id); x = e.clientX; y = e.clientY; KNOPF.touch = e.pointerType !== 'mouse'; el.classList.add('druck'); if (schalter) { KNOPF[name] = !KNOPF[name]; el.classList.toggle('an', KNOPF[name]); } else if (name) KNOPF[name] = true; else tipp(); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; EIN.dreh -= (e.clientX - x) * .0056; EIN.neig -= (e.clientY - y) * .0056; x = e.clientX; y = e.clientY; });
  const weg = (e) => { if (e.pointerId !== id) return; id = null; el.classList.remove('druck'); if (name && !schalter) KNOPF[name] = false; }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, weg); }
export function eingabe(el, knauf) {
  const f = new Map(), t = new Set(); let lauf = null; const R = 62;
  const stelle = () => { knauf.hidden = !lauf; if (lauf) { knauf.style.transform = `translate(${lauf.sx}px,${lauf.sy}px)`; knauf.firstElementChild.style.transform = `translate(${EIN.x * R}px,${EIN.y * R}px)`; } };
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  const gef = () => document.pointerLockElement === el; el.addEventListener('mousedown', (e) => { if (!document.body.classList.contains('spielt')) return; if (!gef()) { try { el.requestPointerLock?.()?.catch?.(() => {}); } catch { /* Rahmen erlaubt es nicht */ } } KNOPF.touch = false; if (e.button === 2) KNOPF.zielen = true; else if (gef()) KNOPF.feuer = true; });
  addEventListener('mouseup', (e) => { if (e.button === 2) KNOPF.zielen = false; else KNOPF.feuer = false; }); addEventListener('mousemove', (e) => { if (gef()) { EIN.dreh -= e.movementX * .0022; EIN.neig -= e.movementY * .0022; } });
  el.addEventListener('pointerdown', (e) => { if (gef()) return; if (e.pointerType !== 'mouse') KNOPF.touch = true; el.setPointerCapture?.(e.pointerId); const s = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .45 && !lauf) lauf = s; f.set(e.pointerId, s); stelle(); });
  el.addEventListener('pointermove', (e) => { const s = f.get(e.pointerId); if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; s.x = e.clientX; s.y = e.clientY;
    if (s === lauf) { let x = (s.x - s.sx) / R, y = (s.y - s.sy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } EIN.x = x; EIN.y = y; EIN.renn = l > 1.35; stelle(); }
    else { const k = e.pointerType === 'mouse' ? .0032 : .0056; EIN.dreh -= dx * k; EIN.neig -= dy * k; } });
  const weg = (e) => { const s = f.get(e.pointerId); f.delete(e.pointerId); if (s && s === lauf) { lauf = null; EIN.x = EIN.y = 0; EIN.renn = false; stelle(); } };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, weg);
  const tasten = () => { const a = (...k) => k.some((c) => t.has(c)) ? 1 : 0; EIN.x = a('KeyD', 'ArrowRight') - a('KeyA', 'ArrowLeft'); EIN.y = a('KeyS', 'ArrowDown') - a('KeyW', 'ArrowUp'); EIN.renn = !!a('ShiftLeft', 'ShiftRight'); };
  addEventListener('keydown', (e) => { if (e.code === 'Space') { KNOPF.feuer = true; e.preventDefault(); } if (e.code === 'KeyE') KNOPF.hack = true; if (/^(Key[WASD]|Arrow|Shift)/.test(e.code)) { t.add(e.code); tasten(); if (e.code.startsWith('Arrow')) e.preventDefault(); } });
  addEventListener('keyup', (e) => { if (e.code === 'Space') KNOPF.feuer = false; if (e.code === 'KeyE') KNOPF.hack = false; if (t.delete(e.code)) tasten(); }); addEventListener('blur', () => { t.clear(); KNOPF.feuer = KNOPF.hack = false; tasten(); });
}
