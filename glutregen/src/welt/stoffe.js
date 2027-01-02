// Alle Materialien. Lampen stehen im festen Raster, darum rechnet der Shader sie direkt aus: kein einziges echtes Licht nötig.
import * as THREE from 'three';
import { TYP } from './typen.js'; export { TYP };
export const U = {
  uKam: { value: new THREE.Vector3() }, uZeit: { value: 0 }, uUr: { value: new THREE.Vector2() }, uSpiegel: { value: 1 },
  uSchilder: { value: null }, uRefl: { value: null }, uReflAn: { value: 1 }, uAufl: { value: new THREE.Vector2(1, 1) },
  uWarm: { value: new THREE.Color(.135, .058, .030) }, uKalt: { value: new THREE.Color(.012, .019, .050) }, uDicht: { value: .0105 }, uFein: { value: 1 }, uAus: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uBlitz: { value: new THREE.Vector4(0, 0, 0, 0) }, uRegen: { value: 1 },
};
const GEMEIN = /* glsl */`
precision highp float;
uniform vec3 uKam, uWarm, uKalt; uniform float uZeit, uDicht, uFein, uRegen; uniform vec2 uUr; uniform vec4 uAus[8], uBlitz;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float rau(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
vec3 lampe(float quer, float laengs, float y, vec3 n, float s){
  vec3 l=vec3(s*4.6-quer, 6.1-y, 16.-mod(laengs,32.)); float d2=dot(l,l); vec3 r=l/sqrt(d2);
  float kegel=smoothstep(.05,.55,r.y);
  return vec3(1.,.56,.22)*(.12+.88*max(dot(n,r),0.))*kegel*9./(6.+d2);
}
float an(vec2 o){ float a=1.; for(int i=0;i<8;i++) if(uAus[i].w>0.&&distance(uAus[i].xy,o)<1.) a=0.; return a; }
vec3 lampen(vec3 p, vec3 n){
  float x=mod(p.x+32.,64.)-32., z=mod(p.z+32.,64.)-32., sx=x<0.?-1.:1., sz=z<0.?-1.:1.;
  vec2 a=vec2(p.x-x+sx*4.6,floor(p.z/32.)*32.+16.), b=vec2(floor(p.x/32.)*32.+16.,p.z-z+sz*4.6);
  vec3 c=lampe(x,p.z,p.y,n,sx)*an(a)+lampe(z,p.x,p.y,n.zyx,sz)*an(b);
  if(uBlitz.w>0.){ vec3 l=uBlitz.xyz-p; float d=dot(l,l); c+=vec3(1.,.7,.4)*uBlitz.w*(.3+.7*max(dot(n,l/sqrt(d)),0.))/(1.+d*.35); }
  return c;
}
vec3 dunst(vec3 c, vec3 p){
  vec3 d=p-uKam; float w=length(d), f=1.-exp(-w*uDicht);
  vec3 farbe=mix(uWarm,uKalt,smoothstep(-2.,46.,p.y))+uKalt*.35;
  return mix(c,farbe,f);
}`;

