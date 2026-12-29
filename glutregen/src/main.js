import * as THREE from 'three';
import { BLOCK, V_NAME, blockPlan, istKanal, imWasser, viertel } from './welt/plan.js';
import { baueBlock, bauPassant, bauZug } from './welt/bauen.js';
import { U, hausStoff, bodenStoff, himmelStoff, scheinStoff, regenStoff } from './welt/stoffe.js';
import { schilderBild } from './welt/schilder.js';
import { Bild, STUFEN } from './kern/bild.js';
import { hash, mod } from './kern/zufall.js';
import { bewege } from './spieler/bewegung.js';
import { EIN, eingabe } from './spieler/eingabe.js';

const $ = (s) => document.querySelector(s), leinwand = $('#bild');
const ren = new THREE.WebGLRenderer({ canvas: leinwand, antialias: false, powerPreference: 'high-performance' });
ren.autoClear = true; ren.info.autoReset = false; ren.outputColorSpace = THREE.LinearSRGBColorSpace;
const scn = new THREE.Scene(), kam = new THREE.PerspectiveCamera(68, 1, .08, 900), bild = new Bild(ren);
const S = { x: 2.4, z: 27, dreh: .1, neig: .06, stufe: 1, faktor: 1, los: false };
const ur = { x: 0, z: 0 };

U.uSchilder.value = schilderBild();
const stoffHaus = hausStoff(), stoffSchein = scheinStoff(), stoffBoden = bodenStoff(), stoffWasser = bodenStoff(); stoffWasser.defines = { WASSER: 1 };
const ebene = (y, m) => { const n = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), m); n.position.y = y; n.frustumCulled = false; scn.add(n); return n; };
const boden = ebene(0, stoffBoden), wasser = ebene(-1.2, stoffWasser);
const himmel = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 16), himmelStoff()); himmel.frustumCulled = false; himmel.renderOrder = 5; scn.add(himmel);
const regen = (() => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const o = new Float32Array(20000); for (let i = 0; i < o.length; i++) o[i] = hash(i, 5); g.setAttribute('ort', new THREE.InstancedBufferAttribute(o, 4)); const n = new THREE.Mesh(g, regenStoff()); n.frustumCulled = false; n.renderOrder = 12; scn.add(n); return n; })();

// Blöcke: Pläne sind billig und bleiben kurz gemerkt, Netze entstehen höchstens eins je Bild
const plaene = new Map(), bloecke = new Map();
const plan = (x, z) => { const k = x + ',' + z; let p = plaene.get(k); if (!p) { if (plaene.size > 600) plaene.clear(); plaene.set(k, p = blockPlan(x, z)); } return p; };
function lade(alles) {
  const cx = Math.floor(S.x / BLOCK), cz = Math.floor(S.z / BLOCK), R = STUFEN[S.stufe].sicht;
  for (const [k, b] of bloecke) if (Math.max(Math.abs(b.cx - cx), Math.abs(b.cz - cz)) > R + 1) { b.gr.children.forEach((c) => c.geometry.dispose()); scn.remove(b.gr); bloecke.delete(k); }
  for (let r = 0; r <= R; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
    if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const x = cx + i, z = cz + j, k = x + ',' + z; if (bloecke.has(k)) continue;
    const n = baueBlock(plan(x, z)), gr = new THREE.Group(), a = new THREE.Mesh(n.fest, stoffHaus), b = new THREE.Mesh(n.schein, stoffSchein); b.renderOrder = 10; gr.add(a, b); gr.position.set((x - ur.x) * BLOCK, 0, (z - ur.z) * BLOCK); scn.add(gr); bloecke.set(k, { cx: x, cz: z, gr });
    if (!alles) return;
  }
}
function setzeUr() { ur.x = Math.floor(S.x / BLOCK); ur.z = Math.floor(S.z / BLOCK); U.uUr.value.set(mod(ur.x, 5), mod(ur.z, 4)); for (const b of bloecke.values()) b.gr.position.set((b.cx - ur.x) * BLOCK, 0, (b.cz - ur.z) * BLOCK); }

// Passanten laufen auf den Gehwegen um die Blöcke
const LEUTE = 44, leute = (() => { const g = bauPassant(); const n = new THREE.InstancedMesh(g, stoffHaus, LEUTE); n.frustumCulled = false; scn.add(n); return n; })();
const wer = Array.from({ length: LEUTE }, (_, i) => ({ t: hash(i, 1) * 212, v: (.9 + hash(i, 2) * .7) * (hash(i, 3) < .5 ? -1 : 1), g: .93 + hash(i, 4) * .14, a: 5.25 + hash(i, 5) * .7, bx: i % 3 - 1, bz: Math.floor(i / 3) % 3 - 1 }));
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), O = new THREE.Vector3(), G = new THREE.Vector3(), HOCH = new THREE.Vector3(0, 1, 0);
function leuteTakt(dt, zeit) {
  const cx = Math.floor(S.x / BLOCK), cz = Math.floor(S.z / BLOCK);
  wer.forEach((p, i) => {
    if (p.bx < cx - 1) p.bx += 3; if (p.bx > cx + 1) p.bx -= 3; if (p.bz < cz - 1) p.bz += 3; if (p.bz > cz + 1) p.bz -= 3;
    const len = BLOCK - 2 * p.a, um = len * 4; p.t = mod(p.t + p.v * dt, um); const s = Math.floor(p.t / len), u = p.t - s * len; let x, z, d;
    if (s === 0) { x = p.a + u; z = p.a; d = Math.PI / 2; } else if (s === 1) { x = BLOCK - p.a; z = p.a + u; d = 0; } else if (s === 2) { x = BLOCK - p.a - u; z = BLOCK - p.a; d = -Math.PI / 2; } else { x = p.a; z = BLOCK - p.a - u; d = Math.PI; }
    if (p.v < 0) d += Math.PI; const wx = p.bx * BLOCK + x, wz = p.bz * BLOCK + z, nah = Math.hypot(wx - S.x, wz - S.z) < 1.1;
    O.set(wx - ur.x * BLOCK, Math.abs(Math.sin(zeit * 5 * Math.abs(p.v) + i)) * .035, wz - ur.z * BLOCK); Q.setFromAxisAngle(HOCH, d); G.setScalar(nah || (v3(p) && hash(i, 9) < .5) ? 0 : p.g); leute.setMatrixAt(i, M.compose(O, Q, G));
  }); leute.instanceMatrix.needsUpdate = true;
}
const v3 = (p) => viertel(p.bx, p.bz) !== 1;
const zug = new THREE.Mesh(bauZug(), stoffHaus); zug.frustumCulled = false; scn.add(zug);

