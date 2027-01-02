import './stil.css';
import * as THREE from 'three';
import { BLOCK, V_NAME, blockPlan, istKanal, imWasser, viertel } from './welt/plan.js';
import { baueBlock, bauZug } from './welt/bauen.js';
import { U, hausStoff, bodenStoff, himmelStoff, scheinStoff, regenStoff, holoStoff } from './welt/stoffe.js';
import { schilderBild } from './welt/schilder.js';
import { stimmung } from './welt/stimmung.js';
import { Verkehr } from './welt/verkehr.js';
import { WagenBild, radBauen } from './welt/wagen.js';
import { Leute } from './welt/leute.js';
import { Holo } from './welt/holo.js';
import { Bild, STUFEN } from './kern/bild.js';
import { hash, mod } from './kern/zufall.js';
import { bewege, frei } from './spieler/bewegung.js';
import { neuesRad, rufe, nahe, steigAuf, steigAb, fahre, anzeigeOrt, RAD } from './spieler/rad.js';
import { EIN, eingabe, taste, KNOPF } from './spieler/eingabe.js';
import { Kampf, nachladen, START } from './kampf.js';
import { werte } from './spieler/implantate.js';
import { uiTakt, menue, hinweis } from './ui.js';
import { kleineKarte, grosseKarte } from './karte.js';
import { packe, lade as ladeStand, schreibe, loesche, wahl, merkeWahl, ablage } from './speicher.js';
import { tonAn, TON, fahrTon } from './ton.js';

const $ = (s) => document.querySelector(s), leinwand = $('#bild'), lager = ablage(), W = { getan: {}, ...wahl(lager) };
const ren = new THREE.WebGLRenderer({ canvas: leinwand, antialias: false, powerPreference: 'high-performance' });
ren.autoClear = true; ren.info.autoReset = false; ren.outputColorSpace = THREE.LinearSRGBColorSpace;
const scn = new THREE.Scene(), kam = new THREE.PerspectiveCamera(68, 1, .08, 900), bild = new Bild(ren);
const S = { ...START, dreh: .1, neig: .07, stufe: 1, faktor: 1, los: false }, ur = { x: 0, z: 0 };

U.uSchilder.value = schilderBild(); document.fonts?.load('800 40px "Big Shoulders Display"').then(() => { U.uSchilder.value.dispose(); U.uSchilder.value = schilderBild(); }).catch(() => { /* Ersatzschrift bleibt */ });
const stoffHaus = hausStoff(), stoffGeht = hausStoff({ GEHT: 1 }), stoffSchein = scheinStoff(), stoffHolo = holoStoff(), stoffBoden = bodenStoff(), stoffWasser = bodenStoff(); stoffWasser.defines = { WASSER: 1 };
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
function setzeUr() { const ax = ur.x, az = ur.z; ur.x = Math.floor(S.x / BLOCK); ur.z = Math.floor(S.z / BLOCK); U.uUr.value.set(mod(ur.x, 5), mod(ur.z, 4)); for (const b of bloecke.values()) b.gr.position.set((b.cx - ur.x) * BLOCK, 0, (b.cz - ur.z) * BLOCK); K.verschiebe((ax - ur.x) * BLOCK, (az - ur.z) * BLOCK); }

const verkehr = new Verkehr(28), wagen = new WagenBild(scn, stoffHaus, stoffSchein, 32), leute = new Leute(scn, stoffGeht), holo = new Holo(scn, stoffHolo), rad = neuesRad(), radBild = radBauen(stoffHaus, stoffSchein); scn.add(radBild);
const K = new Kampf(S, scn, stoffHaus, plan, ur); K.verkehr = verkehr;
const zug = new THREE.Mesh(bauZug(), stoffHaus); zug.frustumCulled = false; scn.add(zug);

