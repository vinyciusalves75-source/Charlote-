// Confere os serviços de mapa que o app usa, com pontos públicos (centros das cidades).
import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('saida', { recursive: true });
const UA = { 'user-agent': 'ScootersList/2.4.3 (teste do app; https://splendorous-hamster-d0e698.netlify.app)' }, out = [];
const log = (...a) => { const l = a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); console.log(l); out.push(l); writeFileSync('saida/sonda.txt', out.join('\n')); };
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u, o = {}) => { await nap(1300); const r = await fetch(u, { ...o, headers: { ...UA, ...(o.headers || {}) }, signal: AbortSignal.timeout(40000) }); const t = await r.text(); try { return [r.status, JSON.parse(t)]; } catch { return [r.status, t.slice(0, 200)]; } };
const C = { marialva: [-23.485, -51.7917], sarandi: [-23.4441, -51.8739], maringa: [-23.4205, -51.9331], honda: [-23.4283, -51.914] };
for (const [a, b] of [['marialva', 'maringa'], ['sarandi', 'maringa'], ['maringa', 'sarandi'], ['marialva', 'sarandi']])
  for (const [costing, opt] of [['motor_scooter', { top_speed: 45 }], ['motor_scooter', { top_speed: 45, use_primary: 1 }], ['motorcycle', { use_highways: 0 }], ['auto', { use_highways: 0 }], ['bicycle', { bicycle_type: 'Hybrid', use_roads: 1 }]]) {
    const q = { locations: [{ lat: C[a][0], lon: C[a][1] }, { lat: C[b][0], lon: C[b][1] }], costing, costing_options: { [costing]: opt }, units: 'kilometers', language: 'pt-BR' };
    const [s, d] = await get('https://valhalla1.openstreetmap.de/route?json=' + encodeURIComponent(JSON.stringify(q)));
    log('ROTA', a, b, costing, JSON.stringify(opt), s, d.trip ? [d.trip.summary.length, Math.round(d.trip.summary.time / 60), d.trip.summary.has_highway, d.trip.legs[0].maneuvers.map((m) => (m.street_names || []).join('/') + (m.highway ? '*' : '')).join(' > ').slice(0, 400)] : d);
  }
for (const t of ['pronto socorro', 'upa', 'farmácia', 'oficina de scooter elétrica', 'evjapones', 'supermercado nova era', 'rua dos sabiás marialva']) {
  const la = C.sarandi[0], lo = C.sarandi[1];
  const [s, d] = await get('https://photon.komoot.io/api/?' + new URLSearchParams({ q: t, lat: la, lon: lo, limit: 8, zoom: 12, location_bias_scale: 0.1 }));
  log('PHOTON', t, s, (d.features || []).map((f) => [f.properties.name, f.properties.osm_key + '=' + f.properties.osm_value, f.properties.city, f.geometry.coordinates.map((x) => +x.toFixed(3))]));
  const [s2, d2] = await get('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q: t, format: 'jsonv2', limit: 8, viewbox: [lo - 0.35, la + 0.35, lo + 0.35, la - 0.35].join(','), bounded: 1 }));
  log('NOMINATIM', t, s2, Array.isArray(d2) ? d2.map((x) => [x.name, x.category + '=' + x.type, x.display_name.slice(0, 60)]) : d2);
}
const ov = async (n, f, km) => { const [la, lo] = C.sarandi, [s, d] = await get('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: '[out:json][timeout:25];(' + f.map((x) => 'nwr' + x + '(around:' + km * 1000 + ',' + la + ',' + lo + ');').join('') + ');out center tags 200;' }) }); log('OVERPASS', n, s, (d.elements || []).length, (d.elements || []).slice(0, 25).map((e) => (e.tags || {}).name || '?')); };
await ov('saude', ['["amenity"~"^(hospital|clinic|doctors)$"]', '["healthcare"~"^(hospital|clinic|centre|emergency)$"]'], 25);
await ov('oficinas', ['["shop"~"^(motorcycle|motorcycle_repair|motorcycle_parts|bicycle|tyres|scooter|car_repair|electronics|batteries|battery)$"]', '["service:bicycle:repair"="yes"]', '["craft"~"electr|repair|mechanic"]', '["name"~"scooter|patinete|bike|eletric",i]["shop"]'], 25);
