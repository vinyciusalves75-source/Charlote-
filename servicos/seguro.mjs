import fs from 'node:fs';
const B = 'https://valhalla1.openstreetmap.de', H = { 'user-agent': 'ScootersListTeste/1.0 (github.com/vinyciusalves75-source)' }, nap = (t) => new Promise((r) => setTimeout(r, t)), out = [], log = (...a) => { console.log(...a); out.push(a.join(' ')); };
const T = { 'Maringá: Catedral → UEM': [[-23.4263, -51.9385], [-23.4054, -51.9382]], 'Maringá: Catedral → Shopping Catuaí': [[-23.4263, -51.9385], [-23.4394, -51.8955]], 'Maringá → Sarandi (centros)': [[-23.4263, -51.9385], [-23.4441, -51.8739]], 'Marialva → Sarandi (centros)': [[-23.4850, -51.7917], [-23.4441, -51.8739]], 'São Paulo: Sé → Ibirapuera': [[-23.5505, -46.6333], [-23.5874, -46.6576]] };
const V = { atual: ['motor_scooter', { top_speed: 32, use_primary: 0.25 }], calmo: ['motor_scooter', { top_speed: 32, use_primary: 0 }], calmo2: ['motor_scooter', { top_speed: 32, use_primary: 0, use_living_streets: 1, use_hills: 0.3 }], bici: ['bicycle', { bicycle_type: 'Hybrid', use_roads: 0.3, avoid_bad_surfaces: 0.9, cycling_speed: 25 }] };
const pm = async (p, opt) => { await nap(1300); const r = await fetch(B + p, { ...opt, headers: H, signal: AbortSignal.timeout(20000) }); const t = await r.text(); if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 160)); return JSON.parse(t); };
for (const [n, [a, b]] of Object.entries(T)) {
  log('\n## ' + n);
  for (const [v, [cost, o]] of Object.entries(V)) try {
    const d = await pm('/route?json=' + encodeURIComponent(JSON.stringify({ locations: [a, b].map((x) => ({ lat: x[0], lon: x[1] })), costing: cost, costing_options: { [cost]: o }, units: 'kilometers', language: 'pt-BR', alternates: 2 })));
    for (const [i, x] of [d, ...(d.alternates || [])].entries()) { const t = x.trip; let e; try { e = await pm('/trace_attributes', { method: 'POST', body: JSON.stringify({ encoded_polyline: t.legs[0].shape, costing: cost, shape_match: 'edge_walk', filters: { attributes: ['edge.use', 'edge.road_class', 'edge.speed_limit', 'edge.speed', 'edge.length', 'edge.unpaved', 'edge.cycle_lane', 'edge.lane_count', 'edge.traffic_signal', 'edge.names'], action: 'include' } }) }); } catch (er) { log(v, i, t.summary.length + ' km', Math.round(t.summary.time / 60) + ' min', 'trace', er.message); continue; }
      const c = {}, l = {}; for (const g of e.edges) { c[g.road_class] = (c[g.road_class] || 0) + g.length; const s = g.speed_limit === undefined ? '?' + g.speed : g.speed_limit; l[s] = (l[s] || 0) + g.length; }
      const f = (z) => Object.entries(z).map(([k, q]) => k + ':' + q.toFixed(1)).join(' '); log(v, i, t.summary.length + ' km', Math.round(t.summary.time / 60) + ' min |', f(c), '| lim', f(l), '| sinais', e.edges.filter((g) => g.traffic_signal).length, '| usos', [...new Set(e.edges.map((g) => g.use))].join(',')); }
  } catch (e) { log(v, 'ERRO', e.message); }
}
fs.mkdirSync('saida', { recursive: true }); fs.writeFileSync('saida/seguro.txt', out.join('\n'));
