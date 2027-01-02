// Was hinter dem Rücken oder weit weg liegt, muss nicht gezeichnet werden. b = { x, z, dreh } oder null für alles.
export function imBlick(b, x, z, nah = 8, weit = 130) {
  if (!b) return true; const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d < nah) return true; if (d > weit) return false;
  return -Math.sin(b.dreh) * dx - Math.cos(b.dreh) * dz > d * .36; // knapp 69 Grad nach jeder Seite
}
