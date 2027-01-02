// Eigene Fahrzeuge: schwebende Bootsrümpfe mit Kiellicht. Farbe je Instanz, -1 im Rot-Kanal heißt Instanzfarbe.
import * as THREE from 'three';
import { imBlick } from '../kern/blick.js';
import { Bau, lin, schein } from './bauen.js';
import { fase, rumpf, huelle, oval, reif, schlauch } from './formen.js';
import { TYP } from './typen.js';
export const LACKE = ['#7d2b1c', '#1d3157', '#a8702a', '#3c2c56', '#8f8a82', '#22252e', '#5b1f30', '#31415f', '#b5531f'].map((c) => new THREE.Color(c)); const KIEL = ['#5aa0ff', '#ffb04a', '#a884ff', '#ff6a4d'].map((c) => new THREE.Color(c));
const I = [-1, 1, 0], ID = [-1, .5, 0], D = lin('#101218'), GR = lin('#3b3e47'), L = TYP.LICHT, W = lin('#ffe2b8'), R = lin('#ff3a22'), A = lin('#ffb04a');
function lichter(g, l, b, stark = 1) { // Kegel, Lichtteppich vorn, Rückschein, Kielschein
  for (const s of [-1, 1]) g.quad([s * b * .6 - .3, .07, l], [s * b * .6 + .3, .07, l], [s * b + 2.1 * s * .6 + 1.8, .07, l + 15], [s * b + 2.1 * s * .6 - 1.8, .07, l + 15], [0, 1, 0], [0, 0, 1, 1], W, [3, 0, .5 * stark, 1]);
  schein(g, 0, .06, l + 4, b * 2.2, 4.6, W, .32 * stark); schein(g, 0, .06, -l - 1.2, b * 1.7, 2.2, R, .34); schein(g, 0, .05, 0, b * 1.9, l * 1.35, I, .5);
  g.quad([-b * .7, .5, l + .05], [b * .7, .5, l + .05], [b * .7, .95, l + .05], [-b * .7, .95, l + .05], [0, 0, 1], [0, 0, 1, 1], W, [0, 0, .5, 1]);
}
const BAU = {
  kabine(b, g) {
    rumpf(b, [[-2.25, .5, .72, .98, .5, .82, .66], [-1.9, .3, .66, 1.06, .66, .95, .8], [.5, .27, .6, .98, .7, .97, .82], [1.65, .31, .58, .84, .52, .82, .58], [2.3, .48, .6, .7, .12, .4, .24]], I);
    rumpf(b, [[-1.75, .98, 1.06, 1.12, .68, .66, .5], [-.95, 1, 1.28, 1.56, .78, .72, .54], [.35, .96, 1.22, 1.54, .77, .71, .5], [1.25, .84, .92, .96, .6, .57, .44]], D);
    fase(b, -.52, 1.545, -.95, .52, 1.6, .36, I); fase(b, -.3, 1.6, -.6, .3, 1.68, -.45, GR, TYP.LACK); for (const s of [-1, 1]) { fase(b, s * .76 - .035, .98, -.4, s * .76 + .035, 1.5, -.33, I); // Säulen, Flossen, Spiegel
      fase(b, s * .8 - .03, 1, -2.35, s * .8 + .03, 1.3, -1.5, I, TYP.LACK, .02); fase(b, Math.min(s * .8, s * 1.08), 1, .78, Math.max(s * .8, s * 1.08), 1.13, .92, ID); b.kiste(s * .58 - .17, .66, 1.94, s * .58 + .13, .72, 2.0, L, W, 0, 5); b.kiste(s * .955 - .012, .6, -1.6, s * .955 + .012, .625, 1.1, L, I, 0, 1.6); fase(b, s * .45 - .16, .2, -1.7, s * .45 + .16, .34, 1.3, GR, TYP.LACK, .04); }
    b.kiste(-.72, .84, -2.24, .72, .89, -2.2, L, R, 0, 3.4); b.kiste(-.3, .6, -2.27, .3, .74, -2.24, TYP.METALL, GR); lichter(g, 2.2, .95);
  },
  karren(b, g) {
    rumpf(b, [[1.6, .35, .9, 1.5, .95, 1.1, 1.05], [3.1, .35, .9, 1.5, .95, 1.1, 1.02], [3.85, .55, .95, 1.3, .6, .8, .7]], I); rumpf(b, [[1.6, 1.5, 2, 2.55, 1.02, .98, .86], [2.7, 1.5, 2, 2.5, 1, .96, .82], [3.35, 1.46, 1.6, 1.7, .9, .86, .76]], D); fase(b, -.9, 2.52, 1.5, .9, 2.66, 2.75, I, TYP.LACK, .04);
    for (const x of [-.6, -.2, .2, .6]) b.kiste(x - .08, 2.66, 2.5, x + .08, 2.74, 2.62, L, A, 0, 3); fase(b, -1, .35, -3.85, 1, .62, 1.7, GR, TYP.METALL, .05); b.kiste(-1.1, .64, -3.8, 1.1, 3.2, 1.35, TYP.CONTAINER, I, .3);
    for (const s of [-1, 1]) { b.kiste(s * .68 - .2, .95, 3.62, s * .68 + .2, 1.03, 3.72, L, W, 0, 5); for (let z = -3.5; z < 1.4; z += .8) b.kiste(s * 1.12 - .012, .7, z, s * 1.12 + .012, .75, z + .22, L, A, 0, 1.8); b.kiste(s * .8 - .22, .5, -3.9, s * .8 + .22, .6, -3.84, L, R, 0, 3.4); fase(b, s * .62 - .25, .14, -3.5, s * .62 + .25, .36, 3.2, D, TYP.LACK, .06); } lichter(g, 3.8, 1.1);
  },
  schlitten(b, g) { // Lieferschlitten mit Fahrer
    rumpf(b, [[-1.45, .4, .55, .72, .25, .36, .3], [-.5, .25, .48, .7, .3, .4, .32], [.6, .24, .46, .66, .26, .38, .26], [1.45, .42, .52, .62, .06, .16, .1]], I); fase(b, -.42, .74, -1.5, .42, 1.42, -.72, I, TYP.LACK, .05); b.kiste(-.34, .86, -1.53, .34, .92, -1.5, L, R, 0, 3); b.kiste(-.43, 1.2, -1.4, .43, 1.25, -.8, L, A, 0, 1.3);
    huelle(b, [oval(.72, .17, .16, 0, -.3), oval(1, .15, .11, 0, -.26), oval(1.28, .2, .12, 0, -.16), oval(1.38, .08, .08, 0, -.12)], lin('#2b3040')); huelle(b, [oval(1.38, .1, .11, 0, -.08), oval(1.5, .135, .15, 0, -.08), oval(1.6, .12, .14, 0, -.09), oval(1.67, .05, .06, 0, -.1)], ID, TYP.LACK); b.kiste(-.09, 1.46, .05, .09, 1.53, .075, L, A, 0, 1.6);
    for (const s of [-1, 1]) { huelle(b, [reif(-.14, .05, .05, s * .22, 1.22, 7), reif(.3, .036, .036, s * .26, 1.0, 7)], lin('#2b3040')); huelle(b, [reif(-.3, .085, .08, s * .14, .74, 7), reif(.14, .06, .06, s * .2, .76, 7)], lin('#1b1e28')); } fase(b, -.34, .96, .28, .34, 1.02, .34, GR); fase(b, -.17, .66, .42, .17, 1.12, .5, D); b.kiste(-.12, .68, .98, .12, .74, 1.1, L, W, 0, 5); lichter(g, 1.3, .5, .7);
  },
};
const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), G = new THREE.Vector3(1, 1, 1);
export class WagenBild {
  constructor(scn, stoff, hell, n) { this.n = {}; for (const k in BAU) { const b = new Bau(), g = new Bau(); BAU[k](b, g); const neu = (geo, m, o) => { const x = new THREE.InstancedMesh(geo, m, n); x.setColorAt(0, LACKE[0]); x.frustumCulled = false; x.renderOrder = o; x.count = 0; scn.add(x); return x; }; this.n[k] = [neu(b.netz(), stoff, 0), neu(g.netz(), hell, 10)]; } }
  zeichne(l, ox, oz, t, blick = null) { for (const k in this.n) this.n[k].forEach((m) => { m.count = 0; });
    for (const w of l) { if (!imBlick(blick, w.x, w.z, 14, 230)) continue; const [a, b] = this.n[w.art], i = a.count++; b.count = a.count; const y = Math.sin(t * 1.7 + w.id) * .035 + .03; P.set(w.x - ox, y, w.z - oz); E.set((w.brems - .25) * .028 * Math.min(1, w.v / 4), w.dreh, Math.sin(t * 1.1 + w.id) * .008, 'YXZ'); a.setMatrixAt(i, M.compose(P, Q.setFromEuler(E), G)); b.setMatrixAt(i, M); a.setColorAt(i, LACKE[w.f % LACKE.length]); b.setColorAt(i, KIEL[w.id % 4]); }
    for (const k in this.n) for (const m of this.n[k]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } }
}
// Das eigene Motorrad. Arme nur sichtbar, wenn man darauf sitzt.
export function radBauen(stoff, hell) {
  const b = new Bau(), g = new Bau(), h = new Bau(), C = lin('#7a2415'), V = lin('#a884ff');
  rumpf(b, [[-1.25, .62, .78, .92, .1, .2, .14], [-.7, .42, .7, .9, .2, .3, .2], [0, .36, .62, .82, .22, .29, .2], [.55, .36, .68, .98, .2, .3, .2], [1.0, .44, .7, .9, .12, .2, .12], [1.35, .6, .68, .76, .03, .07, .04]], C); rumpf(b, [[-.72, .88, .93, .97, .16, .19, .14], [.1, .8, .86, .9, .17, .2, .15]], D, TYP.STOFF);
  rumpf(b, [[.62, .96, 1.0, 1.04, .2, .22, .16], [.9, .9, .98, 1.1, .14, .17, .1], [1.05, .86, .9, .94, .08, .1, .05]], D); for (const s of [-1, 1]) { const von = b.p.length; rumpf(b, [[-1.0, .2, .28, .36, .05, .09, .05], [-.6, .12, .26, .4, .1, .15, .1], [.5, .12, .26, .38, .1, .14, .09], [.95, .22, .28, .34, .02, .05, .03]], GR); for (let i = von; i < b.p.length; i += 3) b.p[i] += s * .36; fase(b, Math.min(s * .18, s * .36), .3, -.35, Math.max(s * .18, s * .36), .4, -.1, GR); b.kiste(s * .5 - .01, .25, -.55, s * .5 + .01, .28, .4, L, V, 0, 2); }
  schlauch(b, [[-.4, 1.1, .5, .016], [-.2, 1.11, .55, .014], [0, 1.08, .6, .014], [.2, 1.11, .55, .014], [.4, 1.1, .5, .016]], D, TYP.LACK, { n: 8 }); fase(b, -.045, .88, -.1, .045, 1.005, .58, D, TYP.LACK, .02); for (const s of [-1, 1]) { b.kiste(s * .12 - .006, .9, .02, s * .12 + .006, .935, .5, L, A, 0, 1.1); for (let i = 0; i < 4; i++) fase(b, Math.min(s * .2, s * .305), .74, -.05 + i * .11, Math.max(s * .2, s * .305), .8, .0 + i * .11, D, TYP.LACK, .01); } for (const s of [-1, 1]) { fase(b, s * .33 - .07, 1.07, .485, s * .33 + .07, 1.13, .555, D, TYP.STOFF, .02); b.kiste(s * .4 - .004, 1.075, .49, s * .4 + .004, 1.125, .55, L, V, 0, 1.5); }
  b.kiste(-.13, 1.085, .6, .13, 1.15, .612, TYP.METALL, D); for (let i = 0; i < 12; i++) b.kiste(-.108 + i * .018, 1.098, .594, -.097 + i * .018, 1.108 + i * .0022, .6, L, i > 8 ? R : A, 0, 1); b.kiste(-.03, 1.128, .594, .03, 1.137, .6, L, V, 0, .9); b.kiste(-.09, .7, 1.2, .09, .75, 1.27, L, W, 0, 5.5); b.kiste(-.15, .8, -1.2, .15, .84, -1.16, L, R, 0, 3.4);
  for (const s of [-1, 1]) { huelle(h, [reif(-.3, .06, .06, s * .3, 1.16, 12), reif(.08, .05, .05, s * .375, 1.05, 12), reif(.38, .038, .038, s * .345, 1.11, 12)], lin('#20253a')); huelle(h, [reif(.352, .042, .042, s * .346, 1.108, 12), reif(.362, .042, .042, s * .346, 1.108, 12)], lin('#a884ff'), L, { w: 1.1 }); huelle(h, [reif(.37, .034, .03, s * .345, 1.115, 10), reif(.43, .044, .03, s * .342, 1.122, 10), reif(.5, .046, .024, s * .34, 1.125, 10)], lin('#1a1d27'), TYP.STOFF); for (let i = 0; i < 4; i++) { const x = s * .34 - .034 + i * .0225; schlauch(h, [[x, 1.13, .49, .0115], [x, 1.134, .53, .0115], [x, 1.112, .562, .0105], [x, 1.085, .552, .0095]], lin(i % 2 ? '#232735' : '#1a1d27'), TYP.STOFF, { n: 7 }); } schlauch(h, [[s * .3, 1.115, .44, .012], [s * .285, 1.095, .5, .0115], [s * .29, 1.075, .53, .01]], lin('#232735'), TYP.STOFF, { n: 7 }); }
  lichter(g, 1.2, .5, 1.25); g.f = g.f.map((v, i) => (g.f[i - i % 3] === -1 ? V[i % 3] : v));
  const gr = new THREE.Group(), a = new THREE.Mesh(b.netz(), stoff), c = new THREE.Mesh(g.netz(), hell), d = new THREE.Mesh(h.netz(), stoff); c.renderOrder = 10; for (const m of [a, c, d]) m.frustumCulled = false; gr.add(a, c, d); gr.visible = false; gr.arme = d; return gr;
}
