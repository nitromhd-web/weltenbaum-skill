// Leuchtwal über dem Kranmarkt und Lichtfische über den Kanälen: das eigene Wahrzeichen von Morrhafen.
import * as THREE from 'three';
import { BLOCK } from './plan.js';
import { Bau } from './bauen.js';
import { huelle } from './formen.js';
import { hash, mod } from '../kern/zufall.js';
const ring = (z, rx, ry, y = 0, n = 18) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a); return [c * rx, y + s * ry * (s < 0 ? .8 : 1), z]; });
const flosse = (b, a, f, o) => { for (const s of [-1, 1]) huelle(b, a.map(([x, y, z, l, d]) => [[s * x, y, z - l / 2], [s * x, y + d, z], [s * x, y, z + l / 2], [s * x, y - d, z]]), f, 0, o); };
function wal() {
  const b = new Bau(), f = [.30, .42, 1], o = { samen: 1, w: 19 }; huelle(b, [ring(9.3, .5, .35, -.5), ring(8.6, 1.5, 1.2, -.3), ring(7, 2.1, 1.9, 0), ring(4.5, 2.4, 2.3, .1), ring(1.5, 2.3, 2.3, .1), ring(-2, 1.75, 1.8, .2), ring(-5, 1.0, 1.05, .35), ring(-7.5, .45, .5, .5), ring(-9, .2, .24, .55)], f, 0, o);
  flosse(b, [[2, -1, 4.6, 2, .25], [3.6, -1.7, 3.6, 1.9, .16], [5.4, -2.3, 2.1, 1.2, .09], [6.5, -2.4, 1, .3, .03]], [.55, .4, 1], o); flosse(b, [[.05, .55, -8.6, 1.4, .18], [1.5, .6, -9.2, 1.5, .12], [3, .7, -10.1, .9, .06], [3.7, .75, -10.9, .2, .02]], [.55, .4, 1], o);
  for (const s of [-1, 1]) { const q = [s * 2.12, -.35, 6.4]; huelle(b, [-.16, -.1, .1, .16].map((z, i) => Array.from({ length: 8 }, (_, k) => { const a = k / 8 * 6.28319, r = i % 3 ? .2 : .08; return [q[0] + Math.sin(a) * r * .4, q[1] + Math.cos(a) * r, q[2] + z]; })), f, 0, { samen: 2, w: 19 }); } return b.netz();
}
function fisch() { const b = new Bau(), f = [1, 1, 1], o = { samen: 0, w: 1 }; huelle(b, [ring(.5, .02, .03, 0, 8), ring(.36, .08, .12, 0, 8), ring(.1, .11, .19, 0, 8), ring(-.2, .05, .1, 0, 8), ring(-.34, .015, .035, 0, 8), ring(-.55, .01, .2, 0, 8)], f, 0, o); return b.netz(); }
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), G = new THREE.Vector3(), F = ['#ff7a3c', '#5a8cff', '#a884ff', '#ffb04a'].map((c) => new THREE.Color(c));
export class Holo {
  constructor(scn, stoff, n = 36) { this.wal = new THREE.Mesh(wal(), stoff); this.wal.frustumCulled = false; this.wal.renderOrder = 9; this.f = new THREE.InstancedMesh(fisch(), stoff, n); this.f.frustumCulled = false; this.f.renderOrder = 9; for (let i = 0; i < n; i++) this.f.setColorAt(i, F[Math.floor(i / 6) % 4]); this.anz = n; scn.add(this.wal, this.f); }
  takt(t, sp, ur) {
    const z = mod(t * 2.7 + 175, 420) - 250, y = 20.5 + Math.sin(t * .23) * 1.2; this.wal.position.set(Math.sin(t * .11) * 1.6 - ur.x * BLOCK, y, z - ur.z * BLOCK); this.wal.rotation.set(Math.cos(t * .23) * -.05, Math.cos(t * .11) * .07, Math.sin(t * .4) * .06); this.wal.visible = Math.hypot(sp.x, sp.z - z) < 240;
    const k = Math.round((sp.x / BLOCK - 1) / 5) * 5 + 1; this.f.visible = Math.abs(k * BLOCK - sp.x) < 130; if (!this.f.visible) return;
    for (let i = 0; i < this.anz; i++) { const s = Math.floor(i / 6), r = s % 2 ? 1 : -1, a = t * (.8 + hash(s, 41) * .6) * r + hash(s, 42) * 200 + (i % 6) * .75, zq = sp.z - 75 + mod(a - (sp.z - 75), 150), x = Math.sin(a * .22 + i) * 2.2, h = 2.1 + s * .55 + Math.sin(a * .35 + i * 1.3) * .5;
      const rand = Math.min(1, Math.max(0, (75 - Math.abs(zq - sp.z)) / 12)); P.set((k - ur.x) * BLOCK + x, h, zq - ur.z * BLOCK); E.set(0, (r > 0 ? 0 : Math.PI) + Math.cos(a * .22 + i) * .35 * r, 0); this.f.setMatrixAt(i, M.compose(P, Q.setFromEuler(E), G.setScalar(rand * (.9 + hash(i, 43) * .7)))); } this.f.instanceMatrix.needsUpdate = true;
  }
}