const hochkant = () => innerWidth < innerHeight; let regenTeil = 1;
function groesse() { const st = STUFEN[S.stufe], pr = Math.min(devicePixelRatio || 1, st.pr) * S.faktor, w = innerWidth, h = innerHeight; ren.setPixelRatio(pr); ren.setSize(w, h, false); kam.aspect = w / h; kam.fov = hochkant() ? 78 : 62; kam.updateProjectionMatrix(); bild.groesse(leinwand.width, leinwand.height, st); if (!$('#atlas').hidden) grosseKarte($('#atlas canvas'), S, rad); }
addEventListener('resize', groesse);
const stufe = (n) => { S.stufe = n; S.faktor = 1; groesse(); $('#stufe em').textContent = STUFEN[n].name; };
// Nach Zwei-Finger-Eingaben verschluckt der Browser den ersten Klick, darum zählt die Berührung selbst. Klick ohne Zeiger = Tastatur.
const knopf = (el, f) => { const g = (e) => { TON.tipp(); f(e); }; el.addEventListener('pointerup', g); el.addEventListener('click', (e) => { if (e.detail === 0) g(e); }); };
knopf($('#stufe'), () => { stufe((S.stufe + 1) % 4); W.stufe = S.stufe; merkeWahl(lager, W); });

// Speichern: alle paar Sekunden, nach Käufen und beim Verlassen
let uhr = 0, sichUhr = 0, sichOk = true;
function sichere() { if (!S.los || S.tot) return; const ok = schreibe(lager, packe(S, K, uhr)); if (!ok && sichOk) K.meld.push('Fortschritt wird hier nicht gespeichert'); sichOk = ok; }
function setzeStand(d) { Object.assign(S, { teile: d.teile, implantate: { ...d.implantate }, dreh: d.dreh }); if (frei(d.x, d.z, plan)) { S.x = d.x; S.z = d.z; } for (const w of K.waffen) { const q = d.waffen.find((e) => e.id === w.id); if (q) { w.magazin = q.magazin; w.reserve = q.reserve; } } K.wi = d.wi; K.hand.wechsel(K.w.id); K.besiegt = new Set(d.besiegt); uhr = d.uhr; }
document.addEventListener('visibilitychange', () => { if (document.hidden) { sichere(); EIN.x = EIN.y = 0; KNOPF.feuer = KNOPF.hack = false; } }); addEventListener('pagehide', sichere);
const tu = (n) => { if (!W.getan[n]) { W.getan[n] = 1; merkeWahl(lager, W); } };

function radKnopf() {
  if (S.tot || !S.los) return; if (rad.auf) { if (steigAb(rad, S, plan)) TON.laden(); else K.meld.push('Erst bremsen'); return; }
  if (steigAuf(rad, S)) { K.zielt = false; KNOPF.zielen = false; $('#zielen').classList.remove('an'); TON.auf(); tu('fahren'); return; }
  if (rufe(rad, S, plan)) { TON.auf(); tu('rufen'); } else if (rad.kommt <= 0) K.meld.push('Hier kommt es nicht hin, geh zur Straße');
}

