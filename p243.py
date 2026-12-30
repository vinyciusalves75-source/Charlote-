s=open('/tmp/navi_242.js').read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:90],s.count(a)); s=s.replace(a,b)
r("pontos2: 'https://overpass.private.coffee/api/interpreter', ligado: true }","pontos2: 'https://overpass.private.coffee/api/interpreter', lugar2: 'https://photon.komoot.io/api/', locais: 'https://raw.githubusercontent.com/vinyciusalves75-source/Charlote-/locais/v1/', ligado: true }")
# posição guardada: a busca sempre sabe a região, mesmo com o GPS ainda acordando
r("  return { lat: p.coords.latitude, lng: p.coords.longitude };\n}\n","  const at = { lat: p.coords.latitude, lng: p.coords.longitude }; write('scooters-here', { lat: +at.lat.toFixed(4), lng: +at.lng.toFixed(4) });\n  return at;\n}\n// para buscar, serve a última posição conhecida; para traçar rota, só a posição de agora\nasync function regionNow() { const f = prev || lastFix; if (f && Date.now() - f.t < 6e5) return { lat: f.lat, lng: f.lng }; try { return await hereNow(); } catch (e) { const o = prev || lastFix || read('scooters-here'); return o && typeof o.lat === 'number' ? { lat: o.lat, lng: o.lng, old: true } : null; } }\n")
a=s.index("const cacheQ = new Map();"); b=s.index("// o servidor público às vezes está cheio")
s=s[:a]+r"""const REGION = 60; // km: a busca mostra só o que está na região do piloto
const cacheQ = new Map(), tidy = (t) => flat(t).replace(/[^a-z0-9]/g, '');
// junta as listas sem repetir: mesmo nome ou mesmo telefone a menos de 300 m
function merge(...lists) {
  const out = [], grid = new Map();
  for (const x of lists.flat()) {
    const t = tidy(x.name), p = x.phone ? telOf(x.phone).slice(-8) : '', a = Math.floor(x.lat * 300), b = Math.floor(x.lng * 300); let hit = null;
    for (let i = -1; i < 2 && !hit; i++) for (let j = -1; j < 2 && !hit; j++) for (const y of grid.get((a + i) + '_' + (b + j)) || []) if (((p && p === y.p) || (t && y.t && (t === y.t || (t.length > 6 && y.t.length > 6 && (t.includes(y.t) || y.t.includes(t)))))) && M([x.lat, x.lng], [y.o.lat, y.o.lng]) < 300) { hit = y; break; }
    if (hit) { if (!hit.o.phone && x.phone) hit.o.phone = x.phone; continue; }
    const o = { ...x }, k = a + '_' + b; out.push(o); if (!grid.has(k)) grid.set(k, []); grid.get(k).push({ o, t, p });
  }
  return out;
}
// local com posição aproximada na base: antes de traçar, procura a posição pelo endereço
async function goPlace(x) {
  let to = { name: x.name, addr: x.addr, lat: x.lat, lng: x.lng, phone: x.phone, ic: x.ic };
  if (x.approx && x.street) { bubbleSay('Conferindo o endereço...'); try { const g = byKm(x, await geocode(x.street + ', ' + x.city, x, 30))[0]; if (g && g.km < 30) to = { ...to, lat: g.lat, lng: g.lng }; else to.addr += ' · posição aproximada'; } catch (e) { to.addr += ' · posição aproximada'; } }
  return startRoute(to);
}
const byKm = (at, l) => l.map((x) => ({ ...x, km: kmBetween(at, x) })).sort((a, b) => a.km - b.km);

// ---- base de locais do Brasil: quadros de 0,25 grau, guardados no celular para abrir na hora ----
const tiles = new Map();
let tileFail = 0;
function tile(k) {
  if (tiles.has(k)) return tiles.get(k);
  const job = (async () => {
    const url = SVC.locais + k + '.json'; let c = null, old = null;
    try { c = await caches.open('scooters-locais'); old = await c.match(url); } catch (e) {}
    if (old && Date.now() - +(old.headers.get('x-t') || 0) < 14 * 864e5) return old.json();
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!r.ok && r.status !== 404) throw new Error('locais ' + r.status);
      const t = r.ok ? await r.text() : '[]';
      if (c) c.put(url, new Response(t, { headers: { 'content-type': 'application/json', 'x-t': String(Date.now()) } })).catch(() => {});
      return JSON.parse(t);
    } catch (e) { if (old) return old.json(); throw e; }
  })();
  tiles.set(k, job); job.catch(() => tiles.delete(k));
  return job;
}
async function around25(at, km) {
  const dy = km / 111.2, dx = dy / Math.cos(at.lat * Math.PI / 180), ks = [];
  for (let a = Math.floor((at.lat - dy) * 4); a <= Math.floor((at.lat + dy) * 4); a++) for (let b = Math.floor((at.lng - dx) * 4); b <= Math.floor((at.lng + dx) * 4); b++) ks.push(a + '_' + b);
  const got = await Promise.allSettled(ks.map(tile)), ok = got.filter((x) => x.status === 'fulfilled');
  tileFail = got.length - ok.length; if (!ok.length) throw new Error('locais');
  return byKm(at, ok.flatMap((x) => x.value).map((x) => ({ k: x[0], name: x[1], lat: x[2], lng: x[3], street: x[4], city: x[5], phone: x[6] ? (x[6].startsWith('55') && x[6].length > 11 ? '+' : '') + x[6] : '', conf: x[7], approx: !!x[8], addr: [x[4], x[5] && !flat(x[4]).includes(flat(x[5])) ? x[5] : ''].filter(Boolean).join(' · ') }))).filter((x) => x.km <= km);
}
// o que a pessoa procura pelo tipo: [palavras, nome, desenho, letras da base, filtros do mapa]
const CATS = [
  [/pronto ?-?socorro|pronto ?-?atendimento|\bupas?\b|hospita(l|is)|emergencia( medica)?|posto de saude|\bubs\b|unidade de saude|santa casa/, 'Saúde', '🏥', 'h', ['["amenity"~"^(hospital|clinic)$"]']],
  [/farmacias?|drogarias?/, 'Farmácia', '💊', 'f', ['["amenity"="pharmacy"]']],
  [/postos? de (gasolina|combustivel)|postos?$/, 'Posto', '⛽', 'g', ['["amenity"="fuel"]']],
  [/super ?mercados?|mercados?|mercearias?/, 'Mercado', '🛒', 's', ['["shop"~"^(supermarket|convenience)$"]']],
  [/restaurantes?|lanchonetes?|almoc\w+|jantar|comida/, 'Restaurante', '🍽️', '', ['["amenity"~"^(restaurant|fast_food)$"]']],
  [/pizzarias?/, 'Pizzaria', '🍕', '', ['["cuisine"~"pizza"]', '["amenity"="restaurant"]["name"~"pizza",i]']],
  [/padarias?|panificadoras?/, 'Padaria', '🥖', '', ['["shop"="bakery"]']],
  [/caixas? eletronicos?|bancos?|loteric\w+/, 'Banco', '🏦', '', ['["amenity"~"^(bank|atm)$"]']],
  [/estacionamentos?/, 'Estacionamento', '🅿️', '', ['["amenity"="parking"]["access"!="private"]']],
  [/delegacias?|policia( militar| civil)?/, 'Polícia', '🚓', '', ['["amenity"="police"]']],
  [/escolas?|colegios?/, 'Escola', '🏫', '', ['["amenity"="school"]']],
  [/pracas?|parques?/, 'Praça ou parque', '🌳', '', ['["leisure"="park"]["name"]']],
  [/shoppings?( center)?/, 'Shopping', '🛍️', '', ['["shop"="mall"]']],
  [/academias?/, 'Academia', '🏋️', '', ['["leisure"="fitness_centre"]']],
  [/rodoviaria|terminal( urbano)?/, 'Terminal', '🚌', '', ['["amenity"="bus_station"]']],
  [/igrejas?/, 'Igreja', '⛪', '', ['["amenity"="place_of_worship"]["religion"="christian"]["name"]']]
];
const FILL = /\b(mais|perto|proxim[oa]s?|de mim|daqui|aqui|por|um|uma|uns|umas|algum|alguma|o|a|os|as|no|na|em|do|da|de|qual|onde|tem|ficam?|meu|minha|24 ?h(oras)?|abert[oa]s?|cidade|regiao|bairro)\b/g;
const LET = { h: '🏥', f: '💊', g: '⛽', s: '🛒', e: '⚡', m: '🔧', b: '🚲', a: '🔋', p: '🛞', c: '🔌' };
async function byKind(at, c, rest) {
  const words = rest.split(' ').filter((w) => w.length > 2), hit = (x) => { const t = flat(x.name + ' ' + (x.addr || '')); return words.every((w) => t.includes(w)); };
  let base = [], osm = [], bad = 0;
  if (c[3]) try { base = (await around25(at, 40)).filter((x) => x.k === c[3]); } catch (e) { bad++; }
  const take = () => { const all = byKm(at, merge(base, osm)).filter(hit); return all.filter((x) => x.km <= 15).length >= 5 ? all.filter((x) => x.km <= 25) : all; };
  if (take().length < 6) for (const km of [12, 40]) {
    try { osm = (await nearby(at, c[4], km)).filter((x) => x.name || !words.length).map((x) => ({ ...x, name: x.name || c[1], addr: x.addr || c[1] })); bad = 0; } catch (e) { bad++; break; }
    if (take().length >= 4) break;
  }
  let got = take();
  if (c[3] === 'h') { const re = /ubs|posto|unidade/.test(c.w) ? /\bubs\b|posto|unidade (basica|de saude)|\bpsf\b/ : /\bupas?\b/.test(c.w) ? /\bupa|pronto/ : /hospita/.test(c.w) ? /hospital|santa casa/ : null, only = re ? got.filter((x) => re.test(flat(x.name))) : []; if (only.length) got = only; }
  const out = got.map((x) => ({ ...x, ic: c[2] }));
  if (!out.length && bad) throw new Error('busca');
  if (c[3] === 'h' && !/ubs|posto|unidade/.test(c.w)) { const urg = (x) => (/\bupa\b|\bupa \d/.test(flat(x.name)) ? 0 : /pronto|emergencia/.test(flat(x.name)) ? 0.2 : /hospital|santa casa/.test(flat(x.name)) ? 1 : 2); out.sort((a, b) => (a.km + urg(a) * 6) - (b.km + urg(b) * 6)); }
  return out;
}
async function geocode(q, at, km) {
  const p = new URLSearchParams({ q, format: 'jsonv2', limit: '30', countrycodes: 'br', 'accept-language': lang === 'en' ? 'en' : 'pt-BR', addressdetails: '1', extratags: '1' });
  if (at) { const dy = (km || REGION) / 111.2, dx = dy / Math.cos(at.lat * Math.PI / 180); p.set('viewbox', [at.lng - dx, at.lat + dy, at.lng + dx, at.lat - dy].map((v) => v.toFixed(4)).join(',')); if (km) p.set('bounded', '1'); }
  const nr = (q.match(/\b\d{1,5}\b/) || [])[0];
  const out = (await polite(SVC.lugar + '?' + p)).map((x) => {
    const a = x.address || {}, road = a.road || a.pedestrian || '', full = road + (a.house_number ? ', ' + a.house_number : ''), name = x.name || (road ? full : x.display_name.split(',')[0]), city = a.city || a.town || a.village || a.municipality || '';
    const addr = [road && full !== name && road !== name ? full : '', a.suburb || a.neighbourhood, city, nr && road && !a.house_number && tidy(name) === tidy(road) ? 'sem o número exato' : ''].filter(Boolean).join(' · ');
    return { name, addr: addr || x.display_name, city, road: road && tidy(name) === tidy(road) && !a.house_number ? road : '', nr: +nr || 0, lat: +x.lat, lng: +x.lon, phone: (x.extratags || {}).phone || '' };
  });
  return at ? streetNumber(at, out) : out;
}
// rua sem o número no mapa: usa a posição de quem tem endereço conhecido na mesma rua e número vizinho
const roadKey = (t) => flat(t).replace(/\b(avenida|av|rua|r|travessa|tv|alameda|al|rodovia|rod|estrada|estr|praca|pca|pioneir[oa]|pion|doutor|dr|professor|prof|presidente|pres|governador|gov|vereador|ver)\b\.?/g, '').replace(/[^a-z0-9]/g, '');
async function streetNumber(at, list) {
  const done = [], asks = list.some((x) => x.road && x.nr); let all = [];
  if (asks) try { all = await around25(at, 40); } catch (e) {}
  for (const x of list) {
    if (!x.road) { done.push(x); continue; }
    if (done.some((y) => y.road === x.road && y.city === x.city)) continue; // a mesma rua vem em vários pedaços
    if (x.nr) {
      const k = roadKey(x.road); let best = null;
      for (const y of all) { const m = y.street.match(/^(.*?)[,\s]+(?:n[º°o.]*\s*)?(\d{1,5})\b/); if (!m || !k || roadKey(m[1]) !== k || flat(y.city) !== flat(x.city)) continue; const d = Math.abs(+m[2] - x.nr); if (d <= 150 && (!best || d < best.d)) best = { d, n: +m[2], y }; }
      if (best) { x.lat = best.y.lat; x.lng = best.y.lng; x.name = x.road + ', ' + x.nr; x.addr = [x.city, best.d ? 'na altura do nº ' + best.n : ''].filter(Boolean).join(' · '); }
    }
    done.push(x);
  }
  return done;
}
// segundo buscador: entende nomes escritos pela metade. Só entra quando o primeiro não acha nada na região
async function photon(q, at) {
  if (!SVC.lugar2) return [];
  const dy = REGION / 111.2, dx = dy / Math.cos(at.lat * Math.PI / 180), p = new URLSearchParams({ q, limit: '10', lat: at.lat.toFixed(3), lon: at.lng.toFixed(3), bbox: [at.lng - dx, at.lat - dy, at.lng + dx, at.lat + dy].map((v) => v.toFixed(3)).join(',') });
  return ((await polite(SVC.lugar2 + '?' + p, {}, 9000)).features || []).map((f) => { const t = f.properties || {}, st = [t.street, t.housenumber].filter(Boolean).join(', '); return { name: t.name || st, addr: [t.name ? st : '', t.district, t.city].filter(Boolean).join(' · '), city: t.city || '', lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], phone: '' }; }).filter((x) => x.name);
}
// devolve { list: na região, far: em outras cidades }
async function findPlaces(q, at) {
  const key = flat(q) + (at ? at.lat.toFixed(2) + at.lng.toFixed(2) : '');
  if (cacheQ.has(key)) return cacheQ.get(key);
  const w = flat(q), words = w.split(/[^a-z0-9]+/).filter((x) => x.length > 1 && !/^(de|da|do|dos|das|em|no|na)$/.test(x)), whole = tidy(q);
  if (!at) { const l = await geocode(q); return { list: l, far: [] }; }
  let named = [], err = 0;
  if (whole.length > 2) try { named = (await around25(at, 40)).filter((x) => { const n = tidy(x.name), t = flat(x.name + ' ' + x.city); return n.includes(whole) || words.every((y) => t.includes(y)); }).slice(0, 15).map((x) => ({ ...x, ic: LET[x.k] })); } catch (e) {}
  let geo = [], far = [];
  try { geo = isAddr ? await geocode(q, at, 16) : []; if (!geo.length) geo = await geocode(q, at, REGION); } catch (e) { err++; }
  geo = byKm(at, geo).filter((x) => x.km <= REGION);
  if (!geo.length && !named.length) try { geo = byKm(at, await photon(q, at)).filter((x) => x.km <= REGION); } catch (e) { err++; }
  // a pessoa escreveu o nome de outra cidade, ou nada existe por aqui: aí sim olha longe
  const cityHere = [...geo, ...named].some((x) => x.city && w.includes(flat(x.city)));
  if (!cityHere && (/,|\b(em|cidade)\b| - /.test(q) || (!geo.length && !named.length))) try { far = byKm(at, await geocode(q, at)).filter((x) => x.km > REGION); } catch (e) { err++; }
  const asked = far.filter((x) => x.city && new RegExp('\\b' + flat(x.city).replace(/[^a-z0-9 ]/g, '.') + '\\b').test(w));
  const list = asked.length ? asked : byKm(at, merge(named, geo)).sort((a, b) => (tidy(b.name) === whole) - (tidy(a.name) === whole) || a.km - b.km);
  if (!list.length && !far.length && err) throw new Error('busca');
  const out = { list, far: asked.length ? [] : far }; if (!err) cacheQ.set(key, out);
  return out;
}
"""+s[b:]
# rota: scooter, depois sem rodovia e pela rodovia
a=s.index("async function getRoutes("); b=s.index("function plan(t, foot) {")
s=s[:a]+r"""// 1º caminho de scooter. Quando a única ligação entre as cidades é rodovia, ele não existe:
// aí o app busca um caminho por estradas sem rodovia e outro pela rodovia, e diz qual é qual
const COSTS = { motor_scooter: () => ({ top_speed: topSpeed() }), bicycle: () => ({ bicycle_type: 'Hybrid', use_roads: 1, use_hills: 0.5, avoid_bad_surfaces: 0.8, cycling_speed: 25 }), motorcycle: () => ({ use_highways: 0, use_trails: 0, top_speed: Math.max(45, topSpeed()) }), pedestrian: null };
const noWay = (e) => /mapa 400/.test(e && e.message);
async function routeBy(cost, from, to, o) {
  const start = { lat: from.lat, lon: from.lng }, end = { lat: to.lat, lon: to.lng };
  if (o.heading !== undefined) Object.assign(start, { heading: Math.round(o.heading), heading_tolerance: 60 });
  const body = { locations: [start, end], costing: cost, units: 'kilometers', language: 'pt-BR', alternates: o.one || cost !== 'motor_scooter' ? 0 : 2 };
  if (COSTS[cost]) body.costing_options = { [cost]: COSTS[cost]() };
  if (o.avoid && o.avoid.length) body.exclude_locations = o.avoid.slice(0, 20).map((a) => ({ lat: a.la, lon: a.lo }));
  const d = await polite(SVC.rota + '?json=' + encodeURIComponent(JSON.stringify(body)), {}, 20000);
  return [d, ...(d.alternates || [])].filter((x) => x && x.trip && x.trip.legs).map((x) => plan(x.trip, cost));
}
async function getRoutes(from, to, o = {}) {
  if (o.mode === 'pedestrian') return routeBy('pedestrian', from, to, o);
  if (o.cost && o.cost !== 'motor_scooter') try { return await routeBy(o.cost, from, to, o); } catch (e) { if (!noWay(e)) throw e; }
  try { const l = await routeBy('motor_scooter', from, to, o); if (l.length) return l; } catch (e) { if (!noWay(e)) throw e; }
  let calm = [], fast = [], bad = null;
  try { calm = await routeBy('bicycle', from, to, o); } catch (e) { bad = e; }
  if (!(o.one && calm.length)) try { fast = await routeBy('motorcycle', from, to, o); } catch (e) { bad = e; }
  if (!calm.length && !fast.length) throw bad || new Error('mapa 400');
  if (calm.length && fast.length && Math.abs(calm[0].m - fast[0].m) < 60 && !fast[0].hw) return calm;
  return calm.length && fast.length && calm[0].m > fast[0].m * 1.7 + 1500 ? [...fast, ...calm] : [...calm, ...fast];
}
"""+s[b:]
r("function plan(t, foot) {\n","function plan(t, cost) {\n  const foot = cost === 'pedestrian', top = topSpeed() / 3.6;\n")
r("""  for (const m of leg.maneuvers) {
    const len = cum[m.end_shape_index] - cum[m.begin_shape_index], v = m.time > 0 ? Math.min(20, len / m.time) : 6;
""","""  let secs = 0;
  for (const m of leg.maneuvers) {
    const len = cum[m.end_shape_index] - cum[m.begin_shape_index];
    // o tempo do servidor é de bicicleta ou de moto: refaz com a velocidade da scooter
    if (cost === 'bicycle') m.time = Math.max(m.time / 3, len / (top * (len > 900 ? 0.85 : 0.62))); else if (cost === 'motorcycle') m.time = Math.max(m.time, len / (top * 0.95));
    secs += m.time;
    const v = m.time > 0 ? Math.min(20, len / m.time) : 6;
""")
r("s: t.summary.time, eq,","s: cost === 'bicycle' || cost === 'motorcycle' ? secs : t.summary.time, cost, hw: cost === 'motorcycle' && !!(t.summary.has_highway || leg.maneuvers.some((m) => m.highway)), eq,")
r("one: true, avoid: me.avoid,","one: true, cost: me.r.cost, avoid: me.avoid,")
r("{ one: true, avoid, ...(me.head","{ one: true, cost: me.r.cost, avoid, ...(me.head")
r("'Não há caminho até esse lugar.'","'O mapa não achou rua que chegue até esse ponto. Tente digitar o endereço com rua e número.'")
r("me.volta = me.volta || await getRoutes(me.to, me.from, { one: true })","me.volta = me.volta || await getRoutes(me.to, me.from, { one: true, cost: me.r.cost })")
r("""  navSay(t + (f &&""","""  if (N.r.hw) bubbleSay('Este caminho passa por rodovia.');
  navSay(t + (N.r.hw ? 'Atenção: este caminho passa por rodovia. ' : '') + (f &&""")
