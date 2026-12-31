import fs from 'node:fs';const read=()=>null;
const CLS = { living_street: 0.8, residential: 1, unclassified: 1.1, service_other: 1.3, tertiary: 1.6, secondary: 2.6, primary: 4.5, trunk: 40, motorway: 100 }, NOCAR = /^(footway|sidewalk|path|track|mountain_bike|bridleway|pedestrian|pedestrian_crossing|steps|elevator|construction|ferry|rail-ferry)$/, SEEN = ['edge.use', 'edge.road_class', 'edge.speed_limit', 'edge.length', 'edge.unpaved', 'edge.surface', 'edge.cycle_lane'];
const HIT = { fechada: 6000, agua: 6000, acidente: 600, perigo: 500, semdef: 250, buraco: 90 };
const noPlate27 = () => (read('scooters-tipo') || 'auto') === 'auto';
const cost27 = (es) => {
  const o = { risk: 0, fast: 0, ave: 0, br: 0, brAt: -1, off: 0, dirt: 0, ciclo: 0, m: 0 }, livre = noPlate27(); // ciclovia: só a scooter sem placa (autopropelido) pode usar
  for (const e of es) {
    const m = (e.length || 0) * 1000, c = e.road_class || 'unclassified', L = +e.speed_limit || 0, bad = e.unpaved || /gravel|dirt|compacted|impassable/.test(e.surface || ''); let w = CLS[c] || 1.5;
    if (L > 60) w *= 2.5; else if (L > 50) w *= 1.7; else if (L > 40) w *= 1.25;
    const faixa = e.cycle_lane && e.cycle_lane !== 'none' && e.cycle_lane !== 'shared'; if (e.use === 'cycleway') { if (livre) { w = 0.45; o.ciclo += m; } else { w = 14; o.off += m; } } else if (NOCAR.test(e.use || '')) { w = 14; o.off += m; } else if (e.use === 'driveway') w = 4;
    if (livre && faixa && e.use !== 'cycleway' && w < 20) { w *= /separated/.test(e.cycle_lane) ? 0.4 : 0.55; o.ciclo += m; } else if (e.cycle_lane === 'shared' && w < 20) w *= 0.8; if (bad) { w *= 2.2; o.dirt += m; }
    if (c === 'trunk' || c === 'motorway') { if (o.brAt < 0) o.brAt = o.m; o.br += m; } else if (e.use !== 'cycleway' && (c === 'primary' || L > 50)) o.fast += m;
    if (/^(primary|secondary)$/.test(c)) o.ave += m; o.risk += m * w; o.m += m;
  }
  return o;
};

const B='https://valhalla1.openstreetmap.de',H={'user-agent':'ScootersListTeste/1.0 (github.com/vinyciusalves75-source)'},nap=(t)=>new Promise((r)=>setTimeout(r,t)),out=[],log=(...a)=>{console.log(...a);out.push(a.join(' '))};
const T={'Maringá: Catedral → UEM':[[-23.4263,-51.9385],[-23.4054,-51.9390]],'Maringá: UEM → Parque do Ingá':[[-23.4054,-51.9390],[-23.4260,-51.9290]],'Curitiba: Centro → Jardim Botânico':[[-25.4297,-49.2719],[-25.4420,-49.2390]],'São Paulo: Paulista':[[-23.5710,-46.6440],[-23.5560,-46.6620]],'São Paulo: Faria Lima':[[-23.5670,-46.6920],[-23.5950,-46.6850]],'Fortaleza: Aldeota → Benfica':[[-3.7380,-38.5000],[-3.7430,-38.5370]],'Rio: Copacabana → Ipanema':[[-22.9660,-43.1800],[-22.9870,-43.2040]],'Brasília: Asa Sul':[[-15.8060,-47.8950],[-15.8300,-47.9230]],'Recife: Boa Viagem':[[-8.1100,-34.8930],[-8.1420,-34.9050]],'Sorocaba: Centro':[[-23.5010,-47.4580],[-23.4800,-47.4400]],'Londrina: Centro → Igapó':[[-23.3100,-51.1600],[-23.3280,-51.1700]],'Marialva: Centro':[[-23.4850,-51.7930],[-23.4790,-51.8010]]};
const call=async(p,b)=>{for(let k=0;k<3;k++){try{const r=await fetch(B+p,{method:'POST',headers:{...H,'content-type':'application/json'},body:JSON.stringify(b),signal:AbortSignal.timeout(25000)});await nap(1100);if(r.ok)return r.json();if(r.status===400)return null}catch(e){}await nap(3000)}return null};
for(const [n,[a,b]] of Object.entries(T)){const L=[];
 for(const [tag,cost,opt] of [['scooter','motor_scooter',{top_speed:45,use_primary:0}],['calma','bicycle',{bicycle_type:'Hybrid',use_roads:.3,use_hills:.5,avoid_bad_surfaces:.95,cycling_speed:25}],['ciclovia','bicycle',{bicycle_type:'Hybrid',use_roads:0,use_hills:.5,avoid_bad_surfaces:.9,cycling_speed:25}]]){
  const d=await call('/route',{locations:[{lat:a[0],lon:a[1]},{lat:b[0],lon:b[1]}],costing:cost,costing_options:{[cost]:opt},alternates:2,units:'kilometers'});
  for(const x of d?[d,...(d.alternates||[])]:[]){const s=x.trip.legs[0].shape,t=await call('/trace_attributes',{encoded_polyline:s,costing:cost,shape_match:'edge_walk',filters:{attributes:SEEN,action:'include'}});if(!t)continue;const o=cost27(t.edges);L.push({tag,m:Math.round(x.trip.summary.length*1000),o,k:o.risk*(1-.4*Math.min(1,o.ciclo/o.m))+x.trip.legs[0].maneuvers.length*30})}}
 L.sort((p,q)=>p.k-q.k);const min=Math.min(...L.map(x=>x.m)),mx=Math.max(...L.map(x=>x.o.ciclo));log(n,'| mais curta',min+'m','| maior trecho de ciclovia',Math.round(mx)+'m');for(const x of L.slice(0,4))log('    ',x===L[0]?'>>':'  ',x.tag,x.m+'m','ciclovia',Math.round(x.o.ciclo)+'m','avenida',Math.round(x.o.ave)+'m','rápida',Math.round(x.o.fast)+'m','trilha/calçada',Math.round(x.o.off)+'m','nota',Math.round(x.k));}
fs.mkdirSync('saida',{recursive:true});fs.writeFileSync('saida/ciclovias.txt',out.join('\n'));