let offen = false, gang = 0, mittel = 16, ruhe = 0, ort = '', wackel = 0, kUhr = 0, schritt = 0, blick = 0; const SM = { warm: [...U.uWarm.value], kalt: [...U.uKalt.value], dicht: U.uDicht.value, regen: 1 }, RUHE = { feuer: false, zielt: false, hack: false, touch: false };
function laufe(dt) {
  const v = (S.geduckt ? 1.7 : EIN.renn && !K.zielt ? 6.4 : K.zielt ? 2.2 : 3.3) * werte(S).tempo * dt, s = Math.sin(S.dreh), c = Math.cos(S.dreh);
  if (S.los && !S.tot && !K.kamera) bewege(S, (EIN.x * c + EIN.y * s) * v, (EIN.y * c - EIN.x * s) * v, plan, verkehr.kaesten(S.x, S.z));
}
function takt(dt) {
  if (offen) return; const lx = EIN.dreh, ly = EIN.neig, br = KNOPF.touch && K.anvisiert(.06, 45) ? .55 : 1, zo = K.zielt ? .6 : 1; uhr += dt; S.dreh += lx * br * zo; S.neig = Math.max(-1.45, Math.min(1.45, S.neig + ly * br * zo)); EIN.dreh = EIN.neig = 0; KNOPF.zielt = KNOPF.zielen; if (S.los) { blick += Math.abs(lx) + Math.abs(ly); if (blick > .6) tu('umsehen'); }
  const vx = S.x, vz = S.z; if (S.tot && rad.auf) { rad.auf = false; rad.v = 0; }
  if (rad.auf) { const wucht = fahre(rad, S, dt, EIN.x, -EIN.y, EIN.renn || KNOPF.schub, plan, verkehr.kaesten(S.x, S.z)); if (KNOPF.schub && EIN.y > -.1 && EIN.y < .2) rad.v = Math.min(RAD.schub, rad.v + 14 * dt); if (wucht > 3) { wackel = Math.min(1, wucht / 14); TON.prall(); if (wucht > 11) K.verletze((wucht - 9) * 2.4); } } else laufe(dt);
  rad.kommt = Math.max(0, rad.kommt - dt * .62);
  const w = Math.hypot(S.x - vx, S.z - vz); if (w > .001 && S.los && (schritt += w) > 3) tu('laufen'); const ga = gang; if (!rad.auf) { gang += w * 2.1; if (Math.floor(ga / Math.PI) !== Math.floor(gang / Math.PI)) TON.schritt(S.geduckt ? .3 : EIN.renn ? 1.4 : 1); }
  const wd = K.takt(dt, rad.auf ? RUHE : KNOPF, w / dt), hell = K.hack.sperre; if (hell) tu('hacken'); if (K.knall) { K.knall = false; leute.erschrecke(S.x, S.z); }
  S.auge = (S.auge || 1.68) + ((S.tot ? .35 : rad.auf ? 1.4 : S.geduckt ? 1.02 : 1.68) - (S.auge || 1.68)) * Math.min(1, dt * 9); K.rueck *= Math.exp(-dt * 9); wackel *= Math.exp(-dt * 5); if (Math.floor(S.x / BLOCK) !== ur.x || Math.floor(S.z / BLOCK) !== ur.z) setzeUr(); lade(false);
  // Verkehr bremst vor Spieler und abgestelltem Rad
  const hind = [{ x: S.x, z: S.z, r: .34, ich: true }]; if (rad.da && !rad.auf && rad.kommt <= 0) hind.push({ x: rad.x, z: rad.z, r: .28 });
  for (const m of verkehr.takt(wd, uhr, S, hind)) { if (m.art === 'hupe') TON.hupe(Math.max(0, 1 - Math.hypot(m.w.x - S.x, m.w.z - S.z) / 60)); else if (m.h.ich && S.los) { wackel = 1; TON.prall(); K.verletze(Math.min(55, m.v * 4)); if (rad.auf) rad.v = 0; const q = m.w.a === 'z' ? [Math.sign(S.x - m.w.x) || 1, 0] : [0, Math.sign(S.z - m.w.z) || 1]; bewege(S, q[0] * 1.6, q[1] * 1.6, plan); if (rad.auf) { rad.x = S.x; rad.z = S.z; } } }
  let nah = 0; for (const q of verkehr.w) nah = Math.max(nah, (1 - Math.hypot(q.x - S.x, q.z - S.z) / 26) * Math.min(1, q.v / 8)); fahrTon(rad.v, rad.auf, KNOPF.schub || EIN.renn, Math.max(0, nah));

  const wx = S.x - ur.x * BLOCK, wz = S.z - ur.z * BLOCK, s = Math.sin(S.dreh), c = Math.cos(S.dreh), rt = Math.min(1, Math.abs(rad.v) / RAD.schub), st = wackel * wackel, zi = (n) => Math.sin(uhr * n) * st;
  if (rad.auf) { const r = .12, b = Math.sin(uhr * 2.1) * .012 + Math.sin(uhr * 31) * .0025 * rt; kam.position.set(wx + Math.sin(rad.dreh) * r, S.auge + b, wz + Math.cos(rad.dreh) * r); kam.rotation.set(S.neig + zi(47) * .05, S.dreh + zi(39) * .04, -rad.lage * .32, 'YXZ'); }
  else { kam.position.set(wx + Math.cos(gang) * .02 * c, S.auge + Math.sin(gang * 2) * .028, wz - Math.cos(gang) * .02 * s); kam.rotation.set(S.neig + K.rueck + zi(47) * .05, S.dreh + zi(39) * .04, S.tot ? .5 : -EIN.x * .012, 'YXZ'); }
  if (K.kamera) kam.position.set(K.kamera.x - ur.x * BLOCK, K.kamera.y, K.kamera.z - ur.z * BLOCK); const fo = (hochkant() ? 78 : 62) * (K.zielt ? .72 : 1) + (rad.auf ? rt * 15 : EIN.renn && w > .02 ? 4 : 0); if (Math.abs(kam.fov - fo) > .1) { kam.fov += (fo - kam.fov) * Math.min(1, dt * (rad.auf ? 4 : 14)); kam.updateProjectionMatrix(); }
  kam.updateMatrixWorld(); K.hand.gr.visible = !K.kamera && !S.tot && S.los && !rad.auf; K.hand.takt(dt, { gang, tempo: Math.min(1, w / dt / 5), dx: lx, dy: ly, zielt: K.zielt, laedt: K.w.ladung > 0 ? 1 : 0, kam, hoch: hochkant() }); U.uBlitz.value.set(wx - s, S.auge, wz - c, K.blitz * 5); K.bild.zeichne(K.gegner, ur.x * BLOCK, ur.z * BLOCK, uhr); uiTakt(K, S, kam, ur, dt);
  radBild.visible = rad.da; if (rad.da) { const [x, z] = anzeigeOrt(rad); radBild.position.set(x - ur.x * BLOCK, Math.sin(uhr * 2.1) * .012, z - ur.z * BLOCK); radBild.rotation.set(rad.auf ? -rt * .03 : 0, rad.dreh + Math.PI, rad.lage * .8, 'YXZ'); radBild.arme.visible = rad.auf; }
  const bl = K.kamera ? null : S; wagen.zeichne(verkehr.w, ur.x * BLOCK, ur.z * BLOCK, uhr, bl); leute.takt(wd, S, ur, bl); holo.takt(uhr, S, ur);
  U.uKam.value.copy(kam.position); U.uZeit.value = uhr % 1800; boden.position.set(wx, 0, wz); wasser.position.set(wx, -1.2, wz); himmel.position.set(wx, 0, wz);
  const zz = Math.round((S.z / BLOCK + 1) / 4) * 4 - 1; zug.position.set(mod(uhr * 21, 900) - 450 + wx - mod(S.x, 900) % 1, 0, (zz - ur.z) * BLOCK);
  const v = viertel(ur.x, ur.z), m = stimmung(uhr, v), k = S.los ? Math.min(1, dt * .8) : 1; for (let i = 0; i < 3; i++) { SM.warm[i] += (m.warm[i] - SM.warm[i]) * k; SM.kalt[i] += (m.kalt[i] - SM.kalt[i]) * k; } SM.dicht += (m.dicht - SM.dicht) * k; SM.regen += (m.regen - SM.regen) * k; U.uWarm.value.setRGB(...SM.warm); U.uKalt.value.setRGB(...SM.kalt); U.uDicht.value = SM.dicht; U.uRegen.value = SM.regen; regen.geometry.instanceCount = Math.round(STUFEN[S.stufe].regen * SM.regen);
  const o = V_NAME[v]; if (o !== ort) { ort = o; $('#ort').textContent = o; }
  if ((kUhr -= dt) <= 0 && S.los) { kUhr = .09; kleineKarte($('#karte canvas'), S, K, rad, plan, verkehr); const b = $('#rad'), t = rad.auf ? 'Absteigen' : nahe(rad, S) ? 'Aufsteigen' : 'Rufen'; if (b.dataset.t !== t) { b.dataset.t = t; b.lastElementChild.textContent = t; } b.classList.toggle('da', t === 'Aufsteigen'); document.body.classList.toggle('faehrt', rad.auf); $('#tacho span').textContent = Math.round(Math.abs(rad.v) * 3.6); $('#tempo').style.opacity = rad.auf ? rt * rt : 0; hinweis(W.getan, KNOPF.touch || matchMedia('(pointer:coarse)').matches, !S.tot && K.entdeckt < .5); }
  if (S.los && (sichUhr += dt) > 6) { sichUhr = 0; sichere(); }
}
function zeichne() { ren.info.reset(); const rand = STUFEN[S.stufe].sicht - 1, fern = S.stufe > 2 ? [] : [...bloecke.values()].filter((b) => Math.max(Math.abs(b.cx - ur.x), Math.abs(b.cz - ur.z)) > rand).map((b) => b.gr); bild.zeichne(scn, kam, [...fern, boden, wasser, regen, K.funken, K.spur], uhr, K.hand); }
let alt = 0; function schleife(t) {
  const roh = t - alt; alt = t; takt(Math.min(.05, roh / 1000)); zeichne();
  if (S.los && roh < 400) { mittel += (roh - mittel) * .05; if (++ruhe > 90) { if (mittel > 36 && S.faktor > .55) { S.faktor = Math.max(.55, S.faktor * .87); groesse(); ruhe = 0; } else if (mittel < 19 && S.faktor < 1) { S.faktor = Math.min(1, S.faktor * 1.07); groesse(); ruhe = 0; } } }
}