# cartão da rota
r("""'</small></div><div style="text-align:right"><b>' + num(r.m / 1000, 1) + ' km</b><small>' + (N.list.length > 1 ? 'caminho ' + (N.k + 1) + ' de ' + N.list.length : esc((N.to.addr || '').slice(0, 40))) + '</small></div></div>' + (bx""",
"""'</small></div>' + (N.list.length > 1 ? '<button type="button" class="alt" data-a="outra" aria-label="Ver outro caminho">' : '<div style="text-align:right">') + '<b>' + num(r.m / 1000, 1) + ' km</b><small>' + (N.list.length > 1 ? '⇄ caminho ' + (N.k + 1) + ' de ' + N.list.length : esc((N.to.addr || '').slice(0, 40))) + '</small>' + (N.list.length > 1 ? '</button>' : '</div>') + '</div>'
        + (r.hw ? '<div class="wa">🛣️ <span>Passa por rodovia. Confira se a sua scooter pode circular nela.' + (N.list.some((x) => x.cost === 'bicycle') ? ' Toque em ⇄ para ver o caminho sem rodovia.' : '') + '</span></div>' : r.cost === 'bicycle' ? '<div class="wa gd">🌿 <span>Caminho sem rodovia. Pode ter trecho de estrada antiga: confira o piso.</span></div>' : '') + (bx""")
# busca
a=s.index("  let at = null; try { at = await hereNow(); } catch (e) {}\n  try {\n    let list = [];"); b=s.index("function choose(x) {")
s=s[:a]+r"""  const at = await regionNow(), w = flat(q), me = search.n = (search.n || 0) + 1;
  try {
    let list = [], far = [], tag = 'PERTO DE VOCÊ';
    const c = CATS.find((x) => x[0].test(w)); if (c) c.w = w; const rest = c ? w.replace(new RegExp(c[0].source, 'g'), ' ').replace(FILL, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() : '';
    if (at && REPAIR.test(w)) list = filterRepairs(await repairs(at), w).slice(0, 40);
    else if (at && c) list = (await byKind(at, c, rest)).slice(0, 25);
    if (!list.length) { const f = await findPlaces(q, at); list = f.list; far = f.far; tag = 'RESULTADOS'; if (list.length && at && kmBetween(at, list[0]) > REGION) tag = 'EM OUTRA CIDADE'; }
    if (!dest.open || me !== search.n) return list;
    const km = (l) => l.map((x) => ({ ...x, km: at ? kmBetween(at, x) : undefined })), warnGps = !at ? '<p class="note">⚠️ Sem GPS não sei a sua cidade. Ligue o GPS para ver só o que está perto.</p>' : at.old ? '<p class="note">Usei a sua última posição conhecida.</p>' : '';
    const show = (l, t) => { l.innerHTML = ''; };
    l.innerHTML = warnGps + (list.length ? '<div class="st">' + tag + '</div>' + rowsOf(km(list), '📍') : '<p class="note">Não achei “' + esc(q) + '” na sua região. Tente com a rua, o número e a cidade.</p>' + (far.length ? '<button type="button" class="goo" data-a="longe">Ver em outras cidades</button>' : ''));
    farList = km(far).slice(0, 8);
    return list;
  } catch (e) { if (dest.open && me === search.n) l.innerHTML = '<p class="note">' + (navigator.onLine ? 'A busca não respondeu agora. Tente de novo em instantes.' : 'Sem internet. Conecte para buscar o destino.') + '</p>'; return []; }
}
let farList = [];
"""+s[b:]
r("    const show = (l, t) => { l.innerHTML = ''; };\n","")
r("  else if (a === 'find') search();","  else if (a === 'find') search();\n  else if (a === 'longe') l.innerHTML = '<div class=\"st\">EM OUTRAS CIDADES</div>' + rowsOf(farList, '📍');")
r("(Nominatim, FOSSGIS e Valhalla).","(Nominatim, Photon, FOSSGIS e Valhalla) e locais da <a href=\"https://overturemaps.org\" target=\"_blank\" rel=\"noopener\">Overture Maps Foundation</a>.")
# recarga
r("""list = (await nearby(at, ['["amenity"="charging_station"]'])).slice(0, 10).map(""","""[o1, b1] = await Promise.allSettled([nearby(at, ['["amenity"="charging_station"]'], 30), around25(at, 30).then((l) => l.filter((x) => x.k === 'c'))]);
    if (o1.status === 'rejected' && b1.status === 'rejected') throw o1.reason;
    const list = byKm(at, merge(o1.value || [], b1.value || [])).slice(0, 15).map(""")
