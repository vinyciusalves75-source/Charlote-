exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import sys
JS="""()=>{
 const out={}; let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.283*rnd());
 const run=(name,o)=>{ bulk=true; prev=null;lastFix=null;speedNow=0;T={...newTrip()}; O.m=O.e=0; B={...B,pct:90,m0:0,e0:0}; anchor=look=null;ref=alt=null; let t=Date.now()-1e8+(o.k||0),x=0,y=0,v=0,D=0,dir=0,nx=0,ny=0,seg=0,stop=0,skip=0;
  const emit=(sp,acc)=>onPos({coords:{latitude:-23.4+(y+ny)/111195,longitude:-51.9+(x+nx)/102046,accuracy:acc,speed:sp,altitude:500,altitudeAccuracy:null,heading:null},timestamp:t});
  for(let i=0;i<20;i++){t+=1000;nx=gs()*2;ny=gs()*2;emit(o.nosp?null:Math.max(0,gs()*.1),8)}
  while(D<o.km*1000){ t+=1000; if(stop>0){stop--;v=Math.max(0,v-2.5)} else {v=Math.min(o.v,v+1.2); if(rnd()<.012) stop=8+rnd()*35|0; if(rnd()<.02) dir+=(rnd()<.5?1:-1)*Math.PI/2}
   x+=Math.sin(dir)*v; y+=Math.cos(dir)*v; D+=v; nx+=(-nx*.1+gs()*1); ny+=(-ny*.1+gs()*1);
   if(o.off&&skip<=0&&rnd()<.004) skip=o.off; if(skip>0){skip--; if(o.net&&skip%5===0){const a=nx,b=ny;nx=gs()*30;ny=gs()*30;emit(null,30);nx=a;ny=b} continue}
   emit(o.nosp?null:Math.max(0,v+gs()*.25),6+rnd()*6); }
  for(let i=0;i<60;i++){t+=1000;emit(o.nosp?null:Math.max(0,gs()*.1),8)}
  bulk=false; out[name]=[(D/1000).toFixed(2)+' km de verdade',(O.m/1000).toFixed(2)+' km no app',(100*(O.m/D-1)).toFixed(1)+'%','bateria '+charge().left.toFixed(1)+'%']; };
 for(const v of [4,7,11]) run('normal a '+Math.round(v*3.6)+' km/h',{km:8,v});
 run('passeio curtinho 600 m',{km:.6,v:6});
 run('sinal some 40 s',{km:8,v:8,off:40}); run('sinal some 3 min',{km:8,v:8,off:180});
 run('some e a rede responde',{km:8,v:8,off:60,net:1}); if(window.SEM) {sat=false}
 return out }"""
for f in (['/tmp/v4/index.html'] if len(sys.argv)<2 else sys.argv[1:]):
    g=new(); R=g.evaluate(JS)
    for k,v in R.items(): print(k,v)
    print(g.errs)