export const hausStoff = (defines = {}) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: U, defines,
  vertexShader: GEMEIN + /* glsl */`
  in vec3 farbe; in vec4 dat; uniform float uSpiegel;
  out vec3 vP, vN, vF; out vec2 vU; flat out vec4 vD;
  #ifdef GEHT
  in vec4 gang; // Phase, Ausschlag, Hautton, Vorlage
  void knick(inout vec3 p, inout vec3 n, float y, float a){ float c=cos(a), s=sin(a); p.y-=y; p=vec3(p.x,p.y*c-p.z*s+y,p.y*s+p.z*c); n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c); }
  #endif
  void main(){ vec4 p=vec4(position,1.); vec3 n=normal; vF=farbe;
  #ifdef GEHT
    int g=int(dat.y+.5); if(g>0&&g<5){ float sg=(g==1||g==4)?1.:-1., a=sin(gang.x)*gang.y*sg;
      if(g<3){ if(p.y<.46) knick(p.xyz,n,.46,max(0.,-cos(gang.x)*sg)*gang.y*1.5*smoothstep(.5,.4,p.y)); knick(p.xyz,n,.86,a); }
      else { if(p.y<1.12) knick(p.xyz,n,1.12,-.3-gang.y*.9); knick(p.xyz,n,1.37,a*.8); } }
    else knick(p.xyz,n,.86,gang.w*.16);
    if(farbe.x<-1.5) vF=mix(vec3(.10,.045,.028),vec3(.50,.27,.18),gang.z);
  #endif
  #ifdef USE_INSTANCING_COLOR
    if(farbe.x<0.&&farbe.x>-1.5) vF=instanceColor*farbe.y;
  #endif
  #ifdef USE_INSTANCING
    p=instanceMatrix*p; n=normalize(mat3(instanceMatrix)*n);
  #endif
    p=modelMatrix*p; vP=vec3(p.x,p.y*uSpiegel,p.z); vN=n; vU=uv; vD=dat; gl_Position=projectionMatrix*viewMatrix*p; }`,
  fragmentShader: GEMEIN + /* glsl */`
  in vec3 vP, vN, vF; in vec2 vU; flat in vec4 vD; out vec4 aus;
  uniform sampler2D uSchilder; uniform float uSpiegel;
  vec3 bunt(float a, float b, float c){ vec3 v=vec3(a,b,c)*vec3(1.,.6,.9); v.g=min(v.g,.66*max(v.r,v.b)); return v; } // nie grün
  // Raum hinter der Scheibe: Strahl gegen einen gedachten Kasten, echte Tiefe ohne Geometrie
  vec3 raum(vec2 uv, vec2 gr, float tiefe, vec3 blick, vec3 n, float s, vec3 licht, bool wohnen){
    vec3 t=normalize(cross(vec3(0,1,0),n)); vec3 r=vec3(dot(blick,t),blick.y,max(-dot(blick,n),.02));
    vec3 o=vec3(uv,0.); vec3 k=vec3(((r.x>0.?gr.x:0.)-o.x)/(r.x>0.?max(r.x,1e-4):min(r.x,-1e-4)),((r.y>0.?gr.y:0.)-o.y)/(r.y>0.?max(r.y,1e-4):min(r.y,-1e-4)),tiefe/r.z);
    float m=min(k.x,min(k.y,k.z)); vec3 q=o+r*m; vec3 c;
    if(m==k.z){ vec2 g=q.xy*vec2(5.,2.1); vec2 i=floor(g),f=fract(g); float w=h2(i+floor(s*7.)), hh=.35+.5*h2(i+floor(s*7.)+31.);
      vec3 ware=mix(licht,bunt(w,h2(i+3.7+floor(s)),h2(i+9.1+floor(s))),.6)*(.15+w*.6);
      c=mix(licht*.10,ware,step(.12,f.x)*step(f.x,.9)*step(.1,f.y)*step(f.y,hh)*step(.22,w)); c+=licht*.35*step(f.y,.07); c*=.55+.45*step(.35,abs(q.x/gr.x-.5)+.3*h1(floor(s*3.))); }
    else if(m==k.y) c=r.y>0.? licht*(.5+2.2*step(.8,fract(q.x*.6+.1))*step(.3,fract(q.z*.5))) : licht*.18;
    else { vec2 g=vec2(q.z*1.9,q.y*2.3), i=floor(g)+floor(s*5.)+(r.x>0.?40.:0.), f=fract(g); float w=h2(i); vec3 wa=mix(licht,bunt(w,h2(i+3.),h2(i+7.)),.65)*(.12+w*.5); c=mix(licht*.07,wa,step(.1,f.x)*step(f.x,.86)*step(.1,f.y)*step(f.y,.4+.45*h2(i+5.))*step(.3,w)*step(.5,q.y))+licht*.22*step(f.y,.06)*step(.5,q.y); }
    if(wohnen){ float la=h1(floor(s)+4.), hx=m==k.z?q.x/gr.x:q.z/tiefe; vec2 lp=vec2((.2+.6*la)*gr.x,1.5); // Wohnung: Lampe, Bild, Vorhang, manchmal jemand am Fenster
      vec3 wand=mix(licht,vec3(dot(licht,vec3(.4))),.35)*(m==k.y?.16:.26); float gl=exp(-2.2*distance(q.xy,lp)-.5*(tiefe-q.z)); c=wand*(.45+.3*step(.9,q.y))+licht*gl*1.5;
      if(m!=k.y){ float bi=step(.25,fract(hx*2.+la))*step(fract(hx*2.+la),.6)*step(1.3,q.y)*step(q.y,1.95); c=mix(c,bunt(la,h1(floor(s)+6.),h1(floor(s)+8.))*.22,bi*step(.35,la)); c*=1.-.6*step(q.y,.95)*step(fract(hx*1.5+la),.55); }
      vec2 au=o.xy; float vo=step(au.x,gr.x*(.14+.2*la))+step(gr.x*(.86-.16*la),au.x); c=mix(c,licht*.2*(.65+.35*sin(au.x*38.)),clamp(vo,0.,1.)*step(.3,la)); float pz=.9; vec3 pa=o+r*(pz/r.z); vec2 pq=vec2(pa.x-gr.x*(.3+.4*la),pa.y); if(la>.62&&pz/r.z<m&&(length((pq-vec2(0,1.66))*vec2(1.2,1.))<.12||(abs(pq.x)<.23-.1*smoothstep(1.35,1.5,pq.y)&&pq.y<1.5))) c=licht*.03; return c; }
    float zt=1.5+h1(floor(s)+.3)*.9; vec3 a=o+r*(zt/r.z); if(zt/r.z<m&&a.y<.95&&a.x>gr.x*.12&&a.x<gr.x*.78) c=licht*(.10+.5*step(.88,a.y));
    float zp=zt+.6; a=o+r*(zp/r.z); vec2 pp=vec2(a.x-gr.x*(.25+.4*h1(floor(s)+2.)),a.y); if(zp/r.z<m&&pp.y>.9&&(length((pp-vec2(0,1.62))*vec2(1.2,1.))<.13||(abs(pp.x)<.24-.12*smoothstep(1.3,1.5,pp.y)&&pp.y<1.47))) c=licht*.035;
    return c*mix(1.2,.5,q.z/tiefe);
  }
  // Gedachte Umgebung für Lack: warmer Horizont und verwischte Neonstreifen
  vec3 umwelt(vec3 r){ float a=atan(r.x,r.z), h=r.y; vec3 c=mix(uWarm*2.6,uKalt*3.,smoothstep(-.05,.6,h))*smoothstep(-.7,.1,h);
    float k=rau(vec2(a*3.2+floor(vP.z*.02)*7.,2.+vP.x*.01)), w=h1(floor(a*3.2)); c+=mix(mix(vec3(1.,.5,.16),vec3(.28,.45,1.),step(.45,w)),vec3(1.,.22,.14),step(.8,w))*smoothstep(.55,.85,k)*exp(-pow((h-.22)*5.,2.))*.9;
    return c+vec3(1.,.72,.42)*smoothstep(.93,.985,h)*.35; }
  void main(){
    int typ=int(vD.x+.5); float s=vD.y, breit=vD.w; vec3 n=normalize(vN), b=normalize(vP-uKam); vec3 c=vF, e=vec3(0); float glanz=.05; vec3 nn=n;
    float d=distance(vP,uKam), nah=1.-smoothstep(40.,110.,d);
    float fleck=rau(vP.xz*.35+vP.y*.21+n.xz*9.)*.6+rau(vec2(vU.x*1.7,vP.y*.16)+s)*.4;
    if(typ==5){ float z=.9+.1*sin(uZeit*(5.+s*9.)+s*40.); z*=step(.035,h1(floor(uZeit*11.+s*90.))+step(s,.8));
      vec3 t=texture(uSchilder,vU).rgb; if(vD.z>4.) t*=.72+.28*step(.35,fract(vP.y*9.-uZeit*.6)); c=vec3(.015); e=t*t*(3.-2.*t)*z*min(vD.z,3.)*1.5; }
    else if(typ==6){ e=vF*vD.z; if(vD.y>50.&&vD.y<80.){ float q=mod(uZeit,20.); bool g=vD.y<65.?q<6.4:(q>=10.&&q<16.4); e=(g?vec3(.16,.36,1.):vec3(1.,.14,.06))*vD.z; }
      else if(vD.y>90.){ float x=mod(vP.x+32.,64.)-32., z=mod(vP.z+32.,64.)-32.; vec2 o=abs(x)<abs(z)?vec2(vP.x-x+sign(x)*4.6,floor(vP.z/32.)*32.+16.):vec2(floor(vP.x/32.)*32.+16.,vP.z-z+sign(z)*4.6); e*=an(o); } c=vec3(0); }
    else if(typ==0||typ==2){
      float hoch=typ==0?3.2:3.6, zb=typ==0?2.6:1.5; float nz=max(1.,floor(breit/zb)); zb=breit/nz;
      vec2 g=vec2(vU.x/zb,vU.y/hoch), i=floor(g), f=fract(g); float w=h2(i+s*97.), w2=h2(i.yx+s*31.);
      vec2 r=typ==0?vec2(.2,.24):vec2(.04,.05); vec2 aa=fwidth(g)*.9;
      float schein=smoothstep(r.x-aa.x,r.x+aa.x,f.x)*smoothstep(r.x-aa.x,r.x+aa.x,1.-f.x)*smoothstep(r.y-aa.y,r.y+aa.y,f.y)*smoothstep(.08-aa.y,.08+aa.y,1.-f.y);
      schein=mix(schein,(1.-2.*r.x)*(.92-r.y),clamp(max(aa.x,aa.y)*1.3-.3,0.,1.));
      float stock=h1(i.y+s*13.); float an=step(typ==0?.66:(stock>.7?.25:.88),w);
      vec3 li=mix(vec3(1.,.55,.24),mix(vec3(.45,.62,1.),vec3(1.,.8,.58),step(.4,w2)),step(.55,w2));
      vec3 in_=li*(.22+.5*w2); if(an>0.&&nah>.02&&uFein>.5) in_=mix(in_,raum(fract(g)*vec2(zb,hoch),vec2(zb,hoch),3.2,b,n,w*50.,li*.8,typ==0||w2<.5),nah);
      if(typ==0&&w2>.6) in_*=.55+.45*step(.4,fract(f.y*11.)); 
      e+=in_*an*schein*(typ==0?.95:.7);
      float fuge=1.-smoothstep(0.,.03+aa.y,min(f.y,1.-f.y)); if(typ==0){ float lauf=rau(vec2(vU.x*5.,vU.y*.22+s*9.)); lauf*=smoothstep(.2,.9,f.y+.25*w2); c*=(.38+.85*fleck)*(1.-.55*fuge)*(1.-.5*lauf*lauf);
        vec2 pq=fract(vU/vec2(zb,hoch*.5)); float pa=fwidth(vU.x)*1.5+.012; c*=1.-.35*(1.-smoothstep(0.,pa,min(pq.x,1.-pq.x)*zb));
        c*=mix(1.,.62+.76*rau(vU*22.),nah*.6); float ra=step(r.x-.035,f.x)*step(r.x-.035,1.-f.x)*step(r.y-.03,f.y)*step(.05,1.-f.y)*nah; c=mix(c,vec3(.025),ra*(1.-schein)); c*=1.+1.1*step(abs(f.y-r.y+.045),.018)*step(.14,f.x)*step(.14,1.-f.x)*nah;
        float mitte=step(.012,abs(f.x-.5))*step(.01,abs(f.y-.66)); schein*=mix(1.,mitte,nah); }
      c=mix(c,vec3(.02,.03,.035),schein); glanz=mix(.05,.55,schein); if(typ==2) glanz=.6;
    }
    else if(typ==1){ float w=vU.x*7.; float k=cos(w*3.1416*.5); nn=normalize(n+cross(vec3(0,1,0),n)*k*.55*nah);
      float rost=smoothstep(.5,.82,fleck+.12*(1.-fract(vU.y/2.6))); c=mix(c,vec3(.16,.07,.035),rost*.8); c*=1.-.6*step(fract(vU.y/2.6),.05); glanz=.12*(1.-rost);
      if(breit<4.&&h1(s*77.)>.45){ vec2 q=abs(vU-vec2(breit*.5,1.45))-vec2(.75,.5); float fe=1.-smoothstep(0.,.03,max(q.x,q.y)); e+=vec3(1.,.6,.28)*fe*(.35+.6*h1(s*5.))*step(.06,abs(vU.x-breit*.5)); } }
    else if(typ==3){ float zb=max(3.4,breit/max(1.,floor(breit/4.4))); vec2 f=vec2(mod(vU.x,zb),vU.y); float i=floor(vU.x/zb), w=h1(i*3.7+s*61.), w2=h1(i*9.1+s*17.);
      float innen=step(.22,f.x)*step(.22,zb-f.x)*step(.35,f.y)*step(f.y,2.75); c*=(.3+.75*fleck)*(.65+.6*rau(vU*19.)); c*=1.-.4*step(f.y,.32);
      if(w<vD.z){ vec3 li=w2<.5?vec3(1.,.62,.3):w2<.78?vec3(.40,.56,1.):vec3(1.,.42,.3);
        float sp=step(.045,abs(f.x-zb*.5)); e+=raum(vec2(f.x-.22,f.y-.35),vec2(zb-.44,2.4),4.2,b,n,w*90.,li,false)*innen*sp*1.5; e+=li*1.6*step(2.82,f.y)*step(f.y,2.92)*step(.3,f.x)*step(.3,zb-f.x); c=mix(c,vec3(.02),innen); glanz=mix(.05,.6,innen); }
      else if(w<.86){ float la=fract(f.y*7.); nn=normalize(n+vec3(0,(la-.5)*1.1*nah,0)); c=mix(c,vec3(.075,.085,.09)*(.6+.6*fleck),innen); float spr=smoothstep(.56,.6,rau(vec2(f.x*2.2+w*40.,f.y*2.4)))*step(.6,w2); c=mix(c,mix(vec3(.4,.13,.07),vec3(.16,.12,.38),step(.8,w2)),innen*spr*.7); glanz=.1; } }
    else if(typ==10){ vec2 q=vec2(vU.x/breit*4.,vU.y*3.4), i=floor(q), f=fract(q); float w=h2(i+floor(s*31.)); vec3 li=mix(vec3(.45,.6,1.),vec3(1.,.66,.36),step(.5,s));
      float dose=step(.2,f.x)*step(f.x,.8)*step(.12,f.y)*step(f.y,.76); vec3 w3=mix(mix(vec3(1.,.36,.2),vec3(.4,.5,1.),step(.4,w)),vec3(1.,.75,.35),step(.75,w)); e=li*(.10+.5*step(.9,f.y))+w3*dose*(.35+.5*smoothstep(.2,.5,f.x))*step(.12,w); e*=1.-.5*step(.97,h1(floor(uZeit*9.)+s*50.)); c=vec3(.02); glanz=.5; }
    else if(typ==8){ glanz=.12; c*=.9; }
    else if(typ==9) c*=.85+.3*rau(vU*9.+vD.y);
    else if(typ==7) c*=.5+.65*fleck;
    else c*=.75+.4*fleck;
    float nass=smoothstep(-.2,1.,n.y); 
    vec3 li=lampen(vP,nn); vec3 himmel=mix(uWarm*1.4,uKalt*2.2,.5+.5*nn.y)+uWarm*1.6*exp(-max(vP.y,0.)*.16);
    float ecke=typ==4?1.:mix(.5,1.,smoothstep(0.,1.6,vP.y));
    vec3 aus3=c*(li*1.5+himmel*1.5)*ecke;
    vec3 re=reflect(b,nn); float fr=pow(1.-max(dot(-b,nn),0.),4.);
    aus3+=(glanz+nass*.1)*(.15+.85*fr)*(mix(uWarm*2.4,uKalt*2.,smoothstep(-.2,.5,re.y))+li*.8);
    if(typ==8){ vec3 um=umwelt(re); um=mix(vec3(dot(um,vec3(.33))),um,.72); aus3+=um*(.10+.9*fr)*mix(vec3(.55),c*2.2+.12,.6); } if(typ==9) aus3+=(uWarm*2.2+li*.35+uKalt)*pow(1.-max(dot(-b,nn),0.),3.)*.4;
    aus3+=e; aus=vec4(dunst(aus3,vP),1.);
  }`,
});

