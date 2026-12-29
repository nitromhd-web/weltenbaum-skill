// Laufen mit fester Welt: kleine Teilschritte, Achsen getrennt, dadurch Gleiten an Wänden.
import { BLOCK, imWasser } from '../welt/plan.js';
export const RADIUS = 0.38;

export function frei(x, z, holen) {
  if (imWasser(x, z, RADIUS)) return false;
  const cx = Math.floor(x / BLOCK), cz = Math.floor(z / BLOCK);
  for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) {
    const lx = x - i * BLOCK, lz = z - j * BLOCK;
    if (lx < -RADIUS || lz < -RADIUS || lx > BLOCK + RADIUS || lz > BLOCK + RADIUS) continue;
    for (const f of holen(i, j).fest)
      if (lx > f.x0 - RADIUS && lx < f.x1 + RADIUS && lz > f.z0 - RADIUS && lz < f.z1 + RADIUS) return false;
  }
  return true;
}

export function bewege(p, dx, dz, holen) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2)), sx = dx / n, sz = dz / n;
  for (let i = 0; i < n; i++) {
    if (sx && frei(p.x + sx, p.z, holen)) p.x += sx;
    if (sz && frei(p.x, p.z + sz, holen)) p.z += sz;
  }
}