r("const at = await hereNow(), [o1","const at = await regionNow(); if (!at) throw new Error('GPS');\n    const [o1")
r("cadastrados em 15 km. Muita","cadastrados em 30 km. Muita")
# oficinas
a=s.index("async function repairs(at) {"); b=s.index("function goTo(where) {")
s=s[:a]+r"""const REPAIR = /oficinas?|consert\w+|borrach\w+|mecanic\w+|bicicletari\w+|auto ?eletric\w+|assistencia( tecnica)?|(loja|venda|revenda)s? de (scooter|patinete|moto|bicicleta|bike)|^(scooters?|patinetes?|e-?bikes?)$|(scooters?|motos?|bicicletas?|bikes?|patinetes?) eletric\w+|baterias?/;
const RK = { e: ['Scooters e elétricas', '⚡'], m: ['Motos', '🏍️'], b: ['Bicicletas', '🚲'], a: ['Autoelétrica e baterias', '🔋'], p: ['Pneus', '🛞'], x: ['Conserto de eletrônicos', '🔌'] };
async function repairs(at) {
  const osm = { motorcycle: 'm', motorcycle_repair: 'm', bicycle: 'b', tyres: 'p', scooter: 'e' }, E = /scooter|patinete|e-?bike|eletric/;
  const fromMap = nearby(at, ['["shop"~"^(motorcycle|motorcycle_repair|bicycle|tyres|scooter)$"]', '["craft"="electronics_repair"]'], 25).then((l) => l.filter((x) => x.name).map((x) => ({ ...x, k: E.test(flat(x.name)) && x.t.shop ? 'e' : osm[x.t.shop] || 'x' })));
  let base = [], miss = null; try { base = (await around25(at, 40)).filter((x) => 'embap'.includes(x.k)); } catch (e) { miss = e; }
  // com a base em mãos, o mapa aberto só completa: não faz a pessoa esperar
  let more = []; try { more = await (base.length > 5 ? Promise.race([fromMap, nap(5000).then(() => [])]) : fromMap); } catch (e) { if (miss) throw e; }
  fromMap.catch(() => {});
  let all = byKm(at, merge(base, more));
  if (all.filter((x) => x.km <= 25).length >= 8) all = all.filter((x) => x.km <= 25 || x.k === 'e');
  return all.map((x) => ({ ...x, kind: RK[x.k][0], ic: RK[x.k][1], addr: x.addr || RK[x.k][0] })).sort((a, b) => (b.k === 'e') - (a.k === 'e') || a.km - b.km);
}
const filterRepairs = (l, w) => { const k = /borrach|pneu/.test(w) ? 'p' : /bicicletari|bicicletas?$|bikes?$/.test(w) && !/eletric/.test(w) ? 'b' : /bateria|auto ?eletric/.test(w) ? 'a' : ''; const f = k ? l.filter((x) => x.k === k || (k === 'a' && x.k === 'e')) : l; return f.length ? f : l; };
showRepairPlaces = async function (q) {
  const card = node('div', '', 'card places'), title = node('p', L('Procurando oficinas perto de você...', 'Looking for repair shops near you...')); card.append(title); $('ai-msgs').append(card); card.scrollIntoView({ block: 'nearest' });
  const at = await regionNow(); let list = [], fail = false;
  if (at) try { list = await repairs(at); } catch (e) { fail = true; }
  const el = list.filter((x) => x.k === 'e').length;
  title.textContent = !at ? L('Não consegui sua localização. Ative o GPS e permita o acesso.', 'I could not get your location. Turn on GPS.') : list.length ? L('Achei ' + list.length + ' locais na sua região' + (el ? ', ' + el + (el === 1 ? ' deles de scooter ou veículo elétrico' : ' deles de scooters e veículos elétricos') : '') + '. Ligue antes para confirmar se atendem a sua scooter.', 'I found ' + list.length + ' places in your area. Call first to check they service your scooter.') : fail ? L('Não consegui consultar a lista agora. Tente de novo em instantes.', 'I could not load the list right now.') : L('Não achei oficinas cadastradas na sua região.', 'No listed places in your area.');
  const p = batNow(), box = node('div', ''), tabs = node('div', '', 'ptabs'); let k = '', n = 6;
  const draw = () => {
    const l = k ? list.filter((x) => x.k === k) : list; box.textContent = '';
    for (const x of l.slice(0, n)) {
      const c = node('div', '', 'pl'); c.innerHTML = '<div class="a"><em>' + x.ic + '</em><div><b>' + esc(x.name) + '</b><small>' + esc(x.kind) + ' · ' + esc(x.addr) + '</small></div><span>' + num(x.km, 1) + ' km<small>🔋 ~' + Math.max(1, Math.round(useOf(x.km * 1300, p))) + '%</small></span></div><div class="c"><button type="button" class="g">🧭 ' + L('Ir com a Charlote', 'Go with Charlote') + '</button>' + (telOf(x.phone) ? '<a href="tel:' + telOf(x.phone) + '">📞 ' + L('Ligar', 'Call') + '</a>' : '') + '</div>';
      c.querySelector('button').onclick = () => { $('ai').close(); goPlace(x); }; box.append(c);
    }
    if (l.length > n) { const m = node('div', '', 'pl'); m.innerHTML = '<div class="c" style="margin:0"><button type="button">' + L('Mostrar mais ' + Math.min(10, l.length - n) + ' de ' + (l.length - n), 'Show more') + '</button></div>'; m.querySelector('button').onclick = () => { n += 10; draw(); }; box.append(m); }
    for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.k === k);
  };
  if (list.length) {
    for (const [key, t] of [['', L('Todas', 'All')], ...Object.entries(RK).map(([a, b]) => [a, b[1] + ' ' + b[0]])]) { const c = key ? list.filter((x) => x.k === key).length : list.length; if (!c) continue; const b = node('button', t + ' (' + c + ')'); b.type = 'button'; b.dataset.k = key; b.onclick = () => { k = key; n = 6; draw(); }; tabs.append(b); }
    if (tabs.children.length > 2) card.append(tabs);
    const w = flat(typeof q === 'string' ? q : ''); if (/borrach|pneu/.test(w) && list.some((x) => x.k === 'p')) k = 'p';
    card.append(box); draw();
  }
  const more = node('div', '', 'pl'); more.innerHTML = '<div class="c" style="margin:0"><button type="button">🔎 ' + L('Digitar outro endereço', 'Type another address') + '</button></div>'; more.querySelector('button').onclick = () => { $('ai').close(); openDest(); }; card.append(more);
  if (list.length) title.scrollIntoView({ block: 'start' });
};
"""+s[b:]
r("  dest.close(); startRoute({ name: x.name || 'Destino', addr: x.addr || '', lat: x.lat, lng: x.lng, phone: x.phone || '' });","  dest.close(); goPlace({ ...x, name: x.name || 'Destino', addr: x.addr || '', phone: x.phone || '' });")
r("  if (/onde (eu )?(posso |consigo ","  if (n.split(/\\s+/).length <= 10 && /perto|proxim|onde (tem|fica|ha)|\\bnear/.test(n) && !/pesso|estacionei|scooter/.test(n) && CATS.some((c) => c[0].test(n.replace(/[?.!]+$/, '')))) { const c = CATS.find((x) => x[0].test(n.replace(/[?.!]+$/, ''))); setTimeout(() => { $('ai').close(); openDest(n.replace(/[?.!]+$/, '').match(c[0])[0]); }, 900); return 'Procurando ' + c[1].toLowerCase() + ' perto de você.'; }\n  if (/onde (eu )?(posso |consigo ")

# ---- qualquer cidade do Brasil ----
r("const REPAIR = /oficinas?|",r"""// "em Curitiba", "na cidade de Recife - PE": acha o centro da cidade e procura lá
const UF = 'acre alagoas amapa amazonas bahia ceara distrito federal espirito santo goias maranhao mato grosso|mato grosso do sul minas gerais para paraiba parana pernambuco piaui rio grande do norte|rio grande do sul rondonia roraima santa catarina sergipe tocantins';
const isUF = (t) => (' ' + UF.replace(/\|/g, ' ') + ' ').includes(' ' + t + ' ');
const cityIn = (w) => { const m = w.replace(/[?.!]+$/, '').trim().match(/.*\b(?:em|cidade de|la em|no|na)\s+([a-z][a-z' -]{2,38}?)(?:\s*[-,/(]\s*([a-z]{2})\)?)?$/); return m && !/\b(mim|casa|aqui|perto|minha?|meu|mapa|scooters?|motos?|bikes?|bicicletas?|cidade|regiao|bairro|centro|rua|avenida|brasil|pais|estado|proxim\w*|eletric\w*|geral|hoje|agora)\b/.test(m[1]) ? [m[1].trim(), m[2] || ''] : null; };
const cityMemo = new Map();
async function cityAt(c) {
  const key = c.join(); if (cityMemo.has(key)) return cityMemo.get(key);
  const p = new URLSearchParams({ city: c[0], country: 'Brasil', format: 'jsonv2', limit: '5', addressdetails: '1', 'accept-language': 'pt-BR' }); if (c[1]) p.set('state', c[1].toUpperCase());
  const l = (await polite(SVC.lugar + '?' + p)).filter((x) => { const a = x.address || {}; return [a.city, a.town, a.village, a.municipality, x.name].some((n) => n && tidy(n) === tidy(c[0])); }), x = l[0], out = x ? { lat: +x.lat, lng: +x.lon, name: x.name || c[0], uf: ((x.address || {})['ISO3166-2-lvl4'] || '').slice(-2) } : null;
  cityMemo.set(key, out); return out;
}
const REPAIR = /oficinas?|""")
r("    if (at && REPAIR.test(w)) list = filterRepairs(await repairs(at), w).slice(0, 40);\n    else if (at && c) list = (await byKind(at, c, rest)).slice(0, 25);",
"""    const ct = (c || REPAIR.test(w)) && cityIn(w), place = ct ? await cityAt(ct).catch(() => null) : null;
    if (place) { list = REPAIR.test(w) ? filterRepairs(await repairs(place), w).slice(0, 40) : (await byKind(place, c, '')).slice(0, 25); tag = 'EM ' + (place.name + (place.uf ? ' · ' + place.uf : '')).toUpperCase(); }
    else if (at && REPAIR.test(w)) list = filterRepairs(await repairs(at), w).slice(0, 40);
    else if (at && c) list = (await byKind(at, c, rest)).slice(0, 25);""")
r("rowsOf(km(list), '📍') :","rowsOf(km(list).map((x) => (place && x.km > 80 ? { ...x, addr: x.addr + (x.phone ? ' · ' + x.phone : '') } : x)), '📍') :")
r("showRepairPlaces = async function (q) {","showRepairPlaces = async function (q, place) {")
r("L('Procurando oficinas perto de você...', 'Looking for repair shops near you...')","place ? L('Procurando em ' + place.name + '...', 'Looking in ' + place.name + '...') : L('Procurando oficinas perto de você...', 'Looking for repair shops near you...')")
r("  const at = await regionNow(); let list = [], fail = false;","  const me = await regionNow(), at = place || me, away = !!place && (!me || kmBetween(me, place) > 80), where = place ? 'em ' + place.name + (place.uf ? ', ' + place.uf : '') + ' e região' : 'na sua região'; let list = [], fail = false;")
r("' locais na sua região'","' locais ' + where")
r("L('Não achei oficinas cadastradas na sua região.'","L('Não achei oficinas cadastradas ' + where + '.'")
r("""' km<small>🔋 ~' + Math.max(1, Math.round(useOf(x.km * 1300, p))) + '%</small></span></div><div class="c"><button type="button" class="g">🧭 ' + L('Ir com a Charlote', 'Go with Charlote') + '</button>' +""","""' km<small>' + (away ? 'do centro' : '🔋 ~' + Math.max(1, Math.round(useOf((place && me ? kmBetween(me, x) : x.km) * 1300, p))) + '%') + '</small></span></div><div class="c"><button type="button" class="g">' + (away ? '📋 ' + L('Copiar endereço', 'Copy address') : '🧭 ' + L('Ir com a Charlote', 'Go with Charlote')) + '</button>' +""")
r("c.querySelector('button').onclick = () => { $('ai').close(); goPlace(x); }; box","c.querySelector('button').onclick = (e) => { if (away) { navigator.clipboard.writeText(x.name + ' · ' + x.addr + (x.phone ? ' · ' + x.phone : '')).catch(() => {}); e.target.textContent = '✓ ' + L('Copiado', 'Copied'); return; } $('ai').close(); goPlace(x); }; box")
r("num(x.km, 1) + ' km<small>' + (away","num(place && !away && me ? kmBetween(me, x) : x.km, 1) + ' km<small>' + (away")
r("function navCommand(text) {\n  const n = flat(text).trim(),","""// lojas e oficinas em qualquer cidade do país
function shopAsk(n) {
  if (!(/oficina|assistencia|borrachari|bicicletari|revend|concessionaria|mecanic|\\blojas?\\b|consert\\w*|arrum\\w*|repar\\w*/.test(n) && /scooter|moto|bike|bicicleta|patinete|eletric|pneu|bateria|oficina|borrachari|bicicletari|mecanic|assistencia/.test(n))) return null;
  const c = cityIn(n);
  if ((c && isUF(c[0]) && !/^(sao paulo|rio de janeiro)$/.test(c[0])) || (!c && /\\b(brasil|pais|estado)\\b/.test(n))) return 'Tenho oficinas, bicicletarias e lojas de scooter do Brasil inteiro na minha lista. Me diga a cidade, por exemplo: oficina de scooter em Curitiba.';
  if (!c) return /\\blojas?\\b|revend|concessionaria/.test(n) && /perto|aqui|proxim|regiao|cidade|onde|tem\\b/.test(n) ? showRepairPlaces(n).then(() => 'Veja os locais na tela.') : null;
  return cityAt(c).then((p) => (p ? showRepairPlaces(n, p).then(() => 'Veja os locais na tela.') : 'Não achei a cidade “' + c[0] + '”. Escreva o nome completo, com o estado se puder.'), () => 'Não consegui consultar a cidade agora. Tente de novo em instantes.');
}
function navCommand(text) {
  { const s = shopAsk(flat(text).trim()); if (s) return s; }
  const n = flat(text).trim(),""")
r("/perto|proxim|onde (tem|fica|ha)|\\\\bnear/.test(n)".replace('\\\\','\\'),"(/perto|proxim|onde (tem|fica|ha)|\\bnear/.test(n) || cityIn(n))")
r(".match(c[0])[0]); }, 900)",".match(c[0])[0] + (cityIn(n) ? ' em ' + cityIn(n).filter(Boolean).join(' - ') : '')); }, 900)")
r("c[1].toLowerCase() + ' perto de você.'; }","c[1].toLowerCase() + (cityIn(n) ? ' em ' + cityIn(n)[0].replace(/(^| )[a-z]/g, (t) => t.toUpperCase()) + '.' : ' perto de você.'); }")

