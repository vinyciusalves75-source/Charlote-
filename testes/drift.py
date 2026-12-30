exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
g=new()
R=g.evaluate("""()=>{
 const out={}; let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.283*rnd());
 const run=(name,o)=>{ bulk=true; prev=null;lastFix=null;T={...newTrip()}; O.m=O.e=0; B={...B,pct:80,m0:0,e0:0}; anchor=look=null;ref=alt=null; let t=Date.now()-1e8,bx=0,by=0; const H=o.h*3600*1000,end=t+H;
  while(t<end){ const dt=o.gap?(rnd()<.5?o.dt:o.gap*(.5+rnd())):o.dt; t+=dt*1000; bx+=(-bx*o.rev+gs()*o.sig); by+=(-by*o.rev+gs()*o.sig); let jx=0,jy=0; if(o.jump&&rnd()<o.jump){jx=(rnd()-.5)*o.js;jy=(rnd()-.5)*o.js}
   onPos({coords:{latitude:-23.4+(bx+jx)/111195,longitude:-51.9+(by+jy)/102000,accuracy:o.acc*(0.6+rnd()*.8),speed:o.sp===null?null:Math.max(0,o.sp+gs()*o.sps),altitude:500+gs()*6,altitudeAccuracy:8,heading:null},timestamp:t}); }
  bulk=false; out[name]=[o.h+' h parada',Math.round(O.m)+' m',+(charge().left).toFixed(1)+'%']; };
 run('bom, veloc 0',{h:1,dt:1,rev:.05,sig:.6,acc:8,sp:0,sps:.05});
 run('dentro de casa, veloc 0',{h:1,dt:1,rev:.02,sig:2,acc:25,sp:0,sps:.15});
 run('casa, veloc ruidosa',{h:1,dt:1,rev:.02,sig:2,acc:25,sp:.2,sps:.35});
 run('casa, saltos',{h:1,dt:1,rev:.02,sig:2,acc:25,sp:0,sps:.1,jump:.01,js:120});
 run('sem veloc',{h:1,dt:1,rev:.02,sig:2,acc:25,sp:null,sps:0});
 run('leituras espaçadas 20-60s',{h:1,dt:4,gap:40,rev:.1,sig:12,acc:25,sp:0,sps:.1});
 run('espaçadas com saltos',{h:1,dt:4,gap:25,rev:.1,sig:10,acc:30,sp:0,sps:.1,jump:.15,js:120});
 run('espaçadas sem veloc',{h:1,dt:4,gap:25,rev:.1,sig:12,acc:30,sp:null,sps:0});
 return out }""")
for k,v in R.items(): print(k,v)
print(g.errs)
