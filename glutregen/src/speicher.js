// Spielstand mit Versionsnummer und Sicherung. Läuft weiter, auch wenn der Browser Speichern verbietet.
import { IMPLANTATE } from './spieler/implantate.js';
import { WAFFEN, REIHE } from './spieler/waffen.js';
export const VERSION = 1; const A = 'glutregen.stand', B = 'glutregen.sicherung', E = 'glutregen.wahl';
const zahl = (v, a, b, n) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : n;
export const packe = (S, K, uhr) => ({ version: VERSION, teile: S.teile, implantate: { ...S.implantate }, waffen: K.waffen.map((w) => ({ id: w.id, magazin: Number.isFinite(w.magazin) ? w.magazin : 0, reserve: w.reserve })), wi: K.wi, x: S.x, z: S.z, dreh: S.dreh, uhr, besiegt: [...K.besiegt].slice(-300) });
export function pruefe(d) {
  if (!d || typeof d !== 'object' || d.version !== VERSION || !Number.isFinite(d.x) || !Number.isFinite(d.z)) return null;
  const im = {}; for (const k in IMPLANTATE) { const n = Math.floor(zahl(d.implantate?.[k], 0, 3, 0)); if (n) im[k] = n; }
  const wa = REIHE.map((id) => { const w = Array.isArray(d.waffen) ? d.waffen.find((q) => q?.id === id) : null, m = WAFFEN[id]; return { id, magazin: m.nahkampf ? Infinity : Math.floor(zahl(w?.magazin, 0, m.magazin, m.magazin)), reserve: Math.floor(zahl(w?.reserve, 0, 999, m.reserve)) }; });
  return { version: VERSION, teile: Math.floor(zahl(d.teile, 0, 99999, 0)), implantate: im, waffen: wa, wi: Math.floor(zahl(d.wi, 0, REIHE.length - 1, 0)), x: zahl(d.x, -1e5, 1e5, 5.1), z: zahl(d.z, -1e5, 1e5, 27), dreh: zahl(d.dreh, -1e4, 1e4, .1), uhr: zahl(d.uhr, 0, 1e8, 0), besiegt: Array.isArray(d.besiegt) ? d.besiegt.filter((s) => typeof s === 'string' && s.length < 40).slice(-300) : [] };
}
const les = (o, k) => { try { return JSON.parse(o.getItem(k)); } catch { return null; } };
export function lade(o) { const a = pruefe(les(o, A)); if (a) return { stand: a, sicherung: false }; const b = pruefe(les(o, B)); return { stand: b, sicherung: !!b }; }
export function schreibe(o, d) { try { const alt = o.getItem(A); if (alt && pruefe(les(o, A))) o.setItem(B, alt); o.setItem(A, JSON.stringify(d)); return true; } catch { return false; } }
export function loesche(o) { try { o.removeItem(A); o.removeItem(B); } catch { /* gesperrt */ } }
export const wahl = (o) => les(o, E) || {}; export const merkeWahl = (o, d) => { try { o.setItem(E, JSON.stringify(d)); } catch { /* gesperrt */ } };
export const ablage = () => { try { return window.localStorage; } catch { return { getItem: () => null, setItem: () => { throw new Error('gesperrt'); }, removeItem: () => {} }; } };