# ---- rodovia só em último caso ----
r("motor_scooter: () => ({ top_speed: topSpeed() })","motor_scooter: () => ({ top_speed: topSpeed(), use_primary: 0.25 })")
r("alternates: o.one || cost !== 'motor_scooter' ? 0 : 2 }","alternates: o.one || cost === 'pedestrian' || cost === 'motorcycle' ? 0 : 2 }")
a=s.index("  if (o.cost && o.cost !== 'motor_scooter') try {"); b=s.index("function plan(t, cost) {")
s=s[:a]+r"""  const attempt = async (cost) => { try { return await routeBy(cost, from, to, o); } catch (e) { if (!noWay(e)) throw e; bad = e; return []; } }, ok = (l) => l.filter((r) => !r.hw);
  let bad = null, all = [];
  // rodovia só entra se a pessoa escolheu esse caminho ou se não existe outro
  if (o.cost === 'motorcycle') { all = await attempt('motorcycle'); if (all.length) return all; }
  if (o.cost !== 'bicycle') all = await attempt('motor_scooter');
  if (!ok(all).length) { try { all = [...await attempt('bicycle'), ...all]; } catch (e) { if (!all.length) throw e; } if (!all.length && o.cost === 'bicycle') all = await attempt('motor_scooter'); }
  if (!all.length || (!o.one && !all.some((r) => r.cost === 'motor_scooter'))) try { all = [...all, ...await attempt('motorcycle')]; } catch (e) { if (!all.length) throw e; }
  if (!all.length) throw bad || new Error('mapa 400');
  // sem rodovia primeiro; tira caminhos repetidos
  const good = ok(all).sort((x, y) => x.s - y.s), road = all.filter((r) => r.hw).sort((x, y) => x.hw - y.hw).slice(0, 1);
  return [...good.filter((r, i) => !good.slice(0, i).some((q) => Math.abs(q.m - r.m) < 40 && [0.3, 0.5, 0.7].every((f) => onRoute(q, ...r.shape[Math.floor((r.shape.length - 1) * f)]).d < 25))).slice(0, 3), ...road];
}
"""+s[b:]
r("hw: cost === 'motorcycle' && !!(t.summary.has_highway || leg.maneuvers.some((m) => m.highway)), eq,","hw: roadM > 250 ? roadM : 0, eq,")
r("  let secs = 0;\n","  let secs = 0, roadM = 0;\n")
r("    secs += m.time;\n","    secs += m.time;\n    if (m.highway || ((m.street_names || []).length && m.street_names.every((x) => /^(rodovia\\b|br-?\\s?\\d|[a-z]{2}-\\d{3})/i.test(x)) && cost !== 'bicycle' && len > 250)) roadM += len;\n")
r("Passa por rodovia. Confira se a sua scooter pode circular nela.' + (N.list.some((x) => x.cost === 'bicycle') ? ' Toque em ⇄ para ver o caminho sem rodovia.' : '')","' + (N.list.some((x) => !x.hw) ? 'Só em caso de urgência: ' : 'Não achei caminho sem rodovia. ') + num(r.hw / 1000, 1) + ' km ' + (N.list.some((x) => !x.hw) ? 'pela rodovia' : 'são nela') + '. Confira se a sua scooter pode circular.'")
r("Caminho sem rodovia. Pode ter trecho de estrada antiga: confira o piso.","Melhor caminho sem rodovia. Pode ter trecho de estrada antiga: confira o piso.")
r("(empty ? 'Ir assim mesmo' : '▶ Iniciar')","(empty ? 'Ir assim mesmo' : r.hw ? 'Ir pela rodovia' : '▶ Iniciar')")
r("'⇄ caminho ' + (N.k + 1) + ' de ' + N.list.length","(r.hw ? '⇄ pela rodovia' : '⇄ caminho ' + (N.k + 1) + ' de ' + N.list.length)")
r("<span>Melhor caminho sem rodovia. Pode","<span>' + (N.k ? 'Outro caminho' : 'Melhor caminho') + ' sem rodovia. Pode")

# ---- atalhos de lugares e botões do mapa ----
r("Perto de mim</small></button></div>')","Perto de mim</small></button></div><div class=\"q4\">' + QUICK.map((x) => '<button type=\"button\" data-q=\"' + x[2] + '\"><em>' + x[0] + '</em>' + x[1] + '</button>').join('') + '</div>')")
r("function openDest(q, forWhat) {\n","const QUICK = [['🛒', 'Mercado', 'mercado'], ['💊', 'Farmácia', 'farmácia'], ['⛽', 'Posto', 'posto de gasolina'], ['🏥', 'Saúde', 'pronto socorro'], ['🍽️', 'Comida', 'restaurante'], ['🥖', 'Padaria', 'padaria'], ['🏦', 'Banco', 'banco'], ['🔧', 'Oficina', 'oficina']];\nfunction openDest(q, forWhat) {\n  dest.classList.remove('res');\n")
r("  $('dest-q').blur(); l.innerHTML","  $('dest-q').blur(); dest.classList.add('res'); l.innerHTML")
r("const b = e.target.closest('button'); if (!b) return;\n  if (b.dataset.i)","const b = e.target.closest('button'); if (!b) return;\n  if (b.dataset.q) { $('dest-q').value = b.dataset.q; return search(); }\n  if (b.dataset.i)")
r("  if (!dest.open) openDest();\n  const l = $('dest-l'); l","  if (!dest.open) openDest();\n  dest.classList.add('res'); const l = $('dest-l'); l")
# botões
r("let nvHtml = '';","""// enquadramento: '' segue a scooter, 'rota' mostra o caminho inteiro
let frame2 = '';
const EYE = SV('<circle cx="32" cy="32" r="16"/><path d="M32 5v11M32 48v11M5 32h11M48 32h11"/><circle cx="32" cy="32" r="5" fill="#fff" stroke="none"/>', '#fff', 5.5), WHOLE = SV('<circle cx="15" cy="49" r="7"/><circle cx="49" cy="15" r="7"/><path d="M22 49h15q9 0 9-9 0-8-9-8H27q-9 0-9-8.500 0-8.500 9-8.500h15"/>', '#fff', 5.5);
const hasLine = () => !!(N && N.r) || T.pts.length > 1;
function seeRoute() {
  const pts = N && N.r ? N.r.shape.slice(N.on ? N.seg : 0) : T.pts.map((p) => [p[0], p[1]]); if (pts.length < 2 || !map) return;
  frame2 = 'rota'; freeTo = 0; const [t, b] = freeArea(), me = prev && N && N.on ? [[prev.lat, prev.lng]] : [];
  map.fitBounds([...me, ...pts], { paddingTopLeft: [46, t + 34], paddingBottomRight: [46, b + 26], maxZoom: 17, animate: false }); paintNav();
}
async function seeMe() {
  frame2 = ''; freeTo = 0;
  if (!prev) { bubbleSay('Procurando a sua posição no GPS...'); paintNav(); try { const a = await hereNow(); if (!prev) prev = lastFix = { ...a, t: Date.now(), v: 0 }; drawRoute(); } catch (e) { bubbleSay('Ligue o GPS para eu achar a scooter.'); paintNav(); return; } }
  if (view === 'br') { view = 'me'; $('map-me').classList.add('on'); $('map-br').classList.remove('on'); }
  if (N && N.on && !N.done) navView(true);
  else { const [t, b, h] = freeArea(), z = 17, at = map.project([prev.lat, prev.lng], z), low = b > h * 0.75 ? 0 : b; map.setView(map.unproject(at.add([0, h / 2 - (t + (h - low - t) / 2)]), z), z, { animate: false }); }
  paintNav();
}
let nvHtml = '';""")
r("mid = (al = true) => '<div class=\"mid\">' + talk + '<div class=\"rt\">' + (al ? warnB : '') + speedo + '</div></div>'","""eyes = [hasLine() ? '<button type="button" class="ey" data-a="rota" aria-label="Ver a rota inteira" aria-pressed="' + (frame2 === 'rota') + '">' + WHOLE + '</button>' : '<span></span>', '<button type="button" class="ey" data-a="eu" aria-label="Voltar para onde a scooter está" aria-pressed="' + (frame2 === '' && !!N && N.on) + '">' + EYE + '</button>'];
  const mid = (al = true) => '<div class="mid">' + talk + '<div class="rt">' + eyes[0] + (al ? warnB : '<span></span>') + eyes[1] + speedo + '</div></div>'""")
r("h = '<div class=\"low\"><div class=\"sh\">' + odCard(N.to.name, { swap: !N.mode, rev: N.rev })","h = '<div class=\"low\"><div class=\"mid\"><span></span><div class=\"rt\">' + eyes.join('') + '</div></div><div class=\"sh\">' + odCard(N.to.name, { swap: !N.mode, rev: N.rev })")
r("else if (a === 'avisar') sheet = 'avisar';","else if (a === 'rota') return seeRoute(); else if (a === 'eu') return seeMe(); else if (a === 'avisar') sheet = 'avisar';")
r("  if (Date.now() < freeTo || !prev) return true;\n","  if (Date.now() < freeTo || !prev) return true;\n  if (frame2 === 'rota' && isFull()) { if (Date.now() - (N.wide || 0) > 8000) { N.wide = Date.now(); seeRoute(); } return true; }\n")
r("(prev ? 'p' : '') + $('route').clientHeight; f(); drawNav();","(prev ? 'p' : '') + $('route').clientHeight; else if (isFull() && view === 'me' && fitted && (frame2 === 'rota' || Date.now() < freeTo)) fitted = view + T.pts.length + (prev ? 'p' : '') + $('route').clientHeight; f(); drawNav();")
r("  endNav(true); sheet = '';\n","  endNav(true); sheet = ''; frame2 = '';\n")
r("  keepAwake(); freeTo = 0;","  keepAwake(); freeTo = 0; frame2 = '';")
r("$('map-full').onclick = (e) => { if (isFull() && sheet) sheet = '';","$('map-full').onclick = (e) => { if (isFull() && sheet) sheet = ''; frame2 = ''; freeTo = 0;")
r("if (window.__x) return;","") if s.count("if (window.__x) return;") else None

r("l.innerHTML = '<div class=\"st\">RECENTES</div>' + rowsOf(","l.innerHTML = '<div class=\"st ln\"><span>RECENTES</span><button type=\"button\" data-a=\"limpa\">🧹 Limpar</button></div>' + rowsOf(")
r("  else if (a === 'longe')","  else if (a === 'limpa') { undoList = recents(); write('scooters-recents', []); results = []; l.innerHTML = '<div class=\"st ln\"><span>LOCAIS APAGADOS</span><button type=\"button\" data-a=\"desfaz\">↩ Desfazer</button></div>'; }\n  else if (a === 'desfaz') { write('scooters-recents', undoList); openDest(); }\n  else if (a === 'longe')")
r("let farList = [];","let farList = [], undoList = [];")

# botões novos à esquerda; alerta e velocímetro à direita
r("'<div class=\"mid\">' + talk + '<div class=\"rt\">' + eyes[0] + (al ? warnB : '<span></span>') + eyes[1] + speedo + '</div></div>'","'<div class=\"mid\"><div class=\"lt\">' + eyes.join('') + '</div>' + talk + '<div class=\"rt\">' + (al ? warnB : '') + speedo + '</div></div>'")
r("'<div class=\"low\"><div class=\"mid\"><span></span><div class=\"rt\">' + eyes.join('') + '</div></div>","'<div class=\"low\"><div class=\"mid\"><div class=\"lt\">' + eyes.join('') + '</div></div>")
r("eyes = [hasLine() ?","eyes = [hasLine() ?")
r("aria-pressed=\"' + (frame2 === 'rota') + '\">' + WHOLE + '</button>' : '<span></span>'","aria-pressed=\"' + (frame2 === 'rota') + '\">' + WHOLE + '</button>' : ''")
r("{ paddingTopLeft: [46, t + 34], paddingBottomRight: [46, b + 26], maxZoom","{ paddingTopLeft: [84, t + 34], paddingBottomRight: [84, b + 30], maxZoom")
# lados trocados: alerta e velocímetro à esquerda, rota e mira à direita
r("'<div class=\"mid\"><div class=\"lt\">' + eyes.join('') + '</div>' + talk + '<div class=\"rt\">' + (al ? warnB : '') + speedo + '</div></div>'","'<div class=\"mid\"><div class=\"lt\">' + (al ? warnB : '') + speedo + '</div>' + talk + '<div class=\"rt\">' + eyes.join('') + '</div></div>'")
r("'<div class=\"low\"><div class=\"mid\"><div class=\"lt\">' + eyes.join('') + '</div></div>","'<div class=\"low\"><div class=\"mid\"><span></span><div class=\"rt\">' + eyes.join('') + '</div></div>")

