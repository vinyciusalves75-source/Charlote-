import fs from 'node:fs';
const CLS = { living_street: 0.8, residential: 1, unclassified: 1.1, service_other: 1.3, tertiary: 1.6, secondary: 2.6, primary: 4.5, trunk: 40, motorway: 100 }, NOCAR = /^(footway|sidewalk|path|track|mountain_bike|bridleway|pedestrian|pedestrian_crossing|steps|elevator|construction|ferry|rail-ferry)$/, SEEN = ['edge.use', 'edge.road_class', 'edge.speed_limit', 'edge.length', 'edge.unpaved', 'edge.surface', 'edge.cycle_lane'];
const HIT = { fechada: 6000, agua: 6000, acidente: 600, perigo: 500, semdef: 250, buraco: 90 };
const cost27 = (es) => {
  const o = { risk: 0, fast: 0, ave: 0, br: 0, brAt: -1, off: 0, dirt: 0, m: 0 };
  for (const e of es) {
    const m = (e.length || 0) * 1000, c = e.road_class || 'unclassified', L = +e.speed_limit || 0, bad = e.unpaved || /gravel|dirt|compacted|impassable/.test(e.surface || ''); let w = CLS[c] || 1.5;
    if (L > 60) w *= 2.5; else if (L > 50) w *= 1.7; else if (L > 40) w *= 1.25;
    if (e.use === 'cycleway') w = 1.1; else if (NOCAR.test(e.use || '')) { w = 14; o.off += m; } else if (e.use === 'driveway') w = 4;
    if (e.cycle_lane && e.cycle_lane !== 'none' && w < 20) w *= 0.7; if (bad) { w *= 2.2; o.dirt += m; }
    if (c === 'trunk' || c === 'motorway') { if (o.brAt < 0) o.brAt = o.m; o.br += m; } else if (e.use !== 'cycleway' && (c === 'primary' || L > 50)) o.fast += m;
    if (/^(primary|secondary)$/.test(c)) o.ave += m; o.risk += m * w; o.m += m;
  }
  return o;
};

const B = 'https://valhalla1.openstreetmap.de', H = { 'user-agent': 'ScootersListTeste/1.0 (github.com/vinyciusalves75-source)' }, nap = (t) => new Promise((r) => setTimeout(r, t)), out = [], log = (...a) => { console.log(...a); out.push(a.join(' ')); };
const T = { 'Maringá: Catedral → UEM': [[-23.4263, -51.9385], [-23.4054, -51.9382]], 'Maringá: Catedral → Catuaí': [[-23.4263, -51.9385], [-23.4394, -51.8955]], 'Maringá → Sarandi (centros)': [[-23.4263, -51.9385], [-23.4441, -51.8739]], 'Marialva → Sarandi (centros)': [[-23.4850, -51.7917], [-23.4441, -51.8739]], 'São Paulo: Sé → Ibirapuera': [[-23.5505, -46.6333], [-23.5874, -46.6576]], 'Curitiba: Tiradentes → Barigui': [[-25.4284, -49.2733], [-25.4230, -49.3080]], 'Rio: Copacabana → Centro': [[-22.9711, -43.1822], [-22.9035, -43.1766]], 'Londrina: centro → UEL': [[-23.3103, -51.1628], [-23.3270, -51.2010]] };
const pm = async (p, opt) => { await nap(1200); const r = await fetch(B + p, { ...opt, headers: H, signal: AbortSignal.timeout(20000) }); const t = await r.text(); if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 90)); return JSON.parse(t); };
const tr = (enc, costing, attrs) => pm('/trace_attributes', { method: 'POST', body: JSON.stringify({ encoded_polyline: enc, costing, shape_match: 'edge_walk', filters: { attributes: attrs, action: 'include' } }) });
for (const [n, [a, b]] of Object.entries(T)) {
  log('\n## ' + n); const L = [], t0 = Date.now(); let q = 0;
  for (const [cost, o] of [['motor_scooter', { top_speed: 32, use_primary: 0 }], ['bicycle', { bicycle_type: 'Hybrid', use_roads: 0.3, use_hills: 0.5, avoid_bad_surfaces: 0.95, cycling_speed: 25 }]]) try { q++; const d = await pm('/route?json=' + encodeURIComponent(JSON.stringify({ locations: [a, b].map((x) => ({ lat: x[0], lon: x[1] })), costing: cost, costing_options: { [cost]: o }, units: 'kilometers', language: 'pt-BR', alternates: 2 }))); for (const x of [d, ...(d.alternates || [])]) L.push({ cost, enc: x.trip.legs[0].shape, km: x.trip.summary.length, man: x.trip.legs[0].maneuvers }); } catch (e) { log(cost, 'ERRO', e.message); }
  for (const r of L) try { q++; const o = cost27((await tr(r.enc, r.cost, SEEN)).edges); for (const m of r.man) o.risk += [13, 14, 15, 16].includes(m.type) ? 60 : [9, 10, 11, 12].includes(m.type) ? 20 : 0; r.o = o; r.k = o.risk + (o.br > 120 ? 1e6 : 0); } catch (e) { r.k = 1e8; r.e = e.message; }
  for (let i = 0; i < 4; i++) { L.sort((x, y) => x.k - y.k); const t = L[0]; if (!t || t.cost !== 'bicycle' || t.legal !== undefined) break; q++; try { await tr(t.enc, 'auto', ['edge.length']); t.legal = true; } catch (e) { t.legal = false; t.k += /443|442|400/.test(e.message) ? 1e7 : 500; } if (t.o && t.o.off > 0) t.k += t.o.off * 12; }
  for (const r of L.sort((x, y) => x.k - y.k)) log(r === L[0] ? '🛡️' : '  ', r.cost, r.km.toFixed(1) + ' km | risco', Math.round(r.k), r.o ? '| avenida rápida ' + Math.round(r.o.fast) + ' m | avenidas ' + Math.round(r.o.ave) + ' m | rodovia ' + Math.round(r.o.br) + ' m | trilha ' + Math.round(r.o.off) + ' | terra ' + Math.round(r.o.dirt) : r.e, r.legal === undefined ? '' : r.legal ? '| mão ok' : '| carro não passa');
  log('pedidos', q, Math.round((Date.now() - t0) / 1000) + ' s');
}
fs.mkdirSync('saida', { recursive: true }); fs.writeFileSync('saida/seguro.txt', out.join('\n'));