eingabe(leinwand, $('#knauf'));
const pause = (v) => { if (v && document.pointerLockElement) document.exitPointerLock(); EIN.x = EIN.y = 0; KNOPF.feuer = KNOPF.hack = KNOPF.schub = false; offen = v; };
// Ohne Finger verschwinden die Daumentasten, übrig bleibt der Hinweis auf V
const maus = (v) => document.body.classList.toggle('maus', v); maus(!matchMedia('(pointer:coarse)').matches); addEventListener('pointerdown', (e) => maus(e.pointerType === 'mouse'), true); addEventListener('keydown', () => maus(true));
const mz = (v) => { pause(v); menue(S, v, sichere); }, kz = (v) => { pause(v); $('#atlas').hidden = !v; if (v) grosseKarte($('#atlas canvas'), S, rad); }, ducke = () => { if (!rad.auf) S.geduckt = !S.geduckt; }, ladeNach = () => { if (nachladen(K.w)) TON.laden(); };
taste($('#feuer'), 'feuer'); taste($('#schub'), 'schub'); taste($('#zielen'), 'zielen', () => {}, true); taste($('#hacken'), 'hack'); taste($('#ducken'), '', ducke); taste($('#laden'), '', ladeNach); taste($('#zeit'), '', () => K.dehne()); taste($('#rad'), '', radKnopf); knopf($('#waffe'), () => K.wechsel()); knopf($('#teile'), () => mz(true)); knopf($('#zu'), () => mz(false)); knopf($('#karte'), () => kz(true)); knopf($('#kzu'), () => kz(false));
addEventListener('keydown', (e) => { if (e.repeat || !S.los) return; const f = { KeyC: ducke, KeyR: ladeNach, KeyQ: () => K.wechsel(), KeyF: () => K.dehne(), KeyV: radKnopf, KeyI: () => { if ($('#atlas').hidden) mz(!offen); }, KeyM: () => { if ($('#menue').hidden) kz(!offen); }, Escape: () => { mz(false); kz(false); } }[e.code]; if (f) f(); });