# ---- endereços do IBGE: rua, número, bairro e CEP ----
r("locais: 'https://raw.githubusercontent.com/vinyciusalves75-source/Charlote-/locais/v1/'","locais: 'https://raw.githubusercontent.com/vinyciusalves75-source/Charlote-/locais/v1/', enderecos: 'https://raw.githubusercontent.com/vinyciusalves75-source/Charlote-/enderecos/v1/'")
# arquivo guardado no celular: serve para locais e endereços
a=s.index("const tiles = new Map();"); b=s.index("async function around25(at, km) {")
s=s[:a]+r"""const tiles = new Map();
let tileFail = 0;
function stored(url, empty = '[]') {
  if (tiles.has(url)) return tiles.get(url);
  const job = (async () => {
    let c = null, old = null;
    try { c = await caches.open('scooters-locais'); old = await c.match(url); } catch (e) {}
    if (old && Date.now() - +(old.headers.get('x-t') || 0) < 14 * 864e5) return old.json();
    try {
      let r; try { r = await fetch(url, { signal: AbortSignal.timeout(15000) }); } catch (e) { if (old) throw e; await nap(700); r = await fetch(url, { signal: AbortSignal.timeout(20000) }); }
      if (!r.ok && r.status !== 404) throw new Error('locais ' + r.status);
      const t = r.ok ? await r.text() : empty;
      if (c) c.put(url, new Response(t, { headers: { 'content-type': 'application/json', 'x-t': String(Date.now()) } })).catch(() => {});
      return JSON.parse(t);
    } catch (e) { if (old) return old.json(); throw e; }
  })();
  tiles.set(url, job); job.catch(() => tiles.delete(url));
  if (tiles.size > 60) tiles.delete(tiles.keys().next().value);
  return job;
}
const tile = (k) => stored(SVC.locais + k + '.json');

// ---- endereços do Brasil (IBGE): um arquivo por cidade ----
const TYPES = { rua: 'rua', r: 'rua', avenida: 'avenida', av: 'avenida', aven: 'avenida', travessa: 'travessa', tv: 'travessa', trav: 'travessa', alameda: 'alameda', al: 'alameda', rodovia: 'rodovia', rod: 'rodovia', estrada: 'estrada', estr: 'estrada', praca: 'praca', pca: 'praca', pc: 'praca', viela: 'viela', beco: 'beco', largo: 'largo', ladeira: 'ladeira', quadra: 'quadra', qd: 'quadra', servidao: 'servidao', via: 'via', passagem: 'passagem', marginal: 'marginal' };
const SHORT = { dr: 'doutor', dra: 'doutora', prof: 'professor', profa: 'professora', pres: 'presidente', gov: 'governador', ver: 'vereador', gal: 'general', gen: 'general', cel: 'coronel', cap: 'capitao', ten: 'tenente', sgt: 'sargento', mal: 'marechal', eng: 'engenheiro', pe: 'padre', sta: 'santa', sto: 'santo', ns: 'nossa senhora', nsa: 'nossa', sra: 'senhora', pref: 'prefeito', dep: 'deputado', sen: 'senador', des: 'desembargador', d: 'dom', jd: 'jardim', jdm: 'jardim', vl: 'vila', pq: 'parque', res: 'residencial', cj: 'conjunto', conj: 'conjunto', pion: 'pioneiro', pio: 'pioneiro', sao: 'sao', n: 'n' };
const NUMW = { um: '1', primeiro: '1', dois: '2', tres: '3', quatro: '4', cinco: '5', seis: '6', sete: '7', oito: '8', nove: '9', dez: '10', onze: '11', doze: '12', treze: '13', quatorze: '14', catorze: '14', quinze: '15', dezesseis: '16', dezessete: '17', dezoito: '18', dezenove: '19', vinte: '20', trinta: '30', ii: '2', iii: '3', iv: '4', vi: '6', vii: '7', viii: '8', ix: '9', xi: '11', xii: '12', xiii: '13', xiv: '14', xv: '15', xvi: '16', xx: '20', xxi: '21', xxiii: '23' };
const GLUE = /^(de|da|do|das|dos|e|a|o|no|na|em|numero|num|nr|n|no|casa|apto?|apartamento|bloco|cep|bairro|uf)$/;
const TITLE = /^(doutora?|professora?|presidente|governador|vereadora?|general|coronel|capitao|tenente|sargento|marechal|engenheir[oa]|padre|prefeito|deputado|senador|desembargador|dom|dona|pioneir[oa]|sao|santa|santo|frei|irma|duque|barao|visconde|princesa|princ|conego|maestro|cabo|soldado|major|almirante|brigadeiro|comendador)$/;
const words = (t) => flat(t).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).flatMap((w) => (SHORT[w] || w).split(' ')).map((w) => NUMW[w] || w);
// diferença pequena de digitação: uma letra, ou duas em palavra comprida
function near1(a, b) {
  if (a === b) return 1; if (/\d/.test(a + b)) return 0;
  if (a.length > 2 && b.startsWith(a)) return 0.86;
  const snd = (x) => x.replace(/ph/g, 'f').replace(/th/g, 't').replace(/y/g, 'i').replace(/w/g, 'v').replace(/z/g, 's').replace(/ç/g, 's').replace(/ch/g, 'x').replace(/sh/g, 'x').replace(/h/g, '').replace(/k|qu/g, 'c').replace(/(.)\1/g, '$1').replace(/n$/, 'm');
  if (snd(a) === snd(b)) return 0.94;
  const max = a.length > 7 ? 2 : a.length > 3 ? 1 : 0; if (!max || Math.abs(a.length - b.length) > max || a[0] !== b[0]) return 0;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const nx = [i]; for (let j = 1; j <= b.length; j++) nx[j] = Math.min(row[j] + 1, nx[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = nx; }
  return row[b.length] <= max ? 0.8 - 0.06 * row[b.length] : 0;
}
let cityList = null;
async function cities() { if (!cityList) cityList = (await stored(SVC.enderecos + 'indice.json')).map((x) => ({ id: x[0], name: x[1], uf: x[2], lat: x[3], lng: x[4], split: x[5], w: flat(x[1]).replace(/[^a-z0-9]+/g, ' ').trim() })); if (!cityList.length) { cityList = null; throw new Error('indice'); } return cityList; }
// separa "avenida brasil 1200 centro maringa" em tipo, nome, número, CEP e cidade
function parseAddr(q, list, at) {
  const f = flat(q), cep = (f.match(/\b(\d{5})-?(\d{3})\b/) || []).slice(1).join(''); let t = f.replace(/\b\d{5}-?\d{3}\b/, ' '), uf = '';
  const u = t.match(/[\s,\-/(]+(ac|al|ap|am|ba|ce|df|es|go|ma|mt|ms|mg|pa|pb|pr|pe|pi|rj|rn|rs|ro|rr|sc|sp|se|to)\)?\s*$/); if (u) { uf = u[1].toUpperCase(); t = t.slice(0, u.index); }
  t = t.replace(/[,\s-]+brasil\s*$/, (m) => (/^[,-]|,/.test(m) && t.trim().split(/\s+/).length > 3 ? ' ' : m));
  let city = null, apart = false; const all = t.replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
  for (let n = Math.min(6, all.length); n > 0 && !city; n--) {
    const tail = all.slice(-n).join(' '), head = all.slice(0, -n), c = list.filter((x) => x.w === tail && (!uf || x.uf === uf)); if (!c.length) continue;
    const rest = head.filter((w) => !TYPES[w] && !GLUE.test(w)); if ((!rest.length || (head.length && TYPES[head.at(-1)])) && !cep) continue;
    city = at ? c.sort((a, b) => kmBetween(at, a) - kmBetween(at, b))[0] : c[0]; apart = new RegExp('(,|-|\\bem)\\s*(cidade de )?' + tail.replace(/ /g, '[^a-z0-9]+') + '[^a-z0-9]*$').test(t) || !!uf; t = head.join(' ');
  }
  let ws = t.replace(/\b(n[º°o.]*|numero)\s*(?=\d)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean), type = '', nr = 0;
  const k = ws.findIndex((w) => TYPES[w]); if (k >= 0 && k < 2) { type = TYPES[ws[k]]; ws.splice(k, 1); }
  const nums = ws.map((w, i) => [/^\d{1,5}$/.test(w), i]).filter((x) => x[0]).map((x) => x[1]);
  if (nums.length && ws.some((w, i) => i !== nums.at(-1) && !GLUE.test(w))) { const j = nums.find((i) => i > 0 && !/^(de|br|pr|rodovia|km)$/.test(ws[i - 1]) && ws[i + 1] !== 'de') ?? -1; if (j > 0) { nr = +ws[j]; ws.splice(j, 1); } }
  ws = ws.filter((w, i) => !GLUE.test(w) || (w.length === 1 && i === ws.length - 1 && i > 0)).flatMap((w) => (SHORT[w] || w).split(' ')).map((w) => NUMW[w] || w);
  return { cep, uf, city, apart, type, nr, ws };
}
function pointAt(flatPts, nr) {
  let n = 0, a = 0, o = 0, p = null; const P = [];
  for (let i = 0; i < flatPts.length; i += 3) { n += flatPts[i]; a += flatPts[i + 1]; o += flatPts[i + 2]; P.push([n, a, o]); }
  if (!nr) { const m = P[P.length >> 1]; return { la: m[1] / 1e5, lo: m[2] / 1e5, gap: 0, n: 0 }; }
  const L = P.filter((x) => x[0] > 0); if (!L.length) return { la: P[0][1] / 1e5, lo: P[0][2] / 1e5, gap: 9999, n: 0 };
  let i = L.findIndex((x) => x[0] >= nr);
  if (i === -1) { p = L.at(-1); return { la: p[1] / 1e5, lo: p[2] / 1e5, gap: nr - p[0], n: p[0] }; }
  if (L[i][0] === nr || i === 0) { p = L[i]; return { la: p[1] / 1e5, lo: p[2] / 1e5, gap: p[0] - nr, n: p[0] }; }
  const x = L[i - 1], y = L[i], g = (nr - x[0]) / (y[0] - x[0]); return { la: (x[1] + (y[1] - x[1]) * g) / 1e5, lo: (x[2] + (y[2] - x[2]) * g) / 1e5, gap: 0, n: nr };
}
async function streetsOf(c, ws) {
  if (!c.split) return stored(SVC.enderecos + c.id + '.json');
  const ls = [...new Set(ws.filter((w) => !TITLE.test(w)).map((w) => (/^[a-z]/.test(w) ? w[0] : '0')))].slice(0, 4), got = await Promise.all((ls.length ? ls : ['0']).map((l) => stored(SVC.enderecos + c.id + '-' + l + '.json'))), seen = new Set();
  return got.flat().filter((x) => { const k = x[0] + x[1]; if (seen.has(k)) return false; seen.add(k); return true; });
}
// devolve endereços achados: [{ name, addr, lat, lng, city, sure }]
async function ibge(q, at) {
  const list = await cities(), tries = [parseAddr(q, list, at)]; if (tries[0].city) { const alt = parseAddr(q, [], at); if (at) { if (tries[0].apart || kmBetween(at, tries[0].city) < 60) tries.push(alt); else tries.unshift(alt); } }
  for (const a of tries) {
    if (!a.ws.length && !a.cep) continue;
    if (a.cep && !a.ws.length && a.cep.endsWith('000') && !a.city) { const near = at ? list.map((c) => [kmBetween(at, c), c]).filter((x) => x[0] < 45).sort((x, y) => x[0] - y[0]).slice(0, 7) : []; for (const [, c] of near) { if (c.split) continue; const L = await streetsOf(c, []); if (L.filter((x) => x[2].some((z) => z[1] === +a.cep)).length > 25) return [{ name: c.name, addr: 'CEP geral da cidade: digite também a rua e o número', city: c.name, lat: c.lat, lng: c.lng, phone: '', ic: '🏙️', sure: true, sc: 1 }]; } }
    let where = a.city ? [a.city] : at ? list.map((c) => [kmBetween(at, c), c]).filter((x) => x[0] < 45 && (!a.uf || x[1].uf === a.uf)).sort((x, y) => x[0] - y[0]).slice(0, 7).map((x) => x[1]) : [];
    if (!where.length) continue;
    const got = await Promise.allSettled(where.map((c) => streetsOf(c, a.ws).then((l) => [c, l]))), out = [];
    if (got.every((x) => x.status === 'rejected')) throw new Error('enderecos');
    const strong = a.ws.filter((w) => !TITLE.test(w)), need = strong.length ? strong : a.ws;
    for (const g of got) if (g.status === 'fulfilled') { const [c, L] = g.value; for (const [ty, nm, groups] of L) {
      const nw = words(nm); let score = 0, used = 0, miss = [];
      if (a.ws.length) {
        for (const w of need) { let b = 0; for (const v of nw) { const z = near1(w, v); if (z > b) b = z; } if (b) { score += b; used++; } else miss.push(w); }
        if (!used) continue;
      }
      for (const [loc, cep, pts] of groups) {
        if (a.cep && cep !== +a.cep && !(a.cep.endsWith('000') && a.ws.length)) continue;
        let sc = score, ok = true;
        if (miss.length) { const lw = words(loc); for (const w of miss) { let b = 0; for (const v of lw) b = Math.max(b, near1(w, v)); if (b < 0.8) { ok = false; break; } sc += b * 0.9; } }
        if (!ok) continue;
        const total = need.length || 1; sc = a.ws.length ? sc / total : 1;
        if (sc < 0.72) continue;
        const extra = nw.filter((v) => !GLUE.test(v) && !TITLE.test(v)).length - used; sc -= Math.max(0, extra) * 0.07;
        if (a.type) sc += flat(ty) === a.type ? 0.06 : -0.08;
        const p = pointAt(pts, a.nr); if (a.nr) sc -= p.gap > 400 ? 0.14 : p.gap > 60 ? 0.06 : 0;
        if (need !== a.ws) for (const w of a.ws) if (TITLE.test(w) && !nw.includes(w)) sc -= /^(sao|santa|santo|dom|frei|padre)$/.test(w) ? 0.16 : 0.03;
        out.push({ sc, name: ty + ' ' + nm + (a.nr ? ', ' + a.nr : ''), loc, city: c.name, uf: c.uf, lat: p.la, lng: p.lo, gap: p.gap, n: p.n, key: ty + nm + c.id });
      }
    } }
    // nome de bairro: junta os endereços dele e aponta o meio
    if (!a.nr && !a.type && !a.cep && need.length && (!out.length || /^(jardim|vila|parque|conjunto|residencial|zona|nucleo|bairro|centro|loteamento)\b/.test(words(q).join(' ')))) {
      const area = new Map(), all = a.ws;
      for (const g of got) if (g.status === 'fulfilled') { const [c, L] = g.value; for (const x of L) for (const [loc, , pts] of x[2]) { const lw = words(loc); if (!lw.length || !all.every((w) => lw.some((v) => near1(w, v) >= 0.86)) || lw.length > all.length + 2) continue; const k = loc + c.id, o = area.get(k) || { loc, c, la: [], lo: [], ex: lw.length - all.length }; const m = pointAt(pts, 0); o.la.push(m.la); o.lo.push(m.lo); area.set(k, o); } }
      const mid = (l) => l.sort((x, y) => x - y)[l.length >> 1], B = [...area.values()].map((o) => ({ name: o.loc, addr: 'Bairro · ' + o.c.name, city: o.c.name, lat: mid(o.la), lng: mid(o.lo), phone: '', ic: '🏘️', sure: o.ex <= 0, sc: 1 - 0.05 * Math.max(0, o.ex), asked: !!a.city }));
      if (B.length) return B.sort((x, y) => y.sc - x.sc || (at ? kmBetween(at, x) - kmBetween(at, y) : 0)).slice(0, 8);
    }
    if (!out.length) continue;
    const top = Math.max(...out.map((x) => x.sc)), best = new Map();
    for (const x of out) { if (x.sc < top - 0.16) continue; const k = x.key + (a.nr && x.gap > 30 ? '' : x.loc), o = best.get(k); if (!o || (a.nr ? x.gap < o.gap || (x.gap === o.gap && x.sc > o.sc) : x.sc > o.sc)) best.set(k, x); }
    // o mesmo endereço em dois bairros vizinhos aparece uma vez; longe um do outro, aparecem os dois
    const pick = [...best.values()].sort((x, y) => x.gap - y.gap || y.sc - x.sc).filter((x, i, l) => !l.slice(0, i).some((y) => y.key === x.key && ((a.nr && y.gap <= 30 && x.gap > 30) || M([x.lat, x.lng], [y.lat, y.lng]) < (a.nr ? 250 : 900))));
    return pick.sort((x, y) => (Math.abs(y.sc - x.sc) > 0.05 ? y.sc - x.sc : at ? kmBetween(at, x) - kmBetween(at, y) : y.sc - x.sc)).slice(0, 12).map((x) => ({ name: x.name, addr: [flat(x.loc) === flat(x.city) ? '' : x.loc, x.city + (at && kmBetween(at, x) > REGION ? ', ' + x.uf : ''), a.nr && x.gap > 30 ? (x.n ? 'perto do nº ' + x.n : 'número não encontrado') : ''].filter(Boolean).join(' · '), city: x.city, lat: x.lat, lng: x.lng, phone: '', ic: '🏠', sure: x.sc > 0.9 && (!a.nr || x.gap <= 30), sc: x.sc, asked: !!a.city }));
  }
  return [];
}
const looksAddr = (q) => /^\s*(rua|r\.?|avenida|av\.?|aven|travessa|tv\.?|alameda|al\.|rodovia|rod\.?|estrada|estr\.?|praca|pca\.?|praça|viela|beco|largo|ladeira|quadra|servidao)\s/i.test(flat(q)) || /[a-z].*\d/.test(flat(q)) || /\b\d{5}-?\d{3}\b/.test(q);
"""+s[b:]
r("async function around25(at, km) {","async function around25(at, km, dir = '') {")
r("ks.map(tile)","ks.map((k) => tile(dir + k))")
# tipos que antes dependiam só do mapa aberto
for nome,l in (('Restaurante','r'),('Pizzaria','z'),('Padaria','d'),('Banco','k'),('Polícia','j'),('Shopping','w'),('Terminal','t')):
    i2=s.index("'"+nome+"', '"); j2=s.index("', '', [",i2); s=s[:j2]+"', 'x/"+l+"', ["+s[j2+len("', '', ["):]
