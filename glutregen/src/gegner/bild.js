// Eigene Gegnerfiguren aus festen Teilen: je Art ein Netz pro Teil, gezeichnet als Instanzen.
import * as THREE from 'three';
import { Bau, lin } from '../welt/bauen.js';
import { huelle, oval, fase } from '../welt/formen.js';
import { TYP } from '../welt/stoffe.js';
const D = lin('#17181d'), M = lin('#3d4047'), L = TYP.LICHT, T = TYP.LACK, W = 24;
const FARBE = { wache: [lin('#2a3554'), lin('#5aa0ff')], laeufer: [lin('#6a3a24'), lin('#ff6a4d')], schwerer: [lin('#4c4236'), lin('#ffb04a')], drohne: [lin('#44414f'), lin('#a884ff')] };
const rohr = (b, y0, r0, y1, r1, f, x = 0, z = 0, typ = TYP.LACK, w = 1, n = 12) => huelle(b, [oval(y0, r0, r0, x, z, n), oval(y1, r1, r1, x, z, n)], f, typ, { w, zu: false });
function teile(art) { // jedes Teil mit Drehpunkt im Ursprung, Blick nach +z
  const [f, l] = FARBE[art], k = { rumpf: new Bau(), kopf: new Bau(), arm: new Bau(), bein: new Bau() }, { rumpf: r, kopf, arm, bein } = k;
  if (art === 'drohne') { rohr(r, -.16, .12, 0, .42, f); rohr(r, 0, .42, .1, .4, D); rohr(r, .1, .4, .24, .1, f); rohr(r, -.02, .43, .02, .43, l, 0, 0, L, 1.6); kopf.kiste(-.09, -.24, .16, .09, -.08, .4, T, D); kopf.kiste(-.05, -.2, .4, .05, -.12, .42, L, l, 0, 4); arm.kiste(0, -.03, -.03, .5, .03, .03, T, M); rohr(arm, -.02, .24, .04, .24, D, .6); return k; }
  const kasten = (b) => { b.kiste = (a, c, d, e, h, i, typ, f, sa, w = 1) => fase(b, a, c, d, e, h, i, f, typ, .022, { w }); }; [r, kopf, arm, bein].forEach(kasten); const g = art === 'schwerer' ? 1.35 : 1; rohr(r, 0, .17 * g, .32, .2 * g, D); rohr(r, .2, .23 * g, .58, .27 * g, f); rohr(r, .58, .27 * g, .66, .1, f); r.kiste(-.2 * g, .28, .12, .2 * g, .52, .3 * g, T, f); r.kiste(-.13, .4, .3 * g, .13, .43, .31 * g, L, l, 0, 1.4); r.kiste(-.19 * g, .12, -.38 * g, .19 * g, .56, -.14, T, art === 'schwerer' ? f : M);
  if (art === 'wache') { rohr(kopf, 0, .11, .1, .14, D); rohr(kopf, .1, .14, .25, .13, f); rohr(kopf, .25, .13, .3, .02, f); kopf.kiste(-.1, .12, .1, .1, .17, .155, L, l, 0, 3); rohr(r, -.28, .27, .06, .19, f); }
  else if (art === 'laeufer') { rohr(kopf, 0, .1, .2, .12, lin('#7b5642')); rohr(kopf, .1, .15, .32, .06, f); rohr(kopf, .0, .16, .1, .16, D); for (const x of [-.055, .055]) kopf.kiste(x - .03, .12, .1, x + .03, .16, .15, L, l, 0, 3); }
  else { rohr(kopf, -.04, .2, .16, .19, f); rohr(kopf, .16, .19, .24, .05, M); kopf.kiste(-.13, .03, .15, .13, .08, .2, L, l, 0, 3); for (const x of [-.44, .44]) r.kiste(x - .16, .48, -.2, x + .16, .74, .2, T, f); for (const x of [-.12, .12]) rohr(r, .1, .1, .7, .1, M, x, -.5); }
  rohr(arm, -.6, .05 * g, 0, .085 * g, f); arm.kiste(-.06, -.7, -.05, .06, -.58, .07, T, D); rohr(bein, -.78, .07 * g, 0, .105 * g, D); bein.kiste(-.08 * g, -.86, -.1, .08 * g, -.74, .17, T, M); return k;
}
export function waffeGegner(art) { const b = new Bau(), g = art === 'schwerer' ? 1.5 : 1; b.kiste(-.035 * g, -.05, -.18, .035 * g, .05, .3 * g, T, M); b.kiste(-.018, -.01, .3 * g, .018, .03, .55 * g, T, D); b.kiste(-.03, -.17, -.1, .03, -.05, -.03, T, D); return b.netz(); }
const P = new THREE.Matrix4(), A = new THREE.Matrix4(), O = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), G = new THREE.Vector3(), NULL = new THREE.Matrix4().makeScale(0, 0, 0);
export class GegnerBild {
  constructor(scn, stoff) { this.n = {}; for (const art of Object.keys(FARBE)) { const t = teile(art), s = {}; const neu = (geo, n) => { const m = new THREE.InstancedMesh(geo, stoff, n); m.frustumCulled = false; m.count = 0; scn.add(m); return m; };
    s.rumpf = neu(t.rumpf.netz(), W); s.kopf = neu(t.kopf.netz(), W); s.arm = neu(t.arm.netz(), W * (art === 'drohne' ? 4 : 2)); if (art !== 'drohne') { s.bein = neu(t.bein.netz(), W * 2); s.waffe = neu(waffeGegner(art), W); } this.n[art] = s; } }
  teil(m, i, x, y, z, rx, ry, rz) { E.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(E); G.setScalar(1); m.setMatrixAt(i, A.compose(O.set(x, y, z), Q, G).premultiply(P)); }
  zeichne(liste, ox, oz, zeit) {
    const z = {}; for (const a in this.n) z[a] = 0;
    for (const g of liste) { const s = this.n[g.art], i = z[g.art]; if (i >= W) continue; z[g.art]++; const tot = g.zustand === 'tot', f = tot ? Math.min(1, g.uhr2 * 2.6) : 0, ang = g.zustand === 'angriff', gr = g.art === 'schwerer' ? 1.22 : 1;
      if (g.art === 'drohne') { const y = tot ? Math.max(.3, 3 - g.uhr2 * g.uhr2 * 6) : 3 + Math.sin(zeit * 2 + g.samen) * .15; E.set(tot ? f * .6 : -g.tempo * .05 + g.schmerz * .3, g.dreh, tot ? f : 0, 'YXZ'); P.compose(O.set(g.x - ox, y, g.z - oz), Q.setFromEuler(E), G.setScalar(1)); this.teil(s.rumpf, i, 0, 0, 0, 0, 0, 0); this.teil(s.kopf, i, 0, 0, 0, 0, Math.sin(zeit) * (ang ? 0 : .5), 0); for (let k = 0; k < 4; k++) this.teil(s.arm, i * 4 + k, 0, .04, 0, 0, .785 + k * 1.571, 0); continue; }
      const t = g.gang || 0, w = Math.min(1, g.tempo / 3), sw = Math.sin(t) * .75 * w, atm = Math.sin(zeit * 1.8 + g.samen) * .012; E.set(-f * 1.5, g.dreh, 0, 'YXZ'); P.compose(O.set(g.x - ox, (.02 + f * .12) * gr + Math.abs(Math.cos(t)) * .035 * w, g.z - oz), Q.setFromEuler(E), G.setScalar(gr));
      const bl = g.blind > 0 ? Math.sin(zeit * 22) * .12 : 0, vor = w * .16 - g.schmerz * .3; this.teil(s.rumpf, i, 0, .9 + atm, 0, vor, bl, 0); this.teil(s.kopf, i, 0, 1.55 + atm, vor * .5, g.blind > 0 ? .5 : 0, g.zustand === 'suche' ? Math.sin(zeit * 1.7 + g.samen) * .8 : bl, 0);
      const h = ang ? -1.42 : -.55, b = g.art === 'schwerer' ? .4 : .29; this.teil(s.arm, i * 2, -b, 1.42 + atm, 0, ang ? h : -sw - .15, 0, -.08); this.teil(s.arm, i * 2 + 1, b, 1.42 + atm, 0, h, ang ? -.35 : 0, .05); this.teil(s.bein, i * 2, -.11, .88, 0, sw, 0, 0); this.teil(s.bein, i * 2 + 1, .11, .88, 0, -sw, 0, 0);
      if (tot) s.waffe.setMatrixAt(i, NULL); else this.teil(s.waffe, i, ang ? -.04 : -.24, ang ? 1.4 : 1.02, ang ? .55 : .36, ang ? 0 : .5, 0, 0);
    }
    for (const a in this.n) for (const k in this.n[a]) { const m = this.n[a][k]; m.count = z[a] * (k === 'arm' ? (a === 'drohne' ? 4 : 2) : k === 'bein' ? 2 : 1); m.instanceMatrix.needsUpdate = true; }
  }
}