const alter = ladeStand(lager); if (alter.stand) { setzeStand(alter.stand); $('#los').textContent = 'Weiterspielen'; $('#neu').hidden = false; }
$('#text').textContent = matchMedia('(pointer:coarse)').matches ? 'Morrhafen, Nachtschicht. Der Regen hört nie auf, und jemand will die Stadt fluten.' : 'Morrhafen, Nachtschicht. WASD läuft, die Maus zielt, E hackt, V ruft dein Motorrad, C duckt, R lädt, Q wechselt, M zeigt die Karte.';
$('#los').onclick = () => { S.los = true; document.body.classList.add('spielt'); try { tonAn(); } catch { /* ohne Ton weiterspielen */ } if (alter.sicherung) K.meld.push('Stand aus der Sicherung geladen'); };
let sicher = false; $('#neu').onclick = () => { if (!sicher) { sicher = true; $('#neu').textContent = 'Wirklich alles löschen?'; return; } loesche(lager); merkeWahl(lager, { stufe: W.stufe }); location.reload(); };
setzeUr(); stufe(Number.isInteger(W.stufe) && STUFEN[W.stufe] ? W.stufe : matchMedia('(pointer:coarse)').matches ? 1 : 2); lade(true);
window.GLUT = { K, KNOPF, EIN, S, U, W, ren, takt, zeichne, stufe, lade, setzeUr, bloecke, imWasser, istKanal, verkehr, leute, rad, holo, sichere, uhr: (v) => { if (v !== undefined) { uhr = v; SM.warm = stimmung(v, viertel(ur.x, ur.z)).warm; } return uhr; }, halt: () => ren.setAnimationLoop(null) };
ren.setAnimationLoop(schleife);