export const bodenStoff = () => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: U,
  vertexShader: GEMEIN + `out vec3 vP; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
  fragmentShader: GEMEIN + /* glsl */`
  in vec3 vP; out vec4 aus; uniform sampler2D uRefl; uniform float uReflAn; uniform vec2 uAufl;
  vec2 ringe(vec2 p){ vec2 g=floor(p),f=fract(p)-.5; float w=h2(g), t=fract(uZeit*(.7+w*.6)+w*9.); vec2 o=(vec2(h2(g+3.),h2(g+8.))-.5)*.5; vec2 q=f-o; float r=length(q);
    return q/(r+1e-3)*sin((r-t*.42)*46.)*smoothstep(.07,0.,abs(r-t*.42))*(1.-t); }
  void main(){
    float kx=floor((vP.x+32.)/64.), x=vP.x-kx*64., z=mod(vP.z+32.,64.)-32.;
    float kanal=step(abs(mod(kx+uUr.x,5.)-1.),.1), wasser=kanal*step(abs(x),5.)*step(6.,abs(z));
    #ifdef WASSER
      if(wasser<.5) discard;
    #else
      if(wasser>.5) discard;
    #endif
    vec3 d=vP-uKam; float w=length(d); vec3 b=d/w; float nah=1.-smoothstep(6.,38.,w);
    vec3 n=vec3(0,1,0), c; float nass, streu;
    vec2 rp=(ringe(vP.xz*2.3)+ringe(vP.xz*3.7+5.))*nah*smoothstep(.1,.6,uRegen);
    #ifdef WASSER
      c=vec3(.007,.010,.020); nass=1.; streu=.012;
      vec2 we=vec2(rau(vP.xz*.9+uZeit*.35)-.5,rau(vP.zx*1.1-uZeit*.3)-.5); n=normalize(vec3(we.x*.16+rp.x*.12,1.,we.y*.16+rp.y*.12));
    #else
      float ax=abs(x),az=abs(z), rnd=min(ax,az); bool kreuz=max(ax,az)<7.; float laengs=ax<az?vP.z:vP.x;
      float korn=rau(vP.xz*38.), gr=rau(vP.xz*.42), gr2=rau(vP.xz*2.1);
      float geh=kreuz?0.:smoothstep(4.18,4.22,rnd); float hof=step(7.,rnd);
      vec3 asph=vec3(.026,.027,.032)*(.7+.35*gr2+.35*korn*nah);
      vec2 pl=vP.xz/vec2(1.2,.8); pl.x+=.5*mod(floor(pl.y),2.); vec2 pf=fract(pl), pa=fwidth(pl); float fu=max(1.-smoothstep(.02,.03+pa.x,min(pf.x,1.-pf.x)),1.-smoothstep(.03,.04+pa.y,min(pf.y,1.-pf.y)));
      vec3 stein=vec3(.062,.060,.062)*(.65+.4*h2(floor(pl))+.25*gr2)*(1.-.6*fu*nah);
      c=mix(asph,stein,max(geh,hof));
      float bord=smoothstep(.16,.12,abs(rnd-4.2))*(kreuz?0.:1.); c=mix(c,vec3(.13,.125,.115),bord*(1.-hof));
      float strich=(kreuz?0.:1.)*step(rnd,.09)*step(.45,fract(laengs/5.)); strich=max(strich,(kreuz?0.:1.)*step(3.7,rnd)*step(rnd,3.8));
      float ueb=step(7.6,max(ax,az))*step(max(ax,az),10.4)*step(rnd,3.6)*step(.5,fract((ax<az?vP.x:vP.z)/1.0)); 
      c=mix(c,vec3(.3,.27,.2)*(.55+.45*gr2),max(strich,ueb)*smoothstep(.2,.55,gr2+.25)*(1.-kanal*step(ax,7.)*step(7.,az)));
      float pf2=smoothstep(.47,.62,gr*.75+rau(vP.xz*.11)*.4-.12*max(geh,hof)); nass=mix(.42,1.,pf2); streu=mix(.05,.007,pf2); c*=mix(1.,.45,pf2);
      n=normalize(vec3(rp.x*.14*pf2+(korn-.5)*.03*(1.-pf2),1.,rp.y*.14*pf2+(gr2-.5)*.04));
    #endif
    vec3 li=lampen(vec3(vP.x,max(vP.y,0.),vP.z),n);
    vec3 aus3=c*(li*2.4+uWarm*2.6+uKalt*1.5);
    float fr=.06+.94*pow(1.-max(dot(-b,n),0.),4.); vec3 sp;
    if(uReflAn>.5){ vec2 u=gl_FragCoord.xy/uAufl+vec2(n.x,-abs(n.z))*.55*vec2(1.,1.)*clamp(9./w,.15,1.);
      float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; float st=streu*clamp(14./w,.35,2.); sp=vec3(0);
      for(int i=0;i<8;i++){ float q=(float(i)-3.5+j)*.5; vec3 a=texture(uRefl,u+vec2(q*st*.12*float(i%3-1),q*st)).rgb; sp+=a/(1.+.22*max(a.r,max(a.g,a.b))); } sp*=.158; }
    else { vec3 re=reflect(b,n); sp=mix(uWarm*2.2,uKalt*1.6,smoothstep(0.,.5,re.y))+li*.5; }
    aus3=mix(aus3,sp,clamp(fr*nass*1.35+.09*nass,0.,.95));
    vec3 h=normalize(vec3(0,1,0)-b); aus3+=li*nass*.10*(.4+gl_FragCoord.w);
    aus=vec4(dunst(aus3,vP),1.);
  }`,
});

export const himmelStoff = () => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: U, side: THREE.DoubleSide, depthWrite: false,
  vertexShader: GEMEIN + `out vec3 vP; uniform float uSpiegel; void main(){ vP=vec3(position.x,position.y,position.z); vec4 p=modelMatrix*vec4(position,1.); gl_Position=projectionMatrix*viewMatrix*p; gl_Position.z=gl_Position.w*.99999; }`,
  fragmentShader: GEMEIN + /* glsl */`
  in vec3 vP; out vec4 aus;
  void main(){ vec3 r=normalize(vP); float y=max(r.y,0.); float a=atan(r.z,r.x);
    vec2 q=r.xz/(y+.22); float wo=rau(q*1.3+uZeit*.012)*.55+rau(q*3.1-uZeit*.02)*.3+rau(q*7.)*.15;
    vec3 c=mix(uWarm*1.25+uKalt*.35,uKalt*1.2,smoothstep(0.,.42,y)); c*=.62+.75*wo; 
    // Deich am Horizont mit Kränen und Warnlichtern
    float k=floor(a*26.), f=fract(a*26.), w=h1(k); float deich=.085+.006*step(.5,fract(a*9.));
    float kran=step(.72,w)*(step(abs(f-.5),.05)*step(y,.2+.05*w)+step(abs(y-.185-.05*w),.004)*step(.1,f)*step(f,.95));
    float m=max(step(y,deich),kran); c=mix(c,uWarm*.75+uKalt*.75,m*.62);
    c+=vec3(1.,.2,.1)*step(.72,w)*smoothstep(.0045,0.,length(vec2((f-.5)/26.,y-.2-.05*w)))*step(.3,fract(uZeit*.5+w*5.))*1.6;
    c+=vec3(1.,.6,.25)*smoothstep(.0022,0.,length(vec2((fract(a*40.)-.5)/40.,y-deich)))*.9;
    aus=vec4(c,1.); }`,
});

// Weiche Lichtflecken: Schein an Wand und Boden, Lichtkegel, Dampf
export const scheinStoff = () => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: GEMEIN + `in vec3 farbe; in vec4 dat; out vec3 vP,vF; out vec2 vU; flat out vec4 vD; uniform float uSpiegel;
  void main(){ vec4 p=vec4(position,1.); vF=farbe;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
  #endif
  #ifdef USE_INSTANCING_COLOR
    if(farbe.x<0.) vF=instanceColor*farbe.y;
  #endif
    p=modelMatrix*p; vP=vec3(p.x,p.y*uSpiegel,p.z); vU=uv; vD=dat; gl_Position=projectionMatrix*viewMatrix*p; }`,
  fragmentShader: GEMEIN + /* glsl */`
  in vec3 vP,vF; in vec2 vU; flat in vec4 vD; out vec4 aus;
  void main(){ float a; vec2 q=vU*2.-1.;
    if(vD.x<.5){ a=max(0.,1.-dot(q,q)); a*=a; }
    else if(vD.x<1.5){ float x=mod(vP.x+32.,64.)-32., z=mod(vP.z+32.,64.)-32.; vec2 o=abs(x)<abs(z)?vec2(vP.x-x+sign(x)*4.6,floor(vP.z/32.)*32.+16.):vec2(floor(vP.x/32.)*32.+16.,vP.z-z+sign(z)*4.6); float br=mix(.16,1.,1.-vU.y); a=smoothstep(br,br*.1,abs(q.x))*pow(vU.y,1.3)*(.65+.35*rau(vP.xz*1.5+vec2(uZeit*.5,-uZeit*2.)))*an(o); }
    else if(vD.x>2.5){ float br=mix(.12,1.,vU.y); a=smoothstep(br,0.,abs(q.x))*pow(1.-vU.y,1.6)*(.7+.3*rau(vP.xz*1.2+vec2(0.,-uZeit*3.))); }
    else { float t=rau(vec2(vU.x*3.+vD.y*9.,vU.y*2.4-uZeit*.55))*rau(vec2(vU.x*6.,vU.y*5.-uZeit*.9)+vD.y); a=t*2.2*smoothstep(1.,.2,abs(q.x))*smoothstep(0.,.12,vU.y)*smoothstep(1.,.25,vU.y); }
    float w=distance(vP,uKam); aus=vec4(vF*vD.z*a*exp(-w*uDicht*1.3)*smoothstep(.4,2.5,w),1.); }`,
});

export const regenStoff = () => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: GEMEIN + /* glsl */`
  in vec4 ort; out vec3 vF; out vec2 vU;
  void main(){ float gr=26.; vec3 v=vec3(1.1,-(13.+ort.w*5.),.5); vec3 p=vec3(ort.x*gr,ort.y*16.,ort.z*gr)+v*uZeit;
    vec3 m=uKam-vec3(gr*.5,5.,gr*.5); p=m+mod(p-m,vec3(gr,16.,gr)); vec3 d=p-uKam; float w=length(d);
    vec3 r=normalize(v), s=normalize(cross(d,r)); vec3 q=p+r*(position.y*(.32+.3*ort.w))+s*position.x*(.0035+.0011*w);
    vF=(lampen(p,vec3(0,1,0))*1.7+uKalt*1.6+uWarm)*smoothstep(.7,2.5,w)*smoothstep(13.,8.,w)*step(0.,p.y); vU=position.xy; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
  fragmentShader: `precision highp float; in vec3 vF; in vec2 vU; out vec4 aus; void main(){ aus=vec4(vF*.42*(1.-abs(vU.x))*smoothstep(1.,.3,abs(vU.y)),1.); }`,
});

