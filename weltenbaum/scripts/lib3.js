// Neue Figur über das echte Startbild; Bildtakt von Hand
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const MT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
exports.start=async({root=process.env.SPIEL||'/home/user/weltenbaum/spiel',w=960,h=540,qual=2,dpr=1,klasse='krieger',touch=0,vor='',init=''}={})=>{
 const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MT[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
 const b=await chromium.launch({args:['--ignore-gpu-blocklist']}),c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,hasTouch:!!touch,isMobile:!!touch});
 const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'||/THREE|WebGL/.test(m.text()))err.push(m.text().slice(0,900))});
 await p.addInitScript(([q,init])=>{if(!localStorage.getItem('weltenbaum-opt'))localStorage.setItem('weltenbaum-opt',JSON.stringify({ultra:1,v4:1,qual:q,fest:1,klang:0}));eval(init);
  window.__q=[];window.requestAnimationFrame=f=>{__q.push(f);return __q.length};window.__t=1000;window.__takt=(n,dt)=>{for(let i=0;i<n;i++){__t+=dt||33;const l=__q;__q=[];for(const f of l)f(__t)}};
  window.__leise=f=>{const r=ren.render,z=ppZeichne;ren.render=function(s,c){if(s!==scn)return r.call(ren,s,c)};ppZeichne=()=>{};try{f()}finally{ren.render=r;ppZeichne=z}};window.__still=(n,dt)=>{if(n>2)__leise(()=>__takt(n-2,dt));__takt(Math.min(2,n),dt)};},[qual,init]);
 await p.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load',timeout:120000});await p.waitForFunction(()=>typeof FT!=='undefined'&&typeof S!=='undefined'&&S,null,{timeout:120000});
 const k={p,b,srv,err,bild:async f=>{await p.evaluate(()=>{bild(.0001);const g=ren.getContext();g.finish()});await p.screenshot({path:f,type:'jpeg',quality:88,timeout:120000})},takt:(n,dt)=>p.evaluate(([n,dt])=>{__still(n,dt);const g=ren.getContext(),b=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)},[n,dt||33]),fehler:()=>[...new Set(err)].filter(x=>!/Driver|parallel|GPU stall/.test(x)).slice(0,8),ende:async()=>{await b.close();srv.close()}};
 await p.waitForFunction(()=>{__leise(()=>__takt(1));return FT.warten===0},null,{timeout:240000,polling:200});await k.takt(10);
 if(vor!=='start'){k.los=async()=>{if(touch)await p.tap('#klassen3 [data-k='+klasse+']');else await p.click('#klassen3 [data-k='+klasse+']');if(touch)await p.tap('#bLos');else await p.click('#bLos')};if(!vor)await k.los()}
 return k};
