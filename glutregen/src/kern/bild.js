// Bildkette: Spiegelung, Szene, Leuchten, Filmkurve. Klein gehalten für Handys.
import * as THREE from 'three';
import { U } from '../welt/stoffe.js';
const VS = `out vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
const stoff = (fs, un) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: `precision highp float; in vec2 u; out vec4 aus; uniform sampler2D t; uniform vec2 px;` + fs, uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, ...un }, depthTest: false, depthWrite: false });
export const STUFEN = [
  { name: 'Niedrig', pr: .8, refl: 0, msaa: 0, sicht: 2, regen: 900, fein: 0 },
  { name: 'Mittel', pr: 1.1, refl: .3, msaa: 0, sicht: 3, regen: 1800, fein: 1 },
  { name: 'Hoch', pr: 1.5, refl: .4, msaa: 2, sicht: 4, regen: 3000, fein: 1 },
  { name: 'Ultra', pr: 2, refl: .5, msaa: 4, sicht: 5, regen: 5000, fein: 1 },
];
export class Bild {
  constructor(ren) {
    this.ren = ren; const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.haupt = null; this.refl = rt({ depthBuffer: true }); this.g = [0, 1, 2, 3].map(() => [rt(), rt()]);
    this.kam = new THREE.Camera(); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.netz = new THREE.Mesh(geo); this.netz.frustumCulled = false; this.sz = new THREE.Scene(); this.sz.add(this.netz);
    this.hell = stoff(`void main(){ vec3 c=(texture(t,u+px*vec2(.5,.5)).rgb+texture(t,u+px*vec2(-.5,.5)).rgb+texture(t,u+px*vec2(.5,-.5)).rgb+texture(t,u-px*.5).rgb)*.25; c=min(c,vec3(8.)); float l=max(c.r,max(c.g,c.b)); aus=vec4(c*smoothstep(.45,1.3,l),1.); }`);
    this.weich = stoff(`uniform vec2 r; void main(){ vec3 c=texture(t,u).rgb*.227; vec2 a=r*px*1.385,b=r*px*3.23; c+=(texture(t,u+a).rgb+texture(t,u-a).rgb)*.316+(texture(t,u+b).rgb+texture(t,u-b).rgb)*.0703; aus=vec4(c,1.); }`, { r: { value: new THREE.Vector2() } });
    this.ende = stoff(`uniform sampler2D a,b,c,d; uniform float zeit; 
      vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 q=u-.5; vec3 s=texture(t,u).rgb; vec3 gl=texture(a,u).rgb*.30+texture(b,u).rgb*.26+texture(c,u).rgb*.22+texture(d,u).rgb*.20; s+=gl*.75;
      s*=1.-dot(q,q)*.75; s=film(s*1.32); float l=dot(s,vec3(.3,.55,.15)); s=mix(vec3(l),s,1.08); s+=vec3(.002,.0015,.005)*(1.-l);
      s=pow(s,vec3(1./2.2)); s+=(fract(sin(dot(gl_FragCoord.xy+fract(zeit)*91.,vec2(12.9898,78.233)))*43758.5)-.5)*.022; aus=vec4(s,1.); }`, { a: { value: null }, b: { value: null }, c: { value: null }, d: { value: null }, zeit: { value: 0 } });
  }
  groesse(w, h, st) {
    if (!this.haupt || this.msaa !== st.msaa) { this.haupt?.dispose(); this.haupt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: st.msaa }); this.msaa = st.msaa; }
    this.st = st; this.haupt.setSize(w, h); const f = st.refl || .1; this.refl.setSize(Math.max(4, w * f | 0), Math.max(4, h * f | 0)); this.g.forEach((p, i) => p.forEach((t) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))));
    U.uAufl.value.set(w, h); U.uReflAn.value = st.refl ? 1 : 0; U.uFein.value = st.fein;
  }
  lauf(m, ziel) { this.netz.material = m; this.ren.setRenderTarget(ziel); this.ren.render(this.sz, this.kam); }
  zeichne(scn, kam, nurOben, zeit, hand) {
    const { ren } = this;
    if (this.st.refl) { // Welt an y=0 gespiegelt: das Ergebnis liegt schon passend im Bildraum
      nurOben.forEach((o) => { o.merk = o.visible; o.visible = false; }); scn.scale.y = -1; U.uSpiegel.value = -1; U.uRefl.value = null; ren.setRenderTarget(this.refl); ren.render(scn, kam);
      scn.scale.y = 1; U.uSpiegel.value = 1; nurOben.forEach((o) => { o.visible = o.merk; }); U.uRefl.value = this.refl.texture;
    }
    ren.setRenderTarget(this.haupt); ren.render(scn, kam); if (hand?.gr.visible) { ren.autoClear = false; ren.clearDepth(); ren.render(hand.scn, hand.kam); ren.autoClear = true; }
    let q = this.haupt; this.g.forEach(([x, y], i) => {
      const e = i ? this.weich : this.hell; e.uniforms.t.value = q.texture; e.uniforms.px.value.set(1 / q.width, 1 / q.height); if (i) e.uniforms.r.value.set(.7, .7); this.lauf(e, x);
      const w = this.weich.uniforms; w.px.value.set(1 / x.width, 1 / x.height); w.t.value = x.texture; w.r.value.set(1, 0); this.lauf(this.weich, y); w.t.value = y.texture; w.r.value.set(0, 1); this.lauf(this.weich, x); q = x; });
    const e = this.ende.uniforms; e.t.value = this.haupt.texture; ['a', 'b', 'c', 'd'].forEach((k, i) => { e[k].value = this.g[i][0].texture; }); e.zeit.value = zeit; this.lauf(this.ende, null);
  }
}