// Hologramm: Rippen, Rasterzeilen und heller Rand. Der Körper schwingt nach hinten immer stärker.
export const holoStoff = () => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: GEMEIN + /* glsl */`in vec3 farbe; in vec4 dat; out vec3 vP,vN,vF,vL; flat out float vS; uniform float uSpiegel;
  void main(){ vec3 q=position, n=normal; float ph=0.; vF=farbe; vS=dat.y;
  #ifdef USE_INSTANCING
    ph=instanceMatrix[3].x*1.7+float(gl_InstanceID)*2.1;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vF=instanceColor;
  #endif
    vL=position; float l=dat.z, h=clamp(.5-q.z/l,0.,1.); if(l>5.) q.y+=sin(uZeit*.9-h*3.4)*h*h*1.5; else q.x+=sin(uZeit*7.+ph-h*3.)*h*h*.16;
    vec4 p=vec4(q,1.);
  #ifdef USE_INSTANCING
    p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
  #endif
    p=modelMatrix*p; n=mat3(modelMatrix)*n; vP=vec3(p.x,p.y*uSpiegel,p.z); vN=vec3(n.x,n.y*uSpiegel,n.z); gl_Position=projectionMatrix*viewMatrix*p; }`,
  fragmentShader: GEMEIN + /* glsl */`in vec3 vP,vN,vF,vL; flat in float vS; out vec4 aus;
  void main(){ vec3 b=normalize(vP-uKam); float w=distance(vP,uKam), fr=pow(1.-abs(dot(b,normalize(vN))),2.2), gr=vS>.5?1.:9.;
    float rip=smoothstep(.16,.0,abs(fract(vL.z*.62*gr+vL.y*.1)-.5))*.9, zeile=.62+.38*step(.5,fract(vP.y*(gr>2.?60.:7.)-uZeit*1.5)), pu=step(.86,h2(floor(vL.zy*vec2(3.,4.)*gr)))*.9;
    float fl=.86+.14*sin(uZeit*23.)*sin(uZeit*3.1), welle=.6+.8*smoothstep(.8,1.,sin(vL.z*.35*gr-uZeit*1.3));
    vec3 c=vF*(fr*1.25+rip*.28*(1.-fr)+pu*.35+.05)*zeile*fl*welle; if(vS>1.5) c=vec3(1.,.72,.35)*1.6;
    aus=vec4(c*exp(-w*uDicht*.75)*smoothstep(1.,5.,w),1.); }`,
});
