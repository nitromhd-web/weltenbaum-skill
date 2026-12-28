// node fl.js <pc|hoch|quer>: Regeln und Bilder des Spielflusses
const {los}=require('./start.js');(async()=>{const art=process.argv[2];let n=0,x=0;const ok=(b,t)=>{b?n++:x++;console.log((b?'ok  ':'FEHLT ')+t)};const k=await los(art,['krieger','schmied',null],12);
await k.lauf(3);await k.f(()=>{window.G=[];const z=FLUSS.takt;leerM();S.erT=1e9;S.gezId='k'+S.kap;window.frei=n=>__leise(()=>{for(let i=0;i<n;i++){if(!document.querySelector('#dialog').hidden){zuD()}__takt(1,33);const g=$('#gross');const t=g.children[0].textContent;if(g.classList.contains('an')&&G[G.length-1]!==t)G.push(t)}});frei(200);G.length=0});
const r=await k.f(()=>{UI.gross('Stufe 13','x');UI.gross('Stufe 14','x');UI.gross('Midgard: Bekannt','Dein Ruf: +2 %');UI.gross('Kapitel vollendet','y');UI.gross('Der Weltenbaum wächst','z');frei(230);return G.slice()});
ok(JSON.stringify(r)===JSON.stringify(['Stufe 13','Stufe 14','Kapitel vollendet','Der Weltenbaum wächst'])||r.join()==='Stufe 14,Kapitel vollendet,Der Weltenbaum wächst','Meldungen nacheinander: '+r.join(' | '));
const r2=await k.f(()=>{G.length=0;UI.gross('A1','');UI.gross('B1','');UI.gross('Du bist gefallen','Wolf');return $('#gross b').textContent});ok(r2==='Du bist gefallen','Wichtiges verdrängt sofort');await k.f(()=>frei(300));
// Sieg
await k.f(()=>{S.hp=maxHp();S.kap=4;window.bo=mobNeu(0,S.x+4,S.z,1);bo.st='jagd';frei(30);window.m0=bo.mhp;bo.hits=1;bo.perf=3;const sp=S.sp;schaden(bo,1e7);window.dsp=S.sp-sp});
const s=await k.f(()=>({t:$('#siegK').innerText.replace(/\n+/g,' '),v:!$('#siegK').hidden,med:S.med,g:$('#gross').children[0].textContent}));ok(s.v&&/Gold/.test(s.t)&&s.med['Gramhauer, der Wurzelfresser']===3,'Siegeskarte: '+s.t);
await k.f(()=>__takt(18,33));await k.f(()=>{const e=$('#siegK');e.style.animation='none';e.style.opacity=1});await k.shot(__dirname+'/fl_'+art+'_sieg.jpg');
const r3=await k.f(()=>{G.length=0;const d0=!document.querySelector('#dialog').hidden;frei(170);const w=$('#siegK').hidden;return [d0,w]});ok(!r3[0]&&r3[1],'Karte stört nicht und geht von selbst');await k.f(()=>frei(500));
// Niederlage
const v=await k.f(()=>{S.bosse[0]=0;leerM();const m=mobNeu(0,S.x+4,S.z,1);m.st='jagd';frei(3);const h0=m.mhp;m.hp=Math.round(m.mhp*.12);S.hp=1;P.inv=0;treffer(500,m);const kn=FLUSS.knapp;return {kn,v:S.vers,h0,tot:P.tot}});ok(/noch 12 %/.test(v.kn)&&v.tot,'Niederlage: '+v.kn);
const v2=await k.f(()=>{document.querySelector('#dialog').hidden=true;P.tot=0;S.hp=maxHp();leerM();const m=mobNeu(0,S.x+9,S.z,1);m.st='jagd';__leise(()=>__takt(2,33));return m.mhp});ok(Math.abs(v2/v.h0-.92)<.01,'nächster Versuch leichter: '+v.h0+' → '+v2);
// Stufenfenster
await k.f(()=>{leerM();S.hp=maxHp();P.kampf=-99;xp(xpNeed(S.lvl)*1.05);frei(330)});const l=await k.f(()=>({v:!$('#lvF').hidden,t:($('.lN')||{}).innerText}));ok(l.v&&/Als Nächstes/.test(l.t),'Stufenfenster: '+l.t);await k.f(()=>__takt(1,33));await k.shot(__dirname+'/fl_'+art+'_stufe.jpg');
const d=await k.f(()=>{UI.dialog('Test',['a']);const a=$('#lvF').style.visibility;$('#dialog').hidden=true;__leise(()=>__takt(2,33));return [a,$('#lvF').style.visibility]});ok(d[0]==='hidden'&&!d[1],'Stufenfenster weicht dem Gespräch');
console.log(k.fehler(),n+' ok, '+x+' fehlen');await k.ende()})().catch(e=>{console.log('TOT',e.stack.slice(0,600));process.exit(1)});