r("if (c[3]) try { base = (await around25(at, 40)).filter((x) => x.k === c[3]); }","if (c[3]) try { const k = c[3].split('/').pop(); base = (await around25(at, k === c[3] ? 40 : 25, k === c[3] ? '' : 'x/')).filter((x) => x.k === k || (k === 'r' && x.k === 'z')); }")
# busca: endereço do IBGE primeiro
r("  let named = [], err = 0;","""  let named = [], err = 0, home = [];
  try { home = await ibge(q, at); } catch (e) { err++; }
  const isAddr = looksAddr(q);
  if (isAddr && home.length && home[0].sure) { const out = { list: home, far: [] }; cacheQ.set(key, out); return out; }
  if (!isAddr) home = home.filter((x) => { const have = flat(x.name + ' ' + x.addr).split(/[^a-z0-9]+/); return x.sc > 0.85 && words.every((y) => have.some((h) => near1(y, h) >= 0.8)); });""")
r("  // a pessoa escreveu o nome de outra cidade, ou nada","  if (home.length && isAddr) { const l = merge(home, geo.filter((g) => !g.road)); const out = { list: l, far: [] }; if (!err) cacheQ.set(key, out); return out; }\n  // a pessoa escreveu o nome de outra cidade, ou nada")
r("const list = asked.length ? asked : byKm(at, merge(named, geo)).sort(","const list = asked.length && !home.length ? asked : byKm(at, merge(named, geo, home.filter((x) => x.asked || kmBetween(at, x) < REGION))).sort(")
r("if (!at) { const l = await geocode(q); return { list: l, far: [] }; }","if (!at) { let l = []; try { l = await ibge(q, null); } catch (e) {} if (!l.length) l = await geocode(q); return { list: l, far: [] }; }")
r("dados do OpenStreetMap (Nominatim, Photon, FOSSGIS e Valhalla) e locais da","dados do OpenStreetMap (Nominatim, Photon, FOSSGIS e Valhalla), endereços do IBGE (CNEFE, Censo 2022) e locais da")
r("const c = CATS.find((x) => x[0].test(w)); if (c) c.w = w;","const c = looksAddr(q) ? null : CATS.find((x) => x[0].test(w)); if (c) c.w = w;")
r("if (at && REPAIR.test(w)) list =","if (at && !looksAddr(q) && REPAIR.test(w)) list =")
r("(c || REPAIR.test(w)) && cityIn(w)","(c || (REPAIR.test(w) && !looksAddr(q))) && cityIn(w)")
r("Digite um endereço ou lugar","Rua e número, CEP ou lugar")
r("Tente com a rua, o número e a cidade.</p>'","Confira a escrita ou tente com a cidade, por exemplo: Rua Tal, 120, Marialva.</p>'")

# ---- fones de ouvido ----
r("paintNav(); if (map) drawNav();\n","""paintNav(); if (map) drawNav();

// ===== Fones de ouvido (qualquer marca): microfone do fone e botão que chama a Charlote =====
let foneLive = false, foneTry = false, foneWait = false;
const foneMic = () => !!(NAT && NAT.foneMic && NAT.foneMic());
async function foneOn() {
  if (!foneMic()) return false;
  if (foneLive) return true;
  foneTry = true; const p = natOnce('foneOk', 3200); NAT.foneOpen(); foneLive = !!(await p); return foneLive;
}
async function foneOff() {
  if (!NAT || !NAT.foneClose || !(foneLive || foneTry)) return;
  foneLive = foneTry = false; NAT.foneClose();
  for (let i = 0; i < 16 && NAT.foneBusy(); i++) await nap(100); // o fone volta ao som normal antes de ela falar
}
{ const f = micReady; micReady = async () => { const y = await f(); if (y && foneMic()) await foneOn(); return y; }; }
{ const f = hear; hear = async (o, part) => { if (foneMic() && !foneLive) { await foneOn(); if (o !== LV && o !== R) return ''; } return f(o, part); }; }
{ const f = speakNow; speakNow = async (t) => { if (foneLive || foneTry) { hush(); const id = sayId; await foneOff(); if (id !== sayId) return; } return f(t); }; }
{ const f = phoneSpeak; phoneSpeak = async (t) => { if (foneLive || foneTry) { const id = sayId; await foneOff(); if (id !== sayId) return; } return f(t); }; }
{ const f = endTalk; endTalk = () => { f(); foneOff(); }; $('lv-end').onclick = () => endTalk(); }
{ const f = endRec; endRec = () => { const m = f(); setTimeout(() => { if (!R && !LV) foneOff(); }, 900); return m; }; }
// "Charlote..." também é ouvido pelo fone, menos com música tocando
{ const f = listen; let going = false; listen = () => { if (going) return; if (voice && !busy && !rec && !document.hidden && $('gate').hidden && !foneLive && foneMic() && !musicOn()) { going = true; foneOn().finally(() => { going = false; f(); }); } else f(); }; }
function foneCall() {
  if (NAT.takeCall) NAT.takeCall();
  if (!$('gate').hidden) { foneWait = true; return; }
  foneWait = false;
  if (LV) { if (LV.state === 'talk') hush(); else endTalk(); return; }
  if (R) { sendRec(); return; }
  const shut = !$('ai').open; if (dest.open) dest.close();
  if (shut) $('ai').showModal();
  quickTalk = { quick: true, shut }; $('ai-talk').onclick().finally(() => { quickTalk = null; });
}
if (NAT && NAT.fone) {
  natOn('call', foneCall); natOn('fone', () => { if (!foneMic()) foneLive = foneTry = false; else if (voice && !LV && !R && rec) rec.abort(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) foneLive = foneTry = false; });
  setInterval(() => { if (foneWait && $('gate').hidden) foneCall(); if (foneLive && !LV && !R && !busy && (musicOn() || !voice)) { if (rec) rec.abort(); foneOff(); } }, 1500);
  setTimeout(() => { if (NAT.takeCall()) foneCall(); }, 900);
  { const f = aiContext; aiContext = () => { const d = f(); d.fone_de_ouvido = NAT.fone() || 'nenhum ligado'; return d; }; }
}
function foneHelp(n) {
  if (!NAT || !NAT.fone || !/\\bfones?\\b/.test(n) || !/configur|funcion|respond|ouve|ouvir|escut|botao|como (eu )?(uso|usar|chamo)|ligad|conectad/.test(n)) return null;
  const f = NAT.fone(), set = /configur/.test(n); if (set) setTimeout(() => NAT.openVoice(), 7000);
  return (f ? 'O fone “' + f + '” está ligado' + (foneMic() || /fio/.test(f) ? ' e eu ouço por ele. ' : ', mas o Android não liberou o microfone dele. Confira se a opção de chamadas está ligada no Bluetooth. ') : 'Não achei fone ligado. Conecte o fone no Bluetooth do celular. ')
    + 'Com o app aberto, aperte o botão do fone uma vez para falar comigo. Se tiver música tocando, segure o botão.' + (set ? ' Vou abrir a tela do Android: em assistente digital, escolha Scooters List. Assim o botão me chama mesmo com o celular no bolso.' : ' Se segurar o botão e abrir outro assistente, me peça: configurar fone.');
}
""")
r("  { const s = shopAsk(","  { const h = foneHelp(flat(text)); if (h) return h; }\n  { const s = shopAsk(")
r("  if (cacheQ.has(key)) return cacheQ.get(key);\n  const w = flat(q)","  if (cacheQ.has(key)) return cacheQ.get(key);\n  const f = await findPlaces2(q, at, key); if (at) for (const x of [...f.list, ...f.far]) x.km = kmBetween(at, x);\n  return f;\n}\nasync function findPlaces2(q, at, key) {\n  const w = flat(q)")
r("if (tiles.size > 60)","if (tiles.size > 30)")
r("(tidy(b.name) === whole) - (tidy(a.name) === whole) || a.km - b.km)","(a.km - (tidy(a.name) === whole ? 8 : 0)) - (b.km - (tidy(b.name) === whole ? 8 : 0)))")
# botão da rota sempre visível no mapa aberto
r("eyes = [hasLine() ?","eyes = [true ?")
r("  const pts = N && N.r ? N.r.shape.slice(N.on ? N.seg : 0) : T.pts.map((p) => [p[0], p[1]]); if (pts.length < 2 || !map) return;","  const pts = N && N.r ? N.r.shape.slice(N.on ? N.seg : 0) : T.pts.map((p) => [p[0], p[1]]); if (!map) return;\n  if (pts.length < 2) { bubbleSay(N ? 'Ainda estou traçando a rota.' : 'Escolha um destino, que eu mostro a rota inteira aqui.', 6000); paintNav(); return; }")