function groesse() { const st = STUFEN[S.stufe], pr = Math.min(devicePixelRatio || 1, st.pr) * S.faktor, w = innerWidth, h = innerHeight; ren.setPixelRatio(pr); ren.setSize(w, h, false); kam.aspect = w / h; kam.fov = w < h ? 78 : 62; kam.updateProjectionMatrix(); bild.groesse(leinwand.width, leinwand.height, st); regen.geometry.instanceCount = st.regen; }
addEventListener('resize', groesse);
const stufe = (n) => { S.stufe = n; S.faktor = 1; groesse(); $('#stufe').textContent = 'Grafik: ' + STUFEN[n].name; };
// Nach Zwei-Finger-Eingaben verschluckt der Browser den ersten Klick, darum zählt die Berührung selbst. Klick ohne Zeiger = Tastatur.
const knopf = (el, f) => { el.addEventListener('pointerup', f); el.addEventListener('click', (e) => { if (e.detail === 0) f(e); }); };
knopf($('#stufe'), () => stufe((S.stufe + 1) % 4));

let gang = 0, uhr = 0, mittel = 16, ruhe = 0, ort = '';
function takt(dt) {
  uhr += dt; S.dreh += EIN.dreh; S.neig = Math.max(-1.45, Math.min(1.45, S.neig + EIN.neig)); EIN.dreh = EIN.neig = 0;
  const v = (EIN.renn ? 6.4 : 3.3) * dt, s = Math.sin(S.dreh), c = Math.cos(S.dreh), vx = S.x, vz = S.z;
  if (S.los) bewege(S, (EIN.x * c + EIN.y * s) * v, (EIN.y * c - EIN.x * s) * v, plan);
  const w = Math.hypot(S.x - vx, S.z - vz); gang += w * 2.1; if (Math.floor(S.x / BLOCK) !== ur.x || Math.floor(S.z / BLOCK) !== ur.z) setzeUr(); lade(false);
  const wx = S.x - ur.x * BLOCK, wz = S.z - ur.z * BLOCK; kam.position.set(wx + Math.cos(gang) * .02 * c, 1.68 + Math.sin(gang * 2) * .028, wz - Math.cos(gang) * .02 * s); kam.rotation.set(S.neig, S.dreh, 0, 'YXZ');
  U.uKam.value.copy(kam.position); U.uZeit.value = uhr % 1800; boden.position.set(wx, 0, wz); wasser.position.set(wx, -1.2, wz); himmel.position.set(wx, 0, wz);
  const zz = Math.round((S.z / BLOCK + 1) / 4) * 4 - 1; zug.position.set(mod(uhr * 21, 900) - 450 + wx - mod(S.x, 900) % 1, 0, (zz - ur.z) * BLOCK); leuteTakt(dt, uhr);
  const o = V_NAME[viertel(ur.x, ur.z)]; if (o !== ort) { ort = o; $('#ort').textContent = o; }
}
function zeichne() { ren.info.reset(); bild.zeichne(scn, kam, [boden, wasser, regen], uhr); }
let alt = 0; function schleife(t) {
  const roh = t - alt; alt = t; takt(Math.min(.05, roh / 1000)); zeichne();
  if (S.los && roh < 400) { mittel += (roh - mittel) * .05; if (++ruhe > 90) { if (mittel > 36 && S.faktor > .55) { S.faktor = Math.max(.55, S.faktor * .87); groesse(); ruhe = 0; } else if (mittel < 19 && S.faktor < 1) { S.faktor = Math.min(1, S.faktor * 1.07); groesse(); ruhe = 0; } } }
}

function regenTon() { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const a = new A(), n = a.sampleRate * 4, b = a.createBuffer(2, n, a.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l += (w - l) * .28; d[i] = l * .5 + (Math.random() < .0009 ? w * .7 : 0); } }
  const q = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); q.buffer = b; q.loop = true; f.type = 'lowpass'; f.frequency.value = 5200; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(.16, a.currentTime + 2.5); q.connect(f).connect(g).connect(a.destination); q.start(); a.resume();
  document.addEventListener('visibilitychange', () => document.hidden ? a.suspend() : a.resume()); }
eingabe(leinwand, $('#knauf'));
$('#los').onclick = () => { S.los = true; document.body.classList.add('spielt'); try { regenTon(); } catch { /* ohne Ton weiterspielen */ } };
setzeUr(); stufe(1); lade(true); window.GLUT = { S, U, ren, takt, zeichne, stufe, lade, setzeUr, bloecke, imWasser, istKanal, halt: () => ren.setAnimationLoop(null) };
ren.setAnimationLoop(schleife);
