// node film.js <pc|hoch|quer> <präfix> <zeit,zeit,...>
const {los}=require('./start.js');(async()=>{const [,,art,pre,zs]=process.argv,k=await los(art,['krieger',null,null],3);const T0=Date.now();
await k.f(()=>{S.af={s:6,t:60,z:3,n:0};S.zeit=.36;S.x=WIEGE.platz[0];S.z=WIEGE.platz[1];nachladen('nidhoegg',()=>{});teleport(...WIEGE.platz);S.ry=0;leerM()});
for(let i=0;i<70;i++){if(await k.f(()=>{while(FT.hoch.length){const x=FT.hoch.shift();ren.initTexture(x);x.oben=1;FT.neuDa(x.name)}__leise(()=>__takt(1,33));leerM();return !!AF.film||(NIDH.da()&&FT.warten===0&&(AF.los(),0))}))break;await k.p.waitForTimeout(400)}
console.log('film',await k.f(()=>[!!AF.film,document.body.dataset.film]),(Date.now()-T0)/1000);
for(const z of zs.split(',').map(Number)){await k.f(z=>{__leise(()=>{let n=0;while(AF.film&&AF.film.t<z&&n++<1200)__takt(1,33)});__takt(1,33)},z);if(z<31.5)await k.shot((process.env.AUS||'.')+'/'+pre+String(Math.round(z*10)).padStart(3,'0')+'.jpg');console.log(z,await k.f(()=>[AF.film&&+AF.film.t.toFixed(2),LOHE.l.length,ren.info.render.triangles]),(Date.now()-T0)/1000)}
console.log(k.fehler());await k.ende()})().catch(e=>{console.log('TOT',e.stack.slice(0,900));process.exit(1)});