# ---- contramão, limite de velocidade, lombada e linha de trem ----
r("  perigo: ['#ca8a04', WARN, 'Outro perigo', 'Perigo na pista à frente. Reduza', 350]\n","""  perigo: ['#ca8a04', WARN, 'Outro perigo', 'Perigo na pista à frente. Reduza', 350],
  lom: ['#a16207', '<svg viewBox="0 0 24 24"><path d="M1.5 18h4q1.500 0 2.500-2 1.500-5 4-5t4 5q1 2 2.500 2h4" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M9.500 15l1.500-3M12.500 15.500l1.500-3" stroke="#a16207" stroke-width="1.600" stroke-linecap="round"/></svg>', 'Lombada', 'Lombada à frente. Reduza', 110],
  trem: ['#b91c1c', '<svg viewBox="0 0 24 24"><path d="M4 4l16 13M20 4L4 17" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><path d="M8 21h8" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></svg>', 'Linha de trem', 'Linha de trem à frente. Pare, olhe e escute', 220]
""")
r("const k = (e.tags || {}).highway === 'speed_camera' ? 'rad' : 'sem', la = e.lat","const g = e.tags || {}, k = g.highway === 'speed_camera' ? 'rad' : g.railway ? 'trem' : g.traffic_calming ? 'lom' : 'sem', la = e.lat")
r("""node(around:22,' + line + ')["highway"~"^(traffic_signals|speed_camera)$"];out 200;'""","""(node(around:22,' + line + ')["highway"~"^(traffic_signals|speed_camera)$"];node(around:9,' + line + ')["traffic_calming"~"^(bump|hump|table|yes)$"];node(around:9,' + line + ')["railway"="level_crossing"];);out 300;'""")
r("    if (a.k === 'sem' && (Date.now() - lastSaid < 7000","    if (wrong) break; // contramão vem antes de tudo\n    if ((a.k === 'sem' || a.k === 'lom') && (Date.now() - lastSaid < 7000")
r("Date.now() - (N.lastSem || 0) < 45000)) continue;","Date.now() - ((a.k === 'lom' ? N.lastLom : N.lastSem) || 0) < (a.k === 'lom' ? 25000 : 45000))) continue;")
r("if (a.k === 'sem') N.lastSem = Date.now();","if (a.k === 'sem') N.lastSem = Date.now(); else if (a.k === 'lom') N.lastLom = Date.now();")
r("return a.k === 'sem' ? K[3] + '.'","return a.k === 'sem' || a.k === 'lom' || a.k === 'trem' ? K[3] + '.'")
r("al && al.k !== 'sem' && (!m","al && al.k !== 'sem' && al.k !== 'lom' && (!m")
r(": al && al.k === 'sem' ? '<span>' + KINDS.sem[1] + ' Semáforo em '",": al && (al.k === 'sem' || al.k === 'lom') ? '<span>' + KINDS[al.k][1] + ' ' + KINDS[al.k][2] + ' em '")
r("function navStep(ms) {\n","""// ---- ruas à volta: mão e limite de velocidade. Na dúvida, não avisa ----
const ROADS = new Map(), ROADQ = '["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$"]';
let covers = [], roadHit = 0, roadBusy = false, wrong = null, wrongN = 0, wrongM = 0, rightN = 0, wrongSaid = 0, limit = 0, limitN = 0, overN = 0, overSaid = 0, trail = [], acc2 = 99;
function addRoads(els) {
  for (const e of els) {
    if (!e.geometry || e.geometry.length < 2) continue;
    const t = e.tags || {}, o = String(t.oneway || ''), pts = e.geometry.map((g) => [g.lat, g.lon]);
    // mão reversível ou que muda por horário não conta como mão única
    const ow = /revers|altern/.test(o) || t['oneway:conditional'] ? 0 : o === '-1' || o === 'reverse' ? -1 : /^(yes|true|1)$/.test(o) || (/roundabout|circular/.test(t.junction || '') && o !== 'no') || (/^motorway/.test(t.highway) && o !== 'no') ? 1 : 0;
    const mx = /^\\d+$/.test(t.maxspeed || '') ? +t.maxspeed : 0, la = pts.map((q) => q[0]), lo = pts.map((q) => q[1]);
    ROADS.set(e.id, { id: e.id, pts, ow, max: mx >= 10 && mx <= 120 ? mx : 0, name: t.name || '', box: [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)] });
  }
}
const covered = (p) => covers.some((c) => Math.hypot((p.lat - c.lat) * 111195, (p.lng - c.lng) * 111195 * Math.cos(p.lat * Math.PI / 180)) < c.r - 90);
async function loadRoads(p) {
  if (roadBusy || covered(p) || Date.now() - roadHit < 12000 || !navigator.onLine) return;
  roadBusy = true; roadHit = Date.now();
  try {
    const at = { lat: p.lat, lng: p.lng }, els = await overpass('[out:json][timeout:15];way(around:850,' + at.lat.toFixed(5) + ',' + at.lng.toFixed(5) + ')' + ROADQ + ';out tags geom;');
    if (ROADS.size > 5000) { ROADS.clear(); covers = []; }
    addRoads(els); covers.push({ ...at, r: 850 }); covers = covers.slice(-12);
  } catch (e) { roadHit = Date.now() + 15000; }
  roadBusy = false;
}
// ruas perto do ponto, com distância, rumo e sentido em relação a quem anda no rumo "head" (graus)
function roadsAt(p, head) {
  const kx = 111195 * Math.cos(p.lat * Math.PI / 180), ky = 111195, out = [];
  for (const w of ROADS.values()) {
    if (p.lat < w.box[0] - 0.0004 || p.lat > w.box[1] + 0.0004 || p.lng < w.box[2] - 0.00045 || p.lng > w.box[3] + 0.00045) continue;
    let b = null;
    for (let i = 0; i < w.pts.length - 1; i++) {
      const ax = (w.pts[i][1] - p.lng) * kx, ay = (w.pts[i][0] - p.lat) * ky, dx = (w.pts[i + 1][1] - w.pts[i][1]) * kx, dy = (w.pts[i + 1][0] - w.pts[i][0]) * ky, l = dx * dx + dy * dy; if (!l) continue;
      const t = Math.min(1, Math.max(0, -(ax * dx + ay * dy) / l)), d = Math.hypot(ax + t * dx, ay + t * dy); if (d > 40) continue;
      const dir = Math.atan2(dx, dy) * 180 / Math.PI, f = Math.abs(((head - dir) % 360 + 540) % 360 - 180), axis = Math.min(f, 180 - f);
      if (!b || d + axis * 0.25 < b.d + b.axis * 0.25) b = { w, d, f, axis, end: Math.min(t, 1 - t) * Math.sqrt(l) };
    }
    if (b) out.push(b);
  }
  return out.sort((a, b) => a.d + a.axis * 0.25 - b.d - b.axis * 0.25);
}
function roadStep(ms, now = Date.now()) {
  const p = prev; if (!p) return;
  const last = trail.at(-1); if (last && now - last.t > 8000) trail = [];
  trail.push({ lat: p.lat, lng: p.lng, t: now }); if (trail.length > 40) trail.shift();
  loadRoads(p);
  const v = ms || 0, back = (m) => { for (let i = trail.length - 2; i >= 0; i--) if (M([trail[i].lat, trail[i].lng], [p.lat, p.lng]) >= m) return trail[i]; return null; };
  const dirOf = (a, b) => Math.atan2((b.lng - a.lng) * Math.cos(a.lat * Math.PI / 180), b.lat - a.lat) * 180 / Math.PI, turn = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  const near = back(14), far = back(34), calm = () => { wrongN = 0; wrongM = 0; if (wrong && ++rightN >= 3) { wrong = null; rightN = 0; } };
  if (v < 1.4 || !near) { if (v < 1.4 && wrong && now - wrong.t > 20000) wrong = null; overN = 0; return; }
  const head = dirOf(near, p), straight = !!far && turn(dirOf(far, near), head) < 22;
  if (!covered(p)) { calm(); limit = 0; return; }
  const L = roadsAt(p, head), best = L.find((x) => x.axis < 26 && x.d < 16) || null;
  // limite: só mostra depois de 3 leituras na mesma rua
  const lim = best && best.d < 12 ? best.w.max : 0; if (lim === limitN.v) limitN.n++; else limitN = { v: lim, n: 1 }; if (limitN.n >= 3) limit = lim;
  if (limit && v * 3.6 > limit * 1.08 + 3 && acc2 <= 20) overN++; else overN = 0;
  if (overN >= 5 && now - overSaid > 60000 && now - lastSaid > 5000 && !wrong) { overSaid = now; navSay('O limite aqui é ' + limit + ' por hora. Reduza um pouco.'); }
  // contramão: precisa de GPS bom, reta, rua de mão única clara e nenhuma pista ao lado que explique
  const bad = v > 2 && acc2 <= 14 && straight && best && best.w.ow && best.axis < 20 && best.d < 9 && (best.w.ow > 0 ? best.f > 158 : best.f < 22) && best.end > 4
    && !L.some((x) => x.w !== best.w && x.axis < 35 && x.d < best.d + 16 && (!x.w.ow || (x.w.ow > 0 ? x.f < 90 : x.f > 90)));
  if (!bad) { calm(); return; }
  rightN = 0; wrongN++; wrongM += v * (last ? Math.min(3, (now - last.t) / 1000) : 1);
  if (wrong) wrong.t = now; else if (wrongN >= 4 && wrongM >= 24) wrong = { t: now, name: best.w.name };
  if (wrong && now - wrongSaid > 18000) {
    wrongSaid = now; const t = 'Atenção! Parece contramão. Confira a placa e pare em um lugar seguro.';
    try { navigator.vibrate([400, 150, 400, 150, 400]); } catch (e) {}
    const mute = navMute; navMute = false; navSay(t); navMute = mute; // aviso de segurança sai mesmo com a voz da rota desligada
  }
}
const watchRoads = () => !!prev && (isFull() || (N && N.on && !N.done));
function navStep(ms) {
  if (watchRoads()) roadStep(ms); else if (wrong || limit) { wrong = null; limit = 0; trail = []; }
""".replace("\\\\\\\\","\\\\"))
r("{ const f = onPos; onPos = (p) => { const was = prev; f(p);","{ const f = onPos; onPos = (p) => { const was = prev; acc2 = p.coords.accuracy; f(p);")
# tela
r("speedo = '<div class=\"sp\"><b>'","speedo = '<div class=\"sp' + (limit && speedNow * 3.6 > limit * 1.08 + 3 ? ' ov' : '') + '\">' + (limit ? '<em aria-label=\"Limite de ' + limit + ' quilômetros por hora\">' + limit + '</em>' : '') + '<b>'")
r("  if (h !== nvHtml) { nvHtml = h; nv.innerHTML = h; }","""  if (wrong && !sheet) h = '<div class="top cm" role="alert"><div class="ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500" fill="#fff"/><circle cx="12" cy="12" r="9.200" fill="#dc2626"/><rect x="5.500" y="10" width="13" height="4" rx=".8" fill="#fff"/></svg></div><div><b>Parece contramão</b><span>Confira a placa e pare em lugar seguro</span></div></div>' + h.replace(/<div class="top[\\\\s\\\\S]*?(?=<div class="nx">|<div class="low">|<div class="chips">)/, '');
  if (h !== nvHtml) { nvHtml = h; nv.innerHTML = h; }""".replace("\\\\\\\\","\\\\"))

