// A rota que sai da marginal fica na marginal? (ruas públicas de Marialva-PR)
import fs from 'node:fs'; const o=[],log=(...a)=>{console.log(...a);o.push(a.join(' '))},UA={'user-agent':'ScootersList/2.8 (teste)'};
const q='[out:json][timeout:40];area["name"="Marialva"]["admin_level"="8"]->.a;(way["name"~"Massuo Yoshii"](area.a);way["name"~"Crist.v.o Colombo"](area.a);way["name"~"Avenida dos Cardeais"](area.a););out tags geom;';
let els=[];for(const h of ['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter']){try{const r=await fetch(h,{method:'POST',headers:UA,body:new URLSearchParams({data:q})});els=(await r.json()).elements;break}catch(e){log('overpass',h,e.message)}}
const by=(n)=>els.filter(e=>new RegExp(n).test(e.tags.name));log('vias',by('Massuo').length,by('Crist').length,by('Cardeais').length);
const K=(la)=>111195*Math.cos(la*Math.PI/180),brg=(a,b)=>(Math.atan2((b.lon-a.lon)*K(a.lat),(b.lat-a.lat)*111195)*180/Math.PI+360)%360;
const fim=by('Cardeais')[0].geometry.at(-1);
const moves=(t)=>t.legs[0].maneuvers.map(m=>(m.street_names||['-'])[0]+' '+Math.round(m.length*1000)+'m('+m.type+')').join(' > ');
for(const w of by('Massuo').slice(0,8)){const g=w.geometry;if(g.length<2)continue;const i=Math.floor((g.length-1)/2),a=g[i],b=g[i+1]||g[i],m={lat:(a.lat+b.lat)/2,lon:(a.lon+b.lon)/2},h0=brg(a,b),ow=w.tags.oneway;
 // ponto da avenida mais perto
 let P=null,D=1e9;for(const c of by('Crist'))for(const x of c.geometry){const d=Math.hypot((x.lat-m.lat)*111195,(x.lon-m.lon)*K(m.lat));if(d<D){D=d;P=x}}
 for(const h of (ow==='yes'?[h0]:[h0,(h0+180)%360])){for(const [n,s] of [['na marginal',m],['entre as duas',{lat:(m.lat*0.45+P.lat*0.55),lon:(m.lon*0.45+P.lon*0.55)}]]){
  for(const cost of ['motor_scooter','bicycle']){const body={locations:[{...s,heading:Math.round(h),heading_tolerance:60},fim],costing:cost,units:'kilometers',language:'pt-BR'};
   const r=await fetch('https://valhalla1.openstreetmap.de/route?json='+encodeURIComponent(JSON.stringify(body)),{headers:UA});const d=await r.json().catch(()=>({}));log(w.id,ow||'-','rumo',Math.round(h),'avenida a',Math.round(D)+'m',n,cost,d.trip?d.trip.summary.length.toFixed(2)+'km '+moves(d.trip).slice(0,230):JSON.stringify(d).slice(0,120));await new Promise(z=>setTimeout(z,1100));}}}}
fs.mkdirSync('saida',{recursive:true});fs.writeFileSync('saida/marginal.txt',o.join('\n'));