# confere os caminhos "de bicicleta" rua por rua: a scooter não pode ser mandada na contramão nem por ciclovia
r("async function loadRoads(p) {",r"""const roadsOn = (p, head, x) => { const L = roadsAt(p, head), b = L.find((y) => y.axis < 30 && y.d < 11); return b && b.w.ow && (b.w.ow > 0 ? b.f > 150 : b.f < 30) && !L.some((y) => y.w !== b.w && y.axis < 35 && y.d < 11 && (!y.w.ow || (y.w.ow > 0 ? y.f < 90 : y.f > 90))) ? 'contra' : b ? 'rua' : 'fora'; };
async function auditRoutes(list) {
  const line = (r) => { const st = Math.max(1, Math.ceil(r.shape.length / 130)); return r.shape.filter((_, i) => i % st === 0 || i === r.shape.length - 1).map((p) => p[0].toFixed(5) + ',' + p[1].toFixed(5)).join(','); };
  let els; try { els = await Promise.race([overpass('[out:json][timeout:20];(' + list.map((r) => 'way(around:16,' + line(r) + ')' + ROADQ + ';').join('') + ');out tags geom;'), nap(11000).then(() => null)]); } catch (e) { els = null; }
  if (!els) { for (const r of list) r.unsure = true; return list; }
  addRoads(els);
  for (const r of list) {
    let contra = 0, off = 0; const step = 15;
    for (let d = step, i = 0; d < r.m; d += step) {
      while (i < r.cum.length - 2 && r.cum[i + 1] < d) i++;
      const a = r.shape[i], b = r.shape[i + 1], f = (d - r.cum[i]) / ((r.cum[i + 1] - r.cum[i]) || 1), head = Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI;
      const k = roadsOn({ lat: a[0] + (b[0] - a[0]) * f, lng: a[1] + (b[1] - a[1]) * f }, head); if (k === 'contra') contra += step; else if (k === 'fora') off += step;
    }
    r.contra = contra; r.off = off;
  }
  const good = list.filter((r) => r.contra < 45 && r.off < Math.max(250, r.m * 0.04)); return good.length ? good : list.filter((r) => r.contra < 45);
}
async function loadRoads(p) {""")
r("all = [...await attempt('bicycle'), ...all];","{ const calm = await attempt('bicycle'); all = [...(calm.length ? await auditRoutes(calm) : []), ...all]; }")
r("Pode ter trecho de estrada antiga: confira o piso.","' + (r.unsure ? 'Não consegui conferir o sentido de todas as ruas: siga as placas.' : r.off > 250 ? 'Tem trecho de ciclovia ou estrada de terra: confira se dá para passar.' : 'Pode ter trecho de estrada antiga: confira o piso.') + '")
r("  if (!bad) { calm(); return; }","  // leitura duvidosa (rumo tremendo) não apaga o que já foi confirmado; leitura que combina com a mão certa apaga\n  if (!bad) { if (best && straight && best.axis < 20 && best.d < 9 && acc2 <= 14 || !wrongN || now - wrongT > 6000) calm(); return; }\n  wrongT = now;")
r("wrong = null, wrongN = 0,","wrong = null, wrongT = 0, wrongN = 0,")
r("x.d < best.d + 16 &&","x.d < best.d + Math.max(15, 6 + acc2 * 1.6) &&")
r("const near = back(14), far = back(34),","const near = back(12), far = back(27),")
r("  if (!els) { for (const r of list) r.unsure","  if (!els || !els.length) { for (const r of list) r.unsure")
r("{ const calm = await attempt('bicycle'); all = [...(calm.length ? await auditRoutes(calm) : []), ...all]; }","all = [...await attempt('bicycle'), ...all];")
r("nap(11000).then(() => null)","nap(22000).then(() => null)")
r("  const good = list.filter((r) => r.contra < 45 && r.off < Math.max(250, r.m * 0.04)); return good.length ? good : list.filter((r) => r.contra < 45);\n}","""  return list;
}
// mostra o caminho na hora e confere em seguida; se uma rua parecer contramão, troca antes de sair
async function auditNow(me) {
  for (let i = 0; i < 3 && N === me && me.r && me.r.cost === 'bicycle' && me.r.contra === undefined; i++) {
    const r = me.r; await auditRoutes([r]); if (N !== me) return;
    if (!(r.contra >= 45)) { paintNav(); return; }
    me.list = me.list.filter((x) => x !== r); if (me.ida) return;
    if (!me.on && me.list.length) { me.k = 0; me.r = me.list[0]; putAlerts(me.r); bubbleSay('Troquei o caminho: uma rua parecia ser contramão.'); paintNav(); drawNav(true); }
    else { me.list = [r, ...me.list]; navSay('Atenção às placas: uma rua deste caminho pode ser contramão.'); return; }
  }
}""")
r("    putAlerts(me.r);\n  } catch (e) { if (N !== me) return; me.state = 'erro';","    putAlerts(me.r).then(() => auditNow(me));\n  } catch (e) { if (N !== me) return; me.state = 'erro';")
r("r.unsure ? 'Não consegui conferir o sentido de todas as ruas: siga as placas.' : r.off","r.contra === undefined ? 'Siga sempre as placas e confira o piso.' : r.off")
r("else if (a === 'outra') { N.k = (N.k + 1) % N.list.length; N.r = N.list[N.k]; if (!N.r.pts) putAlerts(N.r); drawNav(true); }","else if (a === 'outra') { const me = N; N.k = (N.k + 1) % N.list.length; N.r = N.list[N.k]; if (!N.r.pts) putAlerts(N.r).then(() => auditNow(me)); drawNav(true); }")
r("const ROADS = new Map(), ROADQ","const ROADS = new Map(), OTHER = new Map(), DRIVE = /^(motorway|trunk|primary|secondary|tertiary)(_link)?$|^(unclassified|residential|living_street)$/, DIRT = /unpaved|dirt|ground|earth|gravel|sand|mud|grass|compacted|pebble/, ROADQ")
r("    ROADS.set(e.id, { id: e.id,","    if (OTHER.size > 3000) OTHER.clear();\n    (DRIVE.test(t.highway) ? ROADS : OTHER).set(e.id, { id: e.id, hw: t.highway, dirt: DIRT.test(t.surface || '') || (t.highway === 'track' && !/asph|paved|concr/.test(t.surface || '')), shut: /private|no/.test(t.access || ''),")
r("function roadsAt(p, head) {","function roadsAt(p, head, set = ROADS) {")
r("for (const w of ROADS.values()) {\n    if (p.lat","for (const w of set.values()) {\n    if (p.lat")
a=s.index("const roadsOn = (p, head, x) =>"); b=s.index("async function auditRoutes(list) {")
s=s[:a]+"""// em que tipo de via está um ponto do caminho: contramão, rua (de terra ou não) ou fora de rua (trilha, ciclovia)
function roadsOn(p, head) {
  const L = roadsAt(p, head).filter((y) => y.axis < 30 && y.d < 10), b = L[0];
  if (b) return b.w.ow && (b.w.ow > 0 ? b.f > 150 : b.f < 30) && !L.some((y) => y.w !== b.w && (!y.w.ow || (y.w.ow > 0 ? y.f < 90 : y.f > 90))) ? 'contra' : b.w.dirt ? 'terra' : 'rua';
  const o = roadsAt(p, head, OTHER).find((y) => y.d < 10); return o && o.w.hw === 'service' && !o.w.shut && !o.w.dirt ? 'rua' : 'fora';
}
"""+s[b:]
r("'way(around:16,' + line(r) + ')' + ROADQ + ';'","'way(around:14,' + line(r) + ')[\"highway\"];'")
r("r.shape.length / 130","r.shape.length / 160")
r("let contra = 0, off = 0; const step = 15;","let contra = 0, off = 0, dirt = 0; const step = 15;")
r("else if (k === 'fora') off += step;","else if (k === 'fora') off += step; else if (k === 'terra') dirt += step;")
r("    r.contra = contra; r.off = off;","    r.contra = contra; r.off = off; r.dirt = dirt;")
r("nap(22000).then(() => null)","nap(14000).then(() => null)")
a=s.index("// mostra o caminho na hora e confere em seguida"); b=s.index("async function loadRoads(p) {")
s=s[:a]+"""// confere rua por rua antes de liberar o "Iniciar": sem contramão e sem trilha. Troca de caminho se precisar
const poor = (r) => (r.contra >= 45 ? 100000 : 0) + (r.off >= 120 ? r.off * 3 : 0) + (r.dirt || 0) * 0.5;
async function auditNow(me) {
  if (!me.r || me.r.cost !== 'bicycle' || me.r.contra !== undefined || me.r.unsure || me.check) return;
  me.check = true; paintNav();
  if (me.on) { await auditRoutes([me.r]); me.check = false; if (N === me && me.r.contra >= 45) navSay('Atenção às placas: uma rua deste caminho pode ser contramão.'); return; }
  const first = me.r, calm = me.list.filter((x) => x.cost === 'bicycle');
  for (const r of calm) { if (r.contra === undefined) await auditRoutes([r]); if (N !== me) return; if (r.contra !== undefined && !poor(r)) break; if (r.unsure) break; }
  me.check = false;
  const seen = calm.filter((r) => r.contra !== undefined), rest = calm.filter((r) => r.contra === undefined);
  seen.sort((a, b) => a.s + poor(a) - b.s - poor(b));
  const ok1 = seen.filter((r) => r.contra < 45), sorted = [...ok1, ...rest, ...me.list.filter((x) => x.cost !== 'bicycle')];
  if (!me.on && !me.rev && sorted.length) { me.list = sorted; if (me.r === first && sorted[0] !== first) { me.k = 0; me.r = sorted[0]; if (!me.r.pts) putAlerts(me.r); bubbleSay('Escolhi outro caminho, com ruas melhores para a scooter.'); drawNav(true); } else me.k = Math.max(0, sorted.indexOf(me.r)); }
  paintNav();
}
"""+s[b:]
r("r.off > 250 ? 'Tem trecho de ciclovia ou estrada de terra: confira se dá para passar.' : 'Pode ter trecho de estrada antiga: confira o piso.'","r.off >= 120 ? 'Atenção: ' + farT(r.off) + ' por trilha ou ciclovia. Veja se dá para passar.' : r.dirt >= 150 ? 'Tem ' + farT(r.dirt) + ' de estrada de terra.' : 'Só por ruas e estradas comuns. Siga as placas.'")
r("r.hw ? 'Ir pela rodovia' : '▶ Iniciar') + '</button>'","r.hw ? 'Ir pela rodovia' : N.check ? 'Conferindo as ruas…' : '▶ Iniciar') + '</button>'")
r("'<button type=\"button\" class=\"btn w\" data-a=\"iniciar\">'","'<button type=\"button\" class=\"btn w\" data-a=\"iniciar\"' + (N.check && !r.hw ? ' disabled' : '') + '>'")
r("    putAlerts(me.r).then(() => auditNow(me));","    putAlerts(me.r); auditNow(me);")
r("putAlerts(N.r).then(() => auditNow(me));","putAlerts(N.r); auditNow(me);")
r("putAlerts(me.r); const f = nextMan(0); if (f && f.at < 330) { me.said","putAlerts(me.r); auditNow(me); const f = nextMan(0); if (f && f.at < 330) { me.said")
r("r.off >= 120 ? 'Atenção: '","r.contra >= 45 ? 'Atenção: uma rua daqui pode ser contramão. Siga as placas.' : r.off >= 120 ? 'Atenção: '")
# sem caminho de scooter: tenta ruas comuns (moto sem rodovia) e só depois as estradinhas
r("  if (!ok(all).length) { try { all = [...await attempt('bicycle'), ...all]; }","  let bike = []; if (!ok(all).length && o.cost !== 'bicycle') { try { bike = await attempt('motorcycle'); } catch (e) { if (!all.length) bad = e; } all = [...bike, ...all]; }\n  if (!ok(all).length) { try { all = [...await attempt('bicycle'), ...all]; }")
r("  if (!all.length || (!o.one && !all.some((r) => r.cost === 'motor_scooter'))) try { all = [...all, ...await attempt('motorcycle')]; } catch (e) { if (!all.length) throw e; }\n","  if (!all.length) all = await attempt('motorcycle');\n")
r("o.one || cost === 'pedestrian' || cost === 'motorcycle' ? 0 : 2","o.one || cost === 'pedestrian' ? 0 : 2")
r("{ all = await attempt('motorcycle'); if (all.length) return all; }","{ all = await attempt('motorcycle'); if (o.hw ? all.length : ok(all).length) return o.hw ? all : ok(all); }")
r("cost: me.r.cost","cost: me.r.cost, hw: !!me.r.hw",3)
# ---- conferência pelo próprio serviço de rotas: tipo de cada rua, piso e se carro pode seguir no mesmo sentido ----
r("  return { shape, cum, m: total2,","  return { shape, enc: leg.shape, cum, m: total2,")
a=s.index("async function auditRoutes(list) {"); b=s.index("// confere rua por rua antes de liberar o")
s=s[:a]+"""const PLAIN = /^(road|ramp|turn_channel|living_street|service_road|alley|parking_aisle|drive_through|culdesac)$/;
const trace = (r, cost, attrs) => polite(SVC.rota.replace(/route$/, 'trace_attributes'), { method: 'POST', body: JSON.stringify({ encoded_polyline: r.enc, costing: cost, shape_match: 'edge_walk', filters: { attributes: attrs, action: 'include' } }) }, 9000);
let ovSlow = 0;
async function auditRoute(r) {
  let known = false, legal = null;
  try {
    const d = await trace(r, 'bicycle', ['edge.use', 'edge.surface', 'edge.unpaved', 'edge.length']); let off = 0, dirt = 0, sum = 0, gate = 0;
    for (const e of d.edges || []) { const m = e.length * 1000; sum += m; if (e.use === 'driveway') gate += m; else if (!PLAIN.test(e.use)) off += m; else if (e.unpaved || /gravel|dirt|compacted|impassable/.test(e.surface || '')) dirt += m; }
    if (sum > r.m * 0.9) { known = true; r.off = Math.round(off + (gate > 150 ? gate : 0)); r.dirt = Math.round(dirt); }
  } catch (e) {}
  // o mesmo trajeto feito por carro: se passa, nenhuma rua está na contramão
  if (known) try { await trace(r, 'auto', ['edge.length']); legal = true; } catch (e) { if (noWay(e)) legal = false; }
  if (legal) { r.contra = 0; return; }
  // carro não passa (contramão ou ciclovia) ou o serviço falhou: olha rua por rua no mapa
  const off = r.off, dirt = r.dirt; if (Date.now() - ovSlow > 120000) { await auditRoutes([r]); if (r.unsure) ovSlow = Date.now(); } else r.unsure = true;
  if (!known) return;
  r.off = off; r.dirt = dirt; if (r.contra === undefined) { r.contra = 0; r.doubt = true; } r.unsure = false;
}
"""+s[a:b]+s[b:]
r("nap(14000).then(() => null)","nap(9000).then(() => null)")
r("(r.dirt || 0) * 0.5;","(r.dirt || 0) * 0.5 + (r.doubt ? 300 : 0);")
a=s.index("  if (me.on) { await auditRoutes([me.r]);"); b=s.index("  const first = me.r, calm",a)
s=s[:a]+"""  const calmest = async (l) => { for (const r of l) { if (r.contra === undefined && !r.unsure) await auditRoute(r); if (N !== me) return; if (r.unsure || !poor(r)) break; } };
  if (me.on) {
    const r0 = me.r, l = me.list.filter((x) => x.cost === 'bicycle'); await calmest(l); me.check = false; if (N !== me || me.r !== r0) return;
    const best = l.filter((r) => r.contra !== undefined).sort((a, b) => a.s + poor(a) - b.s - poor(b))[0];
    if (best && best !== r0) { Object.assign(me, { r: best, k: me.list.indexOf(best), pos: 0, seg: 0, off: 0, said: new Set() }); putAlerts(best); drawNav(); }
    if (me.r.contra >= 45) navSay('Atenção às placas: uma rua deste caminho pode ser contramão.'); else if (me.r.off >= 120) navSay('Atenção: este caminho tem um trecho de trilha ou ciclovia. Veja se dá para passar.');
    return paintNav();
  }
"""+s[b:]
r("  for (const r of calm) { if (r.contra === undefined) await auditRoutes([r]); if (N !== me) return; if (r.contra !== undefined && !poor(r)) break; if (r.unsure) break; }\n","  await calmest(calm); if (N !== me) return;\n")
r("{ mode: me.mode, one: true, cost: me.r.cost","{ mode: me.mode, one: me.r.cost !== 'bicycle', cost: me.r.cost")
r("' por trilha ou ciclovia. Veja se dá para passar.'","' por trilha, ciclovia ou passagem particular. Veja se dá para passar.'")
r("r.dirt >= 150 ? 'Tem ' + farT(r.dirt) + ' de estrada de terra.' :","r.dirt >= 150 ? 'Tem ' + farT(r.dirt) + ' de estrada de terra.' + (r.doubt ? ' Siga sempre as placas.' : '') : r.doubt ? 'Siga as placas: não deu para confirmar a mão de todas as ruas.' :")
_a='[\\\\s\\\\S]*?(?=<div class="nx">'; assert s.count(_a)==1; s=s.replace(_a,'[\\s\\S]*?(?=<div class="nx">')
open('/tmp/navi.js','w').write(s)
c=open('/tmp/nav_242.css').read()+"""
#nv .rw+.wa{margin-top:10px}#nv .rw .alt b,#nv .rw .alt small{display:block}#nv .rw .alt{width:auto;min-height:44px;margin:0;padding:4px 10px;border-radius:14px;background:#ffffff14;border:1px solid #ffffff2e;color:inherit;text-align:right;box-shadow:none;font:inherit}
.ptabs{display:flex;gap:8px;overflow-x:auto;margin:2px -4px 12px;padding:2px 4px 6px;scrollbar-width:none}.ptabs::-webkit-scrollbar{display:none}#ai .ptabs button{flex:none;width:auto;min-height:44px!important;height:auto;margin:0;padding:0 14px;border-radius:22px;background:#ffffff14;border:1.5px solid #ffffff26;color:#fff;font-size:14px;font-weight:600;box-shadow:none;white-space:nowrap}#ai .ptabs button[aria-pressed=true]{background:#2563eb;border-color:#93c5fd}
"""
c+="""#nv .lt{display:grid;gap:10px;flex:none;justify-items:center}#nv .mid>span{flex:1}#nv .say{flex:0 1 auto;margin:0 auto}#nv .al{width:46px!important;min-height:46px!important;height:46px!important;border-width:2.5px}#nv .al svg{width:25px;height:25px}#nv .ey{width:54px;min-height:54px;height:54px;padding:0;margin:0;border-radius:50%;background:#0b1020f0;border:2px solid #60a5fa;display:grid;place-items:center;box-shadow:0 6px 16px #0007}#nv .ey svg{width:30px;height:30px}#nv .ey[aria-pressed=true]{background:#2563eb;border-color:#fff}
#dest .st.ln{display:flex;align-items:center;justify-content:space-between;gap:12px}#dest .st.ln button{width:auto;min-height:44px;margin:0;padding:0 16px;border-radius:22px;background:#ffffff14;border:1px solid #ffffff2e;box-shadow:none;color:#fff;font-size:14px;font-weight:600;letter-spacing:0;text-transform:none}#dest .q4{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:10px 0 6px}#dest .q4 button{margin:0;min-height:74px;border-radius:18px;background:#ffffff10;border:1px solid #ffffff17;box-shadow:none;padding:9px 2px;font-size:13px;font-weight:600;color:#fff}#dest .q4 em{display:block;font-style:normal;font-size:24px;margin-bottom:3px}#dest.res .q3,#dest.res .q4{display:none}
#nv .low{grid-template-columns:minmax(0,1fr)}#nv .mid>*{min-width:0}#nv .rt{flex:none}@media(max-height:700px){#nv .ey{width:48px;min-height:48px;height:48px}#nv .say div{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}}#nv .mid{align-items:flex-end}#nv .lt,#nv .rt{padding:0!important;border:0!important;background:none!important;box-shadow:none!important;margin-top:0!important;margin-bottom:0!important;margin-right:0!important;grid-template-columns:auto;gap:12px;align-content:end}#nv .mid .ey,#nv .mid .al,#nv .mid .sp{width:54px!important;height:54px!important;min-height:54px!important;box-sizing:border-box;border-width:2.5px}#nv .mid .sp{border-width:3px}#nv .mid .sp b{font-size:20px}#nv .mid .sp small{font-size:9.5px;margin-top:1px}#nv .mid .al svg{width:28px;height:28px;transform:translateY(-1.5px)}@media(max-height:700px){#nv .mid .ey,#nv .mid .al,#nv .mid .sp{width:50px!important;height:50px!important;min-height:50px!important}}@media(max-width:345px){#nv .say img{display:none}#nv .say{padding:8px 13px}#nv .sh{padding-left:10px;padding-right:10px}#nv .sh .rw{gap:7px}#nv .sh .rw>div b{font-size:18px}#nv .sh .rw>div small{font-size:11.5px}#nv .sh .btn.r{padding:0 11px;flex:none;width:auto}}
"""
open('/tmp/nav.css','w').write(c)
