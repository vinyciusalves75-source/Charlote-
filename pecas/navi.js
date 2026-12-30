// ===== Navegação guiada, avisos no mapa e locais =====
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SV = (d, c = '#fff', w = 6) => '<svg viewBox="0 0 64 64" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const RIGHT = '<path d="M18 56V34q0-10 10-10h22"/><path d="M39 12l12 12-12 12"/>', flip = (d) => '<g transform="matrix(-1 0 0 1 64 0)">' + d + '</g>';
const ARROWS = {
  right: RIGHT, left: flip(RIGHT), sright: '<path d="M24 56V38q0-6 5-11l15-15"/><path d="M28 11h17v17"/>', hright: '<path d="M16 56V22q0-8 8-8t8 8v14q0 6 6 8l10 4"/><path d="M40 57l10-8-6-12"/>',
  uturn: '<path d="M46 56V24q0-12-13-12T20 24v22"/><path d="M9 36l11 12 11-12"/>', go: '<path d="M32 56V12"/><path d="M18 25l14-14 14 14"/>', round: '<circle cx="32" cy="28" r="12"/><path d="M32 58V40M42 21l11-9M42 11h12v12"/>', ferry: '<path d="M10 40h44l-6 14H16zM20 40V24h24v16M32 24V10"/>'
};
ARROWS.sleft = flip(ARROWS.sright); ARROWS.hleft = flip(ARROWS.hright);
const arrow = (k, c, w) => SV(ARROWS[k] || ARROWS.go, c, w);
const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="#ff4d5e" stroke-width="2.2" aria-hidden="true"><path d="M12 21.5s7-6.3 7-12a7 7 0 10-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="9.5" r="1.6" fill="#ff4d5e"/></svg>';
const SWAP = '<svg viewBox="0 0 24 24" fill="none" stroke="#dbe4ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 15V4M4.5 7.5L8 4l3.5 3.5M16 9v11M12.5 16.5L16 20l3.5-3.5"/></svg>';
const DOTS = '<svg viewBox="0 0 24 24" fill="#dbe4ff" aria-hidden="true"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>';
const WARN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9.5 17h-19z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M12 9.5v5M12 17.5v.1" stroke="#ea580c" stroke-width="2.6" stroke-linecap="round"/></svg>';
const LUPA = '<svg viewBox="0 0 24 24" fill="none" stroke="#dbe4ff" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
// tipo: [cor, desenho, nome, frase, distância do aviso]
const KINDS = {
  sem: ['#111827', '<svg viewBox="0 0 24 24"><rect x="7" y="1.5" width="10" height="21" rx="4" fill="#0b0f1a" stroke="#cbd5e1" stroke-width="1.2"/><circle cx="12" cy="6.3" r="2.5" fill="#ef4444"/><circle cx="12" cy="12" r="2.5" fill="#facc15"/><circle cx="12" cy="17.7" r="2.5" fill="#22c55e"/></svg>', 'Semáforo', 'Semáforo à frente', 160],
  rad: ['#7c3aed', '<svg viewBox="0 0 24 24"><path d="M12 13v9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><rect x="3" y="3" width="18" height="11" rx="3" fill="#fff"/><circle cx="12" cy="8.5" r="3.6" fill="#7c3aed"/><circle cx="12" cy="8.5" r="1.5" fill="#fff"/></svg>', 'Radar', 'Radar à frente', 300],
  fechada: ['#dc2626', '<svg viewBox="0 0 24 24"><path d="M4 21V9M20 21V9" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><rect x="1.5" y="7" width="21" height="8" rx="1.5" fill="#fff"/><path d="M3 15l5-8h4l-5 8zM12 15l5-8h4l-5 8z" fill="#dc2626"/></svg>', 'Interditada', 'Pista interditada à frente', 600],
  acidente: ['#ea580c', WARN, 'Acidente', 'Acidente à frente. Reduza', 500],
  semdef: ['#b45309', '', 'Semáforo com defeito', 'Semáforo com defeito à frente. Reduza e olhe os dois lados', 350],
  buraco: ['#92400e', '<svg viewBox="0 0 24 24"><path d="M1.5 9h5l2 7h7l2-7h5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 6l3 4 3-4" fill="#fbbf24"/></svg>', 'Buraco', 'Buraco à frente. Reduza', 220],
  agua: ['#0284c7', '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M2 9q2.5-3 5 0t5 0 5 0 5 0M2 14.5q2.500-3 5 0t5 0 5 0 5 0M2 20q2.5-3 5 0t5 0 5 0 5 0"/></svg>', 'Alagamento', 'Alagamento à frente. Não passe pela água', 500],
  perigo: ['#ca8a04', WARN, 'Outro perigo', 'Perigo na pista à frente. Reduza', 350],
  lom: ['#a16207', '<svg viewBox="0 0 24 24"><path d="M1.5 18h4q1.500 0 2.500-2 1.500-5 4-5t4 5q1 2 2.500 2h4" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M9.500 15l1.500-3M12.500 15.500l1.500-3" stroke="#a16207" stroke-width="1.600" stroke-linecap="round"/></svg>', 'Lombada', 'Lombada à frente. Reduza', 110],
  trem: ['#b91c1c', '<svg viewBox="0 0 24 24"><path d="M4 4l16 13M20 4L4 17" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><path d="M8 21h8" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></svg>', 'Linha de trem', 'Linha de trem à frente. Pare, olhe e escute', 220]
};
KINDS.semdef[1] = KINDS.sem[1];
const REPORTS = ['fechada', 'acidente', 'semdef', 'buraco', 'agua', 'perigo'], ALIVE = { fechada: 12, acidente: 3, semdef: 12, buraco: 720, agua: 5, perigo: 3 }; // horas
const LAYER_OF = (k) => (k === 'sem' ? 'sem' : k === 'rad' ? 'rad' : 'avi');
let layers = { sem: true, rad: true, avi: true, ...(read('scooters-layers') || {}) };

// ---- serviços de mapa: 1 pedido por segundo e endereço que dá para trocar pelo site ----
let SVC = { lugar: 'https://nominatim.openstreetmap.org/search', rota: 'https://valhalla1.openstreetmap.de/route', pontos: 'https://overpass-api.de/api/interpreter', pontos2: 'https://overpass.private.coffee/api/interpreter', lugar2: 'https://photon.komoot.io/api/', locais: 'https://raw.githubusercontent.com/vinyciusalves75-source/Charlote-/locais/v1/', enderecos: 'https://raw.githubusercontent.com/vinyciusalves75-source/Charlote-/enderecos/v1/', ligado: true };
fetch(API + 'mapas.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && typeof d.ligado === 'boolean') SVC = { ...SVC, ...d }; }).catch(() => {});
const lastHit = {};
async function polite(url, opt, ms = 15000) {
  if (!SVC.ligado) throw new Error('desligado');
  const h = new URL(url).host, wait = Math.max(0, (lastHit[h] || 0) + 1100 - Date.now());
  lastHit[h] = Date.now() + wait;
  if (wait) await nap(wait);
  const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('mapa ' + r.status);
  return r.json();
}
const M = (a, b) => kmBetween({ lat: a[0], lng: a[1] }, { lat: b[0], lng: b[1] }) * 1000;
const farT = (m) => (m >= 950 ? num(m / 1000, 1) + ' km' : Math.max(10, Math.round(m / 10) * 10) + ' m');
const farS = (m) => (m >= 950 ? (Math.round(m / 100) / 10 === 1 ? '1 quilômetro' : num(m / 1000, m >= 9500 ? 0 : 1).replace(',0', '') + ' quilômetros') : Math.max(20, m > 150 ? Math.round(m / 50) * 50 : Math.round(m / 10) * 10) + ' metros');
async function hereNow() {
  if (prev && Date.now() - prev.t < 60000) return { lat: prev.lat, lng: prev.lng };
  const old = prev || lastFix, p = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { enableHighAccuracy: true, timeout: old ? 4000 : 12000, maximumAge: 60000 })).catch((e) => { if (old && Date.now() - old.t < 9e5) return { coords: { latitude: old.lat, longitude: old.lng } }; throw e; });
  const at = { lat: p.coords.latitude, lng: p.coords.longitude }; write('scooters-here', { lat: +at.lat.toFixed(4), lng: +at.lng.toFixed(4) });
  return at;
}
// para buscar, serve a última posição conhecida; para traçar rota, só a posição de agora
async function regionNow() { const f = prev || lastFix; if (f && Date.now() - f.t < 6e5) return { lat: f.lat, lng: f.lng }; try { return await hereNow(); } catch (e) { const o = prev || lastFix || read('scooters-here'); return o && typeof o.lat === 'number' ? { lat: o.lat, lng: o.lng, old: true } : null; } }
const REGION = 60; // km: a busca mostra só o que está na região do piloto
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
  if (tiles.size > 30) tiles.delete(tiles.keys().next().value);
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
async function around25(at, km, dir = '') {
  const dy = km / 111.2, dx = dy / Math.cos(at.lat * Math.PI / 180), ks = [];
  for (let a = Math.floor((at.lat - dy) * 4); a <= Math.floor((at.lat + dy) * 4); a++) for (let b = Math.floor((at.lng - dx) * 4); b <= Math.floor((at.lng + dx) * 4); b++) ks.push(a + '_' + b);
  const got = await Promise.allSettled(ks.map((k) => tile(dir + k))), ok = got.filter((x) => x.status === 'fulfilled');
  tileFail = got.length - ok.length; if (!ok.length) throw new Error('locais');
  return byKm(at, ok.flatMap((x) => x.value).map((x) => ({ k: x[0], name: x[1], lat: x[2], lng: x[3], street: x[4], city: x[5], phone: x[6] ? (x[6].startsWith('55') && x[6].length > 11 ? '+' : '') + x[6] : '', conf: x[7], approx: !!x[8], addr: [x[4], x[5] && !flat(x[4]).includes(flat(x[5])) ? x[5] : ''].filter(Boolean).join(' · ') }))).filter((x) => x.km <= km);
}
// o que a pessoa procura pelo tipo: [palavras, nome, desenho, letras da base, filtros do mapa]
const CATS = [
  [/pronto ?-?socorro|pronto ?-?atendimento|\bupas?\b|hospita(l|is)|emergencia( medica)?|posto de saude|\bubs\b|unidade de saude|santa casa/, 'Saúde', '🏥', 'h', ['["amenity"~"^(hospital|clinic)$"]']],
  [/farmacias?|drogarias?/, 'Farmácia', '💊', 'f', ['["amenity"="pharmacy"]']],
  [/postos? de (gasolina|combustivel)|postos?$/, 'Posto', '⛽', 'g', ['["amenity"="fuel"]']],
  [/super ?mercados?|mercados?|mercearias?/, 'Mercado', '🛒', 's', ['["shop"~"^(supermarket|convenience)$"]']],
  [/restaurantes?|lanchonetes?|almoc\w+|jantar|comida/, 'Restaurante', '🍽️', 'x/r', ['["amenity"~"^(restaurant|fast_food)$"]']],
  [/pizzarias?/, 'Pizzaria', '🍕', 'x/z', ['["cuisine"~"pizza"]', '["amenity"="restaurant"]["name"~"pizza",i]']],
  [/padarias?|panificadoras?/, 'Padaria', '🥖', 'x/d', ['["shop"="bakery"]']],
  [/caixas? eletronicos?|bancos?|loteric\w+/, 'Banco', '🏦', 'x/k', ['["amenity"~"^(bank|atm)$"]']],
  [/estacionamentos?/, 'Estacionamento', '🅿️', '', ['["amenity"="parking"]["access"!="private"]']],
  [/delegacias?|policia( militar| civil)?/, 'Polícia', '🚓', 'x/j', ['["amenity"="police"]']],
  [/escolas?|colegios?/, 'Escola', '🏫', '', ['["amenity"="school"]']],
  [/pracas?|parques?/, 'Praça ou parque', '🌳', '', ['["leisure"="park"]["name"]']],
  [/shoppings?( center)?/, 'Shopping', '🛍️', 'x/w', ['["shop"="mall"]']],
  [/academias?/, 'Academia', '🏋️', '', ['["leisure"="fitness_centre"]']],
  [/rodoviaria|terminal( urbano)?/, 'Terminal', '🚌', 'x/t', ['["amenity"="bus_station"]']],
  [/igrejas?/, 'Igreja', '⛪', '', ['["amenity"="place_of_worship"]["religion"="christian"]["name"]']]
];
const FILL = /\b(mais|perto|proxim[oa]s?|de mim|daqui|aqui|por|um|uma|uns|umas|algum|alguma|o|a|os|as|no|na|em|do|da|de|qual|onde|tem|ficam?|meu|minha|24 ?h(oras)?|abert[oa]s?|cidade|regiao|bairro)\b/g;
const LET = { h: '🏥', f: '💊', g: '⛽', s: '🛒', e: '⚡', m: '🔧', b: '🚲', a: '🔋', p: '🛞', c: '🔌' };
async function byKind(at, c, rest) {
  const words = rest.split(' ').filter((w) => w.length > 2), hit = (x) => { const t = flat(x.name + ' ' + (x.addr || '')); return words.every((w) => t.includes(w)); };
  let base = [], osm = [], bad = 0;
  if (c[3]) try { const k = c[3].split('/').pop(); base = (await around25(at, k === c[3] ? 40 : 25, k === c[3] ? '' : 'x/')).filter((x) => x.k === k || (k === 'r' && x.k === 'z')); } catch (e) { bad++; }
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
  const f = await findPlaces2(q, at, key); if (at) for (const x of [...f.list, ...f.far]) x.km = kmBetween(at, x);
  return f;
}
async function findPlaces2(q, at, key) {
  const w = flat(q), words = w.split(/[^a-z0-9]+/).filter((x) => x.length > 1 && !/^(de|da|do|dos|das|em|no|na)$/.test(x)), whole = tidy(q);
  if (!at) { let l = []; try { l = await ibge(q, null); } catch (e) {} if (!l.length) l = await geocode(q); return { list: l, far: [] }; }
  let named = [], err = 0, home = [];
  try { home = await ibge(q, at); } catch (e) { err++; }
  const isAddr = looksAddr(q);
  if (isAddr && home.length && home[0].sure) { const out = { list: home, far: [] }; cacheQ.set(key, out); return out; }
  if (!isAddr) home = home.filter((x) => { const have = flat(x.name + ' ' + x.addr).split(/[^a-z0-9]+/); return x.sc > 0.85 && words.every((y) => have.some((h) => near1(y, h) >= 0.8)); });
  if (whole.length > 2) try { named = (await around25(at, 40)).filter((x) => { const n = tidy(x.name), t = flat(x.name + ' ' + x.city); return n.includes(whole) || words.every((y) => t.includes(y)); }).slice(0, 15).map((x) => ({ ...x, ic: LET[x.k] })); } catch (e) {}
  let geo = [], far = [];
  try { geo = isAddr ? await geocode(q, at, 16) : []; if (!geo.length) geo = await geocode(q, at, REGION); } catch (e) { err++; }
  geo = byKm(at, geo).filter((x) => x.km <= REGION);
  if (!geo.length && !named.length) try { geo = byKm(at, await photon(q, at)).filter((x) => x.km <= REGION); } catch (e) { err++; }
  if (home.length && isAddr) { const l = merge(home, geo.filter((g) => !g.road)); const out = { list: l, far: [] }; if (!err) cacheQ.set(key, out); return out; }
  // a pessoa escreveu o nome de outra cidade, ou nada existe por aqui: aí sim olha longe
  const cityHere = [...geo, ...named].some((x) => x.city && w.includes(flat(x.city)));
  if (!cityHere && (/,|\b(em|cidade)\b| - /.test(q) || (!geo.length && !named.length))) try { far = byKm(at, await geocode(q, at)).filter((x) => x.km > REGION); } catch (e) { err++; }
  const asked = far.filter((x) => x.city && new RegExp('\\b' + flat(x.city).replace(/[^a-z0-9 ]/g, '.') + '\\b').test(w));
  const list = asked.length && !home.length ? asked : byKm(at, merge(named, geo, home.filter((x) => x.asked || kmBetween(at, x) < REGION))).sort((a, b) => (a.km - (tidy(a.name) === whole ? 8 : 0)) - (b.km - (tidy(b.name) === whole ? 8 : 0)));
  if (!list.length && !far.length && err) throw new Error('busca');
  const out = { list, far: asked.length ? [] : far }; if (!err) cacheQ.set(key, out);
  return out;
}
// o servidor público às vezes está cheio: tenta outro e, por fim, o primeiro de novo
async function overpass(q) {
  let last;
  for (const u of [SVC.pontos, SVC.pontos2, SVC.pontos].filter(Boolean)) {
    try { return (await polite(u, { method: 'POST', body: new URLSearchParams({ data: q }) }, 16000)).elements || []; } catch (e) { last = e; if (!navigator.onLine) break; }
  }
  throw last;
}
async function nearby(at, filter, km = 15) {
  const els = await overpass('[out:json][timeout:15];(' + filter.map((f) => 'nwr' + f + '(around:' + km * 1000 + ',' + at.lat + ',' + at.lng + ');').join('') + ');out center 60;');
  return els.map((e) => { const c = e.center || e, t = e.tags || {}; return { t, name: t.name || t.operator || t.brand || '', addr: [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(', '), lat: c.lat, lng: c.lon, phone: t.phone || t['contact:phone'] || t['contact:mobile'] || '' }; })
    .filter((x) => typeof x.lat === 'number').map((x) => ({ ...x, km: kmBetween(at, x) })).sort((a, b) => a.km - b.km);
}

// ---- rota ----
function decode(s) {
  const out = []; let i = 0, la = 0, lo = 0;
  const next = () => { let r = 0, sh = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; };
  while (i < s.length) { la += next(); lo += next(); out.push([la / 1e6, lo / 1e6]); }
  return out;
}
const naRua = (s) => (/^(rua|avenida|av\.?|rodovia|praca|travessa|alameda|estrada|via|ponte|marginal|ladeira|passagem|quadra|servidao)\b/.test(flat(s)) ? 'na ' : /^(viaduto|largo|beco|contorno|anel|tunel|caminho|parque|corredor|acesso|elevado)\b/.test(flat(s)) ? 'no ' : 'em ') + s;
function moveOf(m) {
  const st = (m.begin_street_names || m.street_names || [])[0] || '', on = st ? ' ' + naRua(st) : '', onto = st ? ' onto ' + st : '';
  const P = (ic, pt, en) => ({ ic, pt, en, st });
  switch (m.type) {
    case 9: return P('sright', 'mantenha-se à direita' + on, 'bear right' + onto); case 10: return P('right', 'vire à direita' + on, 'turn right' + onto); case 11: return P('hright', 'faça uma curva fechada à direita' + on, 'make a sharp right' + onto);
    case 12: case 13: return P('uturn', 'faça o retorno' + on, 'make a U-turn' + onto); case 14: return P('hleft', 'faça uma curva fechada à esquerda' + on, 'make a sharp left' + onto); case 15: return P('left', 'vire à esquerda' + on, 'turn left' + onto); case 16: return P('sleft', 'mantenha-se à esquerda' + on, 'bear left' + onto);
    case 17: return P('go', 'siga em frente pela alça', 'take the ramp straight ahead'); case 18: case 20: return P('sright', 'pegue a saída à direita' + on, 'take the exit on the right' + onto); case 19: case 21: return P('sleft', 'pegue a saída à esquerda' + on, 'take the exit on the left' + onto);
    case 23: case 37: return P('sright', 'mantenha-se à direita' + on, 'keep right' + onto); case 24: case 38: return P('sleft', 'mantenha-se à esquerda' + on, 'keep left' + onto); case 25: return P('go', 'entre na via' + on, 'merge' + onto);
    case 26: { const n = m.roundabout_exit_count || 1; return P('round', 'na rotatória, pegue a ' + n + 'ª saída', 'at the roundabout, take exit ' + n); } case 28: return P('ferry', 'embarque na balsa', 'board the ferry');
    default: return null; // seguir em frente não precisa de aviso
  }
}
const topSpeed = () => { const v = routes.slice(-12).map((r) => (r.max || 0) * 3.6).filter((x) => x > 12).sort((a, b) => a - b); return v.length ? Math.round(Math.min(70, Math.max(25, v[v.length >> 1]))) : 45; };
// 1º caminho de scooter. Quando a única ligação entre as cidades é rodovia, ele não existe:
// aí o app busca um caminho por estradas sem rodovia e outro pela rodovia, e diz qual é qual
const COSTS = { motor_scooter: () => ({ top_speed: topSpeed(), use_primary: 0.25 }), bicycle: () => ({ bicycle_type: 'Hybrid', use_roads: 1, use_hills: 0.5, avoid_bad_surfaces: 0.8, cycling_speed: 25 }), motorcycle: () => ({ use_highways: 0, use_trails: 0, top_speed: Math.max(45, topSpeed()) }), pedestrian: null };
const noWay = (e) => /mapa 400/.test(e && e.message);
async function routeBy(cost, from, to, o) {
  const start = { lat: from.lat, lon: from.lng }, end = { lat: to.lat, lon: to.lng };
  if (o.heading !== undefined) Object.assign(start, { heading: Math.round(o.heading), heading_tolerance: 60 });
  const body = { locations: [start, end], costing: cost, units: 'kilometers', language: 'pt-BR', alternates: o.one || cost === 'pedestrian' ? 0 : 2 };
  if (COSTS[cost]) body.costing_options = { [cost]: COSTS[cost]() };
  if (o.avoid && o.avoid.length) body.exclude_locations = o.avoid.slice(0, 20).map((a) => ({ lat: a.la, lon: a.lo }));
  const d = await polite(SVC.rota + '?json=' + encodeURIComponent(JSON.stringify(body)), {}, 20000);
  return [d, ...(d.alternates || [])].filter((x) => x && x.trip && x.trip.legs).map((x) => plan(x.trip, cost));
}
async function getRoutes(from, to, o = {}) {
  if (o.mode === 'pedestrian') return routeBy('pedestrian', from, to, o);
  const attempt = async (cost) => { try { return await routeBy(cost, from, to, o); } catch (e) { if (!noWay(e)) throw e; bad = e; return []; } }, ok = (l) => l.filter((r) => !r.hw);
  let bad = null, all = [];
  // rodovia só entra se a pessoa escolheu esse caminho ou se não existe outro
  if (o.cost === 'motorcycle') { all = await attempt('motorcycle'); if (o.hw ? all.length : ok(all).length) return o.hw ? all : ok(all); }
  if (o.cost !== 'bicycle') all = await attempt('motor_scooter');
  let bike = []; if (!ok(all).length && o.cost !== 'bicycle') { try { bike = await attempt('motorcycle'); } catch (e) { if (!all.length) bad = e; } all = [...bike, ...all]; }
  if (!ok(all).length) { try { all = [...await attempt('bicycle'), ...all]; } catch (e) { if (!all.length) throw e; } if (!all.length && o.cost === 'bicycle') all = await attempt('motor_scooter'); }
  if (!all.length) all = await attempt('motorcycle');
  if (!all.length) throw bad || new Error('mapa 400');
  // sem rodovia primeiro; tira caminhos repetidos
  const good = ok(all).sort((x, y) => x.s - y.s), road = all.filter((r) => r.hw).sort((x, y) => x.hw - y.hw).slice(0, 1);
  return [...good.filter((r, i) => !good.slice(0, i).some((q) => Math.abs(q.m - r.m) < 40 && [0.3, 0.5, 0.7].every((f) => onRoute(q, ...r.shape[Math.floor((r.shape.length - 1) * f)]).d < 25))).slice(0, 3), ...road];
}
function plan(t, cost) {
  const foot = cost === 'pedestrian', top = topSpeed() / 3.6;
  const leg = t.legs[0], shape = decode(leg.shape), cum = [0];
  for (let i = 1; i < shape.length; i++) cum.push(cum[i - 1] + M(shape[i - 1], shape[i]));
  const total2 = cum.at(-1), man = [], legs = [];
  let eq = 0;
  let secs = 0, roadM = 0;
  for (const m of leg.maneuvers) {
    const len = cum[m.end_shape_index] - cum[m.begin_shape_index];
    // o tempo do servidor é de bicicleta ou de moto: refaz com a velocidade da scooter
    if (cost === 'bicycle') m.time = Math.max(m.time / 3, len / (top * (len > 900 ? 0.85 : 0.62))); else if (cost === 'motorcycle') m.time = Math.max(m.time, len / (top * 0.95));
    secs += m.time;
    if (m.highway || ((m.street_names || []).length && m.street_names.every((x) => /^(rodovia\b|br-?\s?\d|[a-z]{2}-\d{3})/i.test(x)) && cost !== 'bicycle' && len > 250)) roadM += len;
    const v = m.time > 0 ? Math.min(20, len / m.time) : 6;
    eq += len * (22 + 0.42 * v * v) / 45; legs.push({ a: cum[m.begin_shape_index], b: cum[m.end_shape_index], s: m.time, e: len * (22 + 0.42 * v * v) / 45 });
    const w = moveOf(m); if (w) man.push({ at: cum[m.begin_shape_index], ...w });
  }
  const last = leg.maneuvers.at(-1);
  return { shape, enc: leg.shape, cum, m: total2, s: cost === 'bicycle' || cost === 'motorcycle' ? secs : t.summary.time, cost, hw: roadM > 250 ? roadM : 0, eq, legs, man, foot, side: last.type === 5 ? 'direita' : last.type === 6 ? 'esquerda' : '', alerts: [] };
}
const left2 = (r, pos, k) => r.legs.reduce((a, l) => a + (pos <= l.a ? l[k] : pos >= l.b ? 0 : l[k] * (l.b - pos) / (l.b - l.a || 1)), 0);
// ponto da rota mais perto de uma posição
function onRoute(r, la, lo, from = 0) {
  const kx = 111195 * Math.cos(la * Math.PI / 180), ky = 111195; let best = { d: 1e9, at: 0, i: 0 };
  for (let i = Math.max(0, from); i < r.shape.length - 1; i++) {
    const ax = (r.shape[i][1] - lo) * kx, ay = (r.shape[i][0] - la) * ky, bx = (r.shape[i + 1][1] - lo) * kx, by = (r.shape[i + 1][0] - la) * ky;
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / l)) : 0, d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best.d - 0.01) best = { d, at: r.cum[i] + t * (r.cum[i + 1] - r.cum[i]), i, p: [r.shape[i][0] + t * (r.shape[i + 1][0] - r.shape[i][0]), r.shape[i][1] + t * (r.shape[i + 1][1] - r.shape[i][1])] };
  }
  return best;
}
// ---- estado ----
let N = null, navLines = null, marks = null, freeTo = 0, note2 = '', noteT = null, sheet = '', around = { at: null, pts: [] }, shared = null, nearS = new Set();
const batNow = () => { const c = charge(); return c.left === null ? null : c.left; };
const useOf = (eq, p) => { const u = usage(), k = eq / 1000; return p === null ? 100 - drain(100, k, u) : p - drain(p, k, u) + Math.max(0, k - reach(p, u)) * u.per; };
function bubbleSay(t, ms = 9000) { note2 = t; clearTimeout(noteT); noteT = setTimeout(() => { note2 = ''; paintNav(); }, ms); }
const warm = new Map();
{ const real = voiceOf; voiceOf = (t) => { const w = warm.get(t); if (w) { warm.delete(t); return w; } return real(t); }; window.preVoice = (t) => { t = clean(t); if (!fishOk || !wantsFish() || musicOn() || warm.has(t) || warm.size > 4) return; const p = real(t); p.catch(() => warm.delete(t)); warm.set(t, p); }; }
let navMute = !!read('scooters-navmute'), lastSaid = 0;
async function navSay(t) {
  bubbleSay(t); lastSaid = Date.now(); paintNav();
  if (navMute || LV) return;
  const held = !busy; if (held) { busy = true; if (rec) rec.abort(); }
  try { if (!navigator.onLine || musicOn()) { hush(); await phoneSpeak(clean(t)); } else await speak(t); } catch (e) {}
  if (held) { busy = false; listen(); }
}
const cap = (t) => t[0].toUpperCase() + t.slice(1);

// ---- escolher destino ----
const dest = document.createElement('dialog'); dest.id = 'dest'; dest.setAttribute('aria-label', 'Escolher destino'); document.body.append(dest);
let destFor = null;
const odCard = (to, o = {}) => '<div class="od"><span class="o"></span><span class="me">' + (o.rev ? esc(to) : 'Seu local') + '</span>' + (o.menu ? '<button type="button" data-a="menu" aria-label="Mais opções">' + DOTS + '</button>' : '<span></span>') + '<span class="dt"><u></u><u></u><u></u></span><hr><span></span>' + PIN.replace('<svg', '<svg style="width:24px;height:24px"')
  + (o.input ? '<input id="dest-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Rua e número, CEP ou lugar" aria-label="Destino">' : '<span class="to ' + (to ? '' : 'e') + '">' + (o.rev ? 'Seu local' : esc(to || 'Para onde vamos?')) + '</span>') + (o.swap ? '<button type="button" data-a="swap" aria-label="Inverter ida e volta">' + SWAP + '</button>' : o.input ? '<button type="button" data-a="find" aria-label="Buscar">' + LUPA + '</button>' : '<span></span>') + '</div>';
const saved = () => read('scooters-places') || {}, recents = () => read('scooters-recents') || [];
let results = [];
function rowsOf(list, ic) { results = list; return list.map((x, i) => '<button type="button" class="li" data-i="' + i + '"><em>' + (x.ic || ic) + '</em><span><b>' + esc(x.name) + '</b><small>' + esc(x.addr || '') + '</small></span><u>' + (x.km === undefined ? '' : num(x.km, 1) + ' km') + '</u></button>').join(''); }
const QUICK = [['🛒', 'Mercado', 'mercado'], ['💊', 'Farmácia', 'farmácia'], ['⛽', 'Posto', 'posto de gasolina'], ['🏥', 'Saúde', 'pronto socorro'], ['🍽️', 'Comida', 'restaurante'], ['🥖', 'Padaria', 'padaria'], ['🏦', 'Banco', 'banco'], ['🔧', 'Oficina', 'oficina']];
function openDest(q, forWhat) {
  dest.classList.remove('res');
  destFor = forWhat || null; const s = saved();
  dest.innerHTML = '<div class="in"><div class="hh"><h2>' + (destFor ? 'Onde fica ' + (destFor === 'casa' ? 'a sua casa?' : 'o seu trabalho?') : 'Para onde vamos?') + '</h2><button type="button" data-a="x" aria-label="Fechar">✕</button></div>' + odCard('', { input: true, menu: !destFor }) + '<button type="button" class="goo" data-a="find">Buscar no mapa</button>'
    + (destFor ? '' : '<div class="q3"><button type="button" data-a="casa"><em>🏠</em>Casa<small>' + (s.casa ? 'Salva' : 'Salvar') + '</small></button><button type="button" data-a="trabalho"><em>💼</em>Trabalho<small>' + (s.trabalho ? 'Salvo' : 'Salvar') + '</small></button><button type="button" data-a="carregar"><em>🔌</em>Carregar<small>Perto de mim</small></button></div><div class="q4">' + QUICK.map((x) => '<button type="button" data-q="' + x[2] + '"><em>' + x[0] + '</em>' + x[1] + '</button>').join('') + '</div>')
    + '<div id="dest-l" role="status"></div><p class="note">Busca e rotas com dados do OpenStreetMap (Nominatim, Photon, FOSSGIS e Valhalla), endereços do IBGE (CNEFE, Censo 2022) e locais da <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a>. O que você digita e a sua posição vão para esses serviços. <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">Corrigir o mapa</a></p></div>';
  const l = $('dest-l'), r = recents(), at = prev;
  if (!destFor && r.length) l.innerHTML = '<div class="st ln"><span>RECENTES</span><button type="button" data-a="limpa">🧹 Limpar</button></div>' + rowsOf(r.map((x) => ({ ...x, km: at ? kmBetween(at, x) : undefined })), '🕘');
  if (!dest.open) dest.showModal();
  if (q) { $('dest-q').value = q; return search(); }
  if (!r.length || destFor) $('dest-q').focus();
}
async function search() {
  const q = $('dest-q').value.trim(), l = $('dest-l');
  if (q.length < 2) { $('dest-q').focus(); return []; }
  $('dest-q').blur(); dest.classList.add('res'); l.innerHTML = '<p class="note">Procurando no mapa...</p>';
  const at = await regionNow(), w = flat(q), me = search.n = (search.n || 0) + 1;
  try {
    let list = [], far = [], tag = 'PERTO DE VOCÊ';
    const c = looksAddr(q) ? null : CATS.find((x) => x[0].test(w)); if (c) c.w = w; const rest = c ? w.replace(new RegExp(c[0].source, 'g'), ' ').replace(FILL, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() : '';
    const ct = (c || (REPAIR.test(w) && !looksAddr(q))) && cityIn(w), place = ct ? await cityAt(ct).catch(() => null) : null;
    if (place) { list = REPAIR.test(w) ? filterRepairs(await repairs(place), w).slice(0, 40) : (await byKind(place, c, '')).slice(0, 25); tag = 'EM ' + (place.name + (place.uf ? ' · ' + place.uf : '')).toUpperCase(); }
    else if (at && !looksAddr(q) && REPAIR.test(w)) list = filterRepairs(await repairs(at), w).slice(0, 40);
    else if (at && c) list = (await byKind(at, c, rest)).slice(0, 25);
    if (!list.length) { const f = await findPlaces(q, at); list = f.list; far = f.far; tag = 'RESULTADOS'; if (list.length && at && kmBetween(at, list[0]) > REGION) tag = 'EM OUTRA CIDADE'; }
    if (!dest.open || me !== search.n) return list;
    const km = (l) => l.map((x) => ({ ...x, km: at ? kmBetween(at, x) : undefined })), warnGps = !at ? '<p class="note">⚠️ Sem GPS não sei a sua cidade. Ligue o GPS para ver só o que está perto.</p>' : at.old ? '<p class="note">Usei a sua última posição conhecida.</p>' : '';
    l.innerHTML = warnGps + (list.length ? '<div class="st">' + tag + '</div>' + rowsOf(km(list).map((x) => (place && x.km > 80 ? { ...x, addr: x.addr + (x.phone ? ' · ' + x.phone : '') } : x)), '📍') : '<p class="note">Não achei “' + esc(q) + '” na sua região. Confira a escrita ou tente com a cidade, por exemplo: Rua Tal, 120, Marialva.</p>' + (far.length ? '<button type="button" class="goo" data-a="longe">Ver em outras cidades</button>' : ''));
    farList = km(far).slice(0, 8);
    return list;
  } catch (e) { if (dest.open && me === search.n) l.innerHTML = '<p class="note">' + (navigator.onLine ? 'A busca não respondeu agora. Tente de novo em instantes.' : 'Sem internet. Conecte para buscar o destino.') + '</p>'; return []; }
}
let farList = [], undoList = [];
function choose(x) {
  if (destFor) { write('scooters-places', { ...saved(), [destFor]: { name: destFor === 'casa' ? 'Casa' : 'Trabalho', addr: [x.name, x.addr].filter(Boolean).join(' · '), lat: x.lat, lng: x.lng } }); openDest(); return; }
  dest.close(); goPlace({ ...x, name: x.name || 'Destino', addr: x.addr || '', phone: x.phone || '' });
}
dest.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'dest-q') { e.preventDefault(); search(); } });
dest.onclick = async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.q) { $('dest-q').value = b.dataset.q; return search(); }
  if (b.dataset.i) return choose(results[+b.dataset.i]);
  const a = b.dataset.a, l = $('dest-l');
  if (a === 'x') { if (destFor) openDest(); else dest.close(); }
  else if (a === 'find') search();
  else if (a === 'limpa') { undoList = recents(); write('scooters-recents', []); results = []; l.innerHTML = '<div class="st ln"><span>LOCAIS APAGADOS</span><button type="button" data-a="desfaz">↩ Desfazer</button></div>'; }
  else if (a === 'desfaz') { write('scooters-recents', undoList); openDest(); }
  else if (a === 'longe') l.innerHTML = '<div class="st">EM OUTRAS CIDADES</div>' + rowsOf(farList, '📍');
  else if (a === 'casa' || a === 'trabalho') { const s = saved()[a]; if (s) choose(s); else openDest('', a); }
  else if (a === 'menu') { l.innerHTML = '<div class="st">OPÇÕES</div>' + [['m-casa', '🏠', 'Trocar endereço de casa'], ['m-trabalho', '💼', 'Trocar endereço do trabalho'], ['m-limpar', '🧹', 'Limpar recentes'], ['m-voz', navMute ? '🔇' : '🔊', navMute ? 'Ligar voz da rota' : 'Desligar voz da rota']].map((o) => '<button type="button" class="li" data-a="' + o[0] + '"><em>' + o[1] + '</em><span><b>' + o[2] + '</b></span></button>').join(''); }
  else if (a === 'm-casa' || a === 'm-trabalho') openDest('', a.slice(2));
  else if (a === 'm-limpar') { write('scooters-recents', []); openDest(); }
  else if (a === 'm-voz') { navMute = !navMute; write('scooters-navmute', navMute); openDest(); }
  else if (a === 'carregar') charging();
};
async function charging() {
  if (!dest.open) openDest();
  dest.classList.add('res'); const l = $('dest-l'); l.innerHTML = '<p class="note">Procurando pontos de recarga...</p>';
  try {
    const at = await regionNow(); if (!at) throw new Error('GPS');
    const [o1, b1] = await Promise.allSettled([nearby(at, ['["amenity"="charging_station"]'], 30), around25(at, 30).then((l) => l.filter((x) => x.k === 'c'))]);
    if (o1.status === 'rejected' && b1.status === 'rejected') throw o1.reason;
    const list = byKm(at, merge(o1.value || [], b1.value || [])).slice(0, 15).map((x) => ({ ...x, name: x.name || 'Ponto de recarga', addr: x.addr || 'Confira se a tomada serve na sua scooter' }));
    l.innerHTML = list.length ? '<div class="st">PONTOS DE RECARGA</div>' + rowsOf(list, '🔌') + '<p class="note">A maioria é para carros. Confirme a tomada antes de ir.</p>' : '<p class="note">Não achei pontos cadastrados em 30 km. Muita scooter carrega em tomada comum: peça em um comércio de confiança.</p>';
  } catch (e) { l.innerHTML = '<p class="note">Não consegui consultar agora. Confira o GPS e a internet.</p>'; }
}

// ---- traçar, iniciar, sair ----
const isFull = () => $('map-box').classList.contains('full');
const fullMap = (on) => { if (on && !$('t-home').classList.contains('active')) go('home'); if (on !== isFull()) $('map-full').onclick(); };
{ const f = go; go = (tab, id) => { if (tab !== 'home' && isFull()) $('map-full').onclick(); f(tab, id); }; }
async function startRoute(to, o = {}) {
  endNav(true); sheet = ''; frame2 = '';
  N = { to, mode: o.mode, on: false, list: [], k: 0, pos: 0, seg: 0, off: 0, said: new Set(), state: 'busca' };
  const me = N;
  fullMap(true); paintNav();
  try {
    me.from = await hereNow(); if (N !== me) return;
    if (!prev) { prev = lastFix = { ...me.from, t: Date.now(), v: 0 }; drawRoute(); }
    await loadShared(me.from);
    me.list = await getRoutes(me.from, to, { mode: o.mode }); if (N !== me) return;
    me.state = 'pronta'; me.r = me.list[0];
    write('scooters-recents', [{ name: to.name, addr: to.addr, lat: to.lat, lng: to.lng }, ...recents().filter((x) => M([x.lat, x.lng], [to.lat, to.lng]) > 40)].slice(0, 6));
    putAlerts(me.r); auditNow(me);
  } catch (e) { if (N !== me) return; me.state = 'erro'; me.err = !navigator.onLine ? 'Sem internet para traçar o caminho.' : e && (e.code === 1 || e.code === 3 || e.message === 'GPS') ? 'Não achei a sua posição. Ligue o GPS e tente de novo.' : /mapa 400/.test(e.message) ? 'O mapa não achou rua que chegue até esse ponto. Tente digitar o endereço com rua e número.' : 'O serviço de rotas não respondeu. Tente de novo em instantes.'; }
  paintNav(); drawNav(true);
}
function beginNav() {
  if (!N || !N.r) return;
  Object.assign(N, { on: true, b0: batNow(), t0: Date.now(), d0: T.d, pos: 0, seg: 0, off: 0, said: new Set(), done: false });
  if (NAT && NAT.nav) NAT.nav(true);
  keepAwake(); freeTo = 0; frame2 = '';
  const f = nextMan(0), t = N.r.m > 950 ? (farS(N.r.m)[0] === '1' && / quilômetro$/.test(farS(N.r.m)) ? 'É ' : 'São ') + farS(N.r.m) + ' até ' + N.to.name + '. ' : 'Vamos até ' + N.to.name + '. ';
  if (N.r.hw) bubbleSay('Este caminho passa por rodovia.');
  navSay(t + (N.r.hw ? 'Atenção: este caminho passa por rodovia. ' : '') + (f && f.at < 60 ? cap(f.pt) + '.' : 'Siga em frente' + (f ? ' por ' + farS(f.at) : '') + '.')); if (f && f.at < 330) N.said.add(f.at + ':m');
  preCue(f); paintNav(); drawNav(true);
}
function endNav(quietly) {
  if (NAT && NAT.nav) NAT.nav(false);
  const was = N; N = null; warm.clear();
  if (navLines) navLines.clearLayers();
  $('map-box').classList.remove('navi'); fitted = '';
  if (!quietly) { note2 = ''; if (was && was.on) hush(); }
  paintNav(); if (map) drawRoute();
}
const nextMan = (pos) => N.r.man.find((x) => x.at > pos + 4) || null;
const cue = (m, d) => (d === null ? cap(m.pt) + '.' : 'Em ' + farS(d) + ', ' + m.pt + '.');
const preCue = (m) => { if (m) window.preVoice(cue(m, null)); };
let calc = 0;
async function reroute(o = {}) {
  if (!N || N.redo) return;
  const gap = Date.now() - calc; if (gap > 120000) N.tries = 0;
  if (gap < Math.min(40000, 9000 + (N.tries || 0) * 8000)) return;
  const me = N; N.redo = true; calc = Date.now(); N.tries = (N.tries || 0) + 1;
  if (N.tries === 1 || Date.now() - (N.redoSaid || 0) > 60000) { N.redoSaid = Date.now(); navSay('Recalculando o caminho.'); }
  try {
    const h = N.head, l = await getRoutes({ lat: prev.lat, lng: prev.lng }, me.to, { mode: me.mode, one: me.r.cost !== 'bicycle', cost: me.r.cost, hw: !!me.r.hw, avoid: me.avoid, ...(h === undefined ? {} : { heading: h }) });
    if (N === me && l[0]) { Object.assign(me, { r: l[0], list: l, k: 0, pos: 0, seg: 0, off: 0, said: new Set() }); putAlerts(me.r); auditNow(me); const f = nextMan(0); if (f && f.at < 330) { me.said.add(f.at + ':m'); navSay(cue(f, f.at < 50 ? null : f.at)); } preCue(f); drawNav(); }
  } catch (e) {}
  if (N === me) { N.redo = false; paintNav(); }
}
// a cada leitura do GPS
// ---- ruas à volta: mão e limite de velocidade. Na dúvida, não avisa ----
const ROADS = new Map(), OTHER = new Map(), DRIVE = /^(motorway|trunk|primary|secondary|tertiary)(_link)?$|^(unclassified|residential|living_street)$/, DIRT = /unpaved|dirt|ground|earth|gravel|sand|mud|grass|compacted|pebble/, ROADQ = '["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link)$"]';
let covers = [], roadHit = 0, roadBusy = false, wrong = null, wrongT = 0, wrongN = 0, wrongM = 0, rightN = 0, wrongSaid = 0, limit = 0, limitN = 0, overN = 0, overSaid = 0, trail = [], acc2 = 99;
function addRoads(els) {
  for (const e of els) {
    if (!e.geometry || e.geometry.length < 2) continue;
    const t = e.tags || {}, o = String(t.oneway || ''), pts = e.geometry.map((g) => [g.lat, g.lon]);
    // mão reversível ou que muda por horário não conta como mão única
    const ow = /revers|altern/.test(o) || t['oneway:conditional'] ? 0 : o === '-1' || o === 'reverse' ? -1 : /^(yes|true|1)$/.test(o) || (/roundabout|circular/.test(t.junction || '') && o !== 'no') || (/^motorway/.test(t.highway) && o !== 'no') ? 1 : 0;
    const mx = /^\d+$/.test(t.maxspeed || '') ? +t.maxspeed : 0, la = pts.map((q) => q[0]), lo = pts.map((q) => q[1]);
    if (OTHER.size > 3000) OTHER.clear();
    (DRIVE.test(t.highway) ? ROADS : OTHER).set(e.id, { id: e.id, hw: t.highway, dirt: DIRT.test(t.surface || '') || (t.highway === 'track' && !/asph|paved|concr/.test(t.surface || '')), shut: /private|no/.test(t.access || ''), pts, ow, max: mx >= 10 && mx <= 120 ? mx : 0, name: t.name || '', box: [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)] });
  }
}
const covered = (p) => covers.some((c) => Math.hypot((p.lat - c.lat) * 111195, (p.lng - c.lng) * 111195 * Math.cos(p.lat * Math.PI / 180)) < c.r - 90);
// em que tipo de via está um ponto do caminho: contramão, rua (de terra ou não) ou fora de rua (trilha, ciclovia)
function roadsOn(p, head) {
  const L = roadsAt(p, head).filter((y) => y.axis < 30 && y.d < 10), b = L[0];
  if (b) return b.w.ow && (b.w.ow > 0 ? b.f > 150 : b.f < 30) && !L.some((y) => y.w !== b.w && (!y.w.ow || (y.w.ow > 0 ? y.f < 90 : y.f > 90))) ? 'contra' : b.w.dirt ? 'terra' : 'rua';
  const o = roadsAt(p, head, OTHER).find((y) => y.d < 10); return o && o.w.hw === 'service' && !o.w.shut && !o.w.dirt ? 'rua' : 'fora';
}
const PLAIN = /^(road|ramp|turn_channel|living_street|service_road|alley|parking_aisle|drive_through|culdesac)$/;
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
async function auditRoutes(list) {
  const line = (r) => { const st = Math.max(1, Math.ceil(r.shape.length / 160)); return r.shape.filter((_, i) => i % st === 0 || i === r.shape.length - 1).map((p) => p[0].toFixed(5) + ',' + p[1].toFixed(5)).join(','); };
  let els; try { els = await Promise.race([overpass('[out:json][timeout:20];(' + list.map((r) => 'way(around:14,' + line(r) + ')["highway"];').join('') + ');out tags geom;'), nap(9000).then(() => null)]); } catch (e) { els = null; }
  if (!els || !els.length) { for (const r of list) r.unsure = true; return list; }
  addRoads(els);
  for (const r of list) {
    let contra = 0, off = 0, dirt = 0; const step = 15;
    for (let d = step, i = 0; d < r.m; d += step) {
      while (i < r.cum.length - 2 && r.cum[i + 1] < d) i++;
      const a = r.shape[i], b = r.shape[i + 1], f = (d - r.cum[i]) / ((r.cum[i + 1] - r.cum[i]) || 1), head = Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI;
      const k = roadsOn({ lat: a[0] + (b[0] - a[0]) * f, lng: a[1] + (b[1] - a[1]) * f }, head); if (k === 'contra') contra += step; else if (k === 'fora') off += step; else if (k === 'terra') dirt += step;
    }
    r.contra = contra; r.off = off; r.dirt = dirt;
  }
  return list;
}
// confere rua por rua antes de liberar o "Iniciar": sem contramão e sem trilha. Troca de caminho se precisar
const poor = (r) => (r.contra >= 45 ? 100000 : 0) + (r.off >= 120 ? r.off * 3 : 0) + (r.dirt || 0) * 0.5 + (r.doubt ? 300 : 0);
async function auditNow(me) {
  if (!me.r || me.r.cost !== 'bicycle' || me.r.contra !== undefined || me.r.unsure || me.check) return;
  me.check = true; paintNav();
  const calmest = async (l) => { for (const r of l) { if (r.contra === undefined && !r.unsure) await auditRoute(r); if (N !== me) return; if (r.unsure || !poor(r)) break; } };
  if (me.on) {
    const r0 = me.r, l = me.list.filter((x) => x.cost === 'bicycle'); await calmest(l); me.check = false; if (N !== me || me.r !== r0) return;
    const best = l.filter((r) => r.contra !== undefined).sort((a, b) => a.s + poor(a) - b.s - poor(b))[0];
    if (best && best !== r0) { Object.assign(me, { r: best, k: me.list.indexOf(best), pos: 0, seg: 0, off: 0, said: new Set() }); putAlerts(best); drawNav(); }
    if (me.r.contra >= 45) navSay('Atenção às placas: uma rua deste caminho pode ser contramão.'); else if (me.r.off >= 120) navSay('Atenção: este caminho tem um trecho de trilha ou ciclovia. Veja se dá para passar.');
    return paintNav();
  }
  const first = me.r, calm = me.list.filter((x) => x.cost === 'bicycle');
  await calmest(calm); if (N !== me) return;
  me.check = false;
  const seen = calm.filter((r) => r.contra !== undefined), rest = calm.filter((r) => r.contra === undefined);
  seen.sort((a, b) => a.s + poor(a) - b.s - poor(b));
  const ok1 = seen.filter((r) => r.contra < 45), sorted = [...ok1, ...rest, ...me.list.filter((x) => x.cost !== 'bicycle')];
  if (!me.on && !me.rev && sorted.length) { me.list = sorted; if (me.r === first && sorted[0] !== first) { me.k = 0; me.r = sorted[0]; if (!me.r.pts) putAlerts(me.r); bubbleSay('Escolhi outro caminho, com ruas melhores para a scooter.'); drawNav(true); } else me.k = Math.max(0, sorted.indexOf(me.r)); }
  paintNav();
}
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
function roadsAt(p, head, set = ROADS) {
  const kx = 111195 * Math.cos(p.lat * Math.PI / 180), ky = 111195, out = [];
  for (const w of set.values()) {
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
  const near = back(12), far = back(27), calm = () => { wrongN = 0; wrongM = 0; if (wrong && ++rightN >= 3) { wrong = null; rightN = 0; } };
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
    && !L.some((x) => x.w !== best.w && x.axis < 35 && x.d < best.d + Math.max(15, 6 + acc2 * 1.6) && (!x.w.ow || (x.w.ow > 0 ? x.f < 90 : x.f > 90)));
  // leitura duvidosa (rumo tremendo) não apaga o que já foi confirmado; leitura que combina com a mão certa apaga
  if (!bad) { if (best && straight && best.axis < 20 && best.d < 9 && acc2 <= 14 || !wrongN || now - wrongT > 6000) calm(); return; }
  wrongT = now;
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
  const p = prev; if (!p) return;
  aroundStep();
  if (!N || !N.on || N.done || !N.r) { freeWarn(ms); return; }
  const r = N.r; let q = onRoute({ ...r, shape: r.shape.slice(0, Math.min(r.shape.length, N.seg + 120)) }, p.lat, p.lng, Math.max(0, N.seg - 3));
  if (q.d > 45) { const all = onRoute(r, p.lat, p.lng, 0); if (all.d < q.d - 15) q = all; }
  if (N.last && M(N.last, [p.lat, p.lng]) > 8) { const a = N.last, dx = (p.lng - a[1]) * Math.cos(p.lat * Math.PI / 180), dy = p.lat - a[0]; N.head = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360; N.last = [p.lat, p.lng]; } else if (!N.last) N.last = [p.lat, p.lng];
  const end = M(r.shape.at(-1), [p.lat, p.lng]);
  if ((q.d < 60 && r.m - q.at < 25) || end < 25) return arrive();
  if (q.d > 40) { N.off = (N.off || 0) + 1; if (N.off >= 4 && (ms > 1.5 || N.off > 12)) reroute(); paintNav(); return; }
  N.off = 0; N.seg = q.i; N.pos = q.at;
  const v = Math.max(3, ms || 0), m = nextMan(N.pos);
  if (m) {
    const d = m.at - N.pos, near = Math.max(38, v * 5.5), mid = Math.max(300, v * 16), key = m.at + ':';
    if (d <= near && !N.said.has(key + 'n')) { N.said.add(key + 'n').add(key + 'm'); const x = r.man.find((y) => y.at > m.at + 4); navSay(cue(m, null).slice(0, -1) + (x && x.at - m.at < 90 ? ' e, logo depois, ' + x.pt : '') + '.'); preCue(x); }
    else if (d <= mid && d > near + 45 && !N.said.has(key + 'm')) { N.said.add(key + 'm'); navSay(cue(m, d)); preCue(m); }
    else if (d > 1150 && !N.said.has(key + 'l') && N.pos > 30 && Date.now() - lastSaid > 6000) { N.said.add(key + 'l'); navSay('Siga em frente por ' + farS(d) + '.'); }
  }
  for (const a of r.alerts) {
    const d = a.at - N.pos, K = KINDS[a.k];
    if (d < 15 || d > K[4] || N.said.has(a.id) || !layers[LAYER_OF(a.k)]) continue;
    if (wrong) break; // contramão vem antes de tudo
    if ((a.k === 'sem' || a.k === 'lom') && (Date.now() - lastSaid < 7000 || (m && Math.abs(m.at - a.at) < 60) || Date.now() - ((a.k === 'lom' ? N.lastLom : N.lastSem) || 0) < (a.k === 'lom' ? 25000 : 45000))) continue;
    if (Date.now() - lastSaid < 3500) continue;
    N.said.add(a.id); if (a.k === 'sem') N.lastSem = Date.now(); else if (a.k === 'lom') N.lastLom = Date.now();
    if (a.k === 'fechada') offerDetour(a); else navSay(warnText(a, d));
    break;
  }
  paintNav(); drawNav();
}
const warnText = (a, d) => { const K = KINDS[a.k]; return a.k === 'sem' || a.k === 'lom' || a.k === 'trem' ? K[3] + '.' : a.k === 'rad' ? 'Radar em ' + farS(d) + '.' + (a.max ? ' O limite é ' + a.max + ' por hora.' : '') : K[3].replace(' à frente', ' em ' + farS(d)) + '.'; };
function arrive() {
  N.done = true; if (NAT && NAT.nav) NAT.nav(false);
  navSay('Chegamos! ' + (N.to.name === 'Destino' ? 'O seu destino' : cap(N.to.name)) + (N.r.side ? ' fica à sua ' + N.r.side + '.' : ' é aqui.') + (N.mode ? '' : ' Quer salvar onde estacionou?')); drawNav();
}
async function offerDetour(a) {
  const me = N; navSay(warnText(a, a.at - N.pos) + ' Vou procurar um desvio.');
  try {
    const avoid = [...(me.avoid || []), a], l = await getRoutes({ lat: prev.lat, lng: prev.lng }, me.to, { one: true, cost: me.r.cost, hw: !!me.r.hw, avoid, ...(me.head === undefined ? {} : { heading: me.head }) }), r = l[0];
    if (N !== me || !r) return;
    if (r.shape.some((p) => M(p, [a.la, a.lo]) < 20)) { navSay('Não achei outro caminho. Siga com cuidado.'); return; }
    const p = batNow(); me.alt = { r, avoid, a, min: Math.max(0, Math.round((r.s - left2(me.r, me.pos, 's')) / 60)), km: Math.max(0, (r.m - (me.r.m - me.pos)) / 1000), bat: Math.max(0, useOf(r.eq, p) - useOf(left2(me.r, me.pos, 'e'), p)) };
    navSay('Achei um desvio' + (me.alt.min ? ', com ' + me.alt.min + (me.alt.min === 1 ? ' minuto' : ' minutos') + ' a mais.' : ', quase no mesmo tempo.')); drawNav(true);
  } catch (e) { navSay('Não consegui calcular o desvio agora. Reduza e siga a sinalização.'); }
}

// ---- avisos: semáforos e radares do mapa aberto; o resto vem dos pilotos ----
const cellOf = (la, lo) => Math.floor(la * 10) + '_' + Math.floor(lo * 10);
const mine = () => (read('scooters-avisos') || []).filter((a) => Date.now() - a.t < ALIVE[a.k] * 36e5);
async function loadShared(at) {
  if (shared && shared.cell === cellOf(at.lat, at.lng) && Date.now() - shared.when < 180000) return;
  const s = shared = { cell: cellOf(at.lat, at.lng), when: Date.now(), list: shared ? shared.list : [], on: shared ? shared.on : false };
  try { const r = await fetch(API + 'api/avisos?lat=' + at.lat.toFixed(2) + '&lng=' + at.lng.toFixed(2), { signal: AbortSignal.timeout(6000), cache: 'no-store' }); if (r.ok) { const d = await r.json(); if (Array.isArray(d.avisos)) { s.list = d.avisos.filter((a) => KINDS[a.k] && REPORTS.includes(a.k)); s.on = true; } } } catch (e) {}
}
const people = () => { const m = mine(), l = (shared ? shared.list : []).filter((a) => !m.some((b) => b.gone === a.id)); return [...l, ...m.filter((b) => !b.gone && !l.some((a) => a.id === b.id || (a.k === b.k && M([a.la, a.lo], [b.la, b.lo]) < 60)))]; };
function toPoints(els) {
  const out = [];
  for (const e of els) { const g = e.tags || {}, k = g.highway === 'speed_camera' ? 'rad' : g.railway ? 'trem' : g.traffic_calming ? 'lom' : 'sem', la = e.lat, lo = e.lon; if (typeof la !== 'number' || out.some((x) => x.k === k && M([x.la, x.lo], [la, lo]) < 45)) continue; out.push({ k, la, lo, id: 'o' + e.id, max: parseInt((e.tags || {}).maxspeed, 10) || 0 }); }
  return out;
}
async function putAlerts(r) {
  const fit = (l) => l.map((a) => ({ ...a, q: onRoute(r, a.la, a.lo) })).filter((a) => a.q.d < 28).map((a) => ({ ...a, at: a.q.at })).sort((a, b) => a.at - b.at);
  r.alerts = fit(people());
  if (r.foot) return;
  try {
    const step1 = Math.max(1, Math.ceil(r.shape.length / 140)), line = r.shape.filter((_, i) => i % step1 === 0 || i === r.shape.length - 1).map((p) => p[0].toFixed(5) + ',' + p[1].toFixed(5)).join(',');
    const pts = toPoints(await overpass('[out:json][timeout:15];(node(around:22,' + line + ')["highway"~"^(traffic_signals|speed_camera)$"];node(around:9,' + line + ')["traffic_calming"~"^(bump|hump|table|yes)$"];node(around:9,' + line + ')["railway"="level_crossing"];);out 300;'));
    r.pts = pts; r.alerts = fit([...pts, ...people()]);
    if (N && N.r === r) { drawNav(); paintNav(); }
  } catch (e) {}
}
let aBusy = 0;
async function aroundStep(force) {
  if (!prev || document.hidden || !(isFull() || (N && N.on)) || aBusy) return;
  const at = { lat: prev.lat, lng: prev.lng };
  if (!force && around.at && kmBetween(around.at, at) < 1.8 && Date.now() - around.when < 6e5) return;
  aBusy = 1; around = { at, when: Date.now(), pts: around.pts };
  try { await loadShared(at); if (N && N.on && N.r) putAlertsLocal(); else if (layers.sem || layers.rad) around.pts = toPoints(await overpass('[out:json][timeout:15];node(around:2500,' + at.lat + ',' + at.lng + ')["highway"~"^(traffic_signals|speed_camera)$"];out 300;')); } catch (e) { around.when = Date.now() - 54e4; }
  aBusy = 0; drawNav();
}
const putAlertsLocal = () => { const r = N.r; r.alerts = [...(r.pts || []), ...people()].map((a) => { const q = onRoute(r, a.la, a.lo); return { ...a, at: q.at, d: q.d }; }).filter((a) => a.d < 28).sort((a, b) => a.at - b.at); };
// sem destino: só avisa perigo e radar no rumo em que a scooter anda
let fw = null, fHead;
function freeWarn(ms) {
  const p = [prev.lat, prev.lng];
  if (!fw) fw = p; else if (M(fw, p) > 12) { fHead = Math.atan2((p[1] - fw[1]) * Math.cos(p[0] * Math.PI / 180), p[0] - fw[0]); fw = p; }
  if (N || !isFull() || !(ms > 2) || fHead === undefined || Date.now() - lastSaid < 8000) return;
  for (const a of [...people(), ...around.pts.filter((x) => x.k === 'rad')]) {
    const d = M(p, [a.la, a.lo]); if (d > Math.min(350, KINDS[a.k][4]) || d < 30 || nearS.has(a.id) || !layers[LAYER_OF(a.k)]) continue;
    const b = Math.atan2((a.lo - p[1]) * Math.cos(p[0] * Math.PI / 180), a.la - p[0]); if (Math.abs(Math.atan2(Math.sin(b - fHead), Math.cos(b - fHead))) > 0.5) continue;
    nearS.add(a.id); navSay(warnText(a, d)); return;
  }
}
async function report(k) {
  let at; try { at = await hereNow(); } catch (e) { bubbleSay('Preciso do GPS para marcar o lugar.'); paintNav(); return false; }
  const a = { k, la: +at.lat.toFixed(5), lo: +at.lng.toFixed(5), t: Date.now(), id: 'm' + Date.now() };
  sheet = ''; let sent = false;
  try { const r = await fetch(API + 'api/avisos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ k, la: a.la, lo: a.lo }), signal: AbortSignal.timeout(8000) }); if (r.ok) { const d = await r.json(); a.id = d.id || a.id; sent = true; } } catch (e) {}
  nearS.add(a.id); write('scooters-avisos', [...mine(), a].slice(-40)); if (N && N.r) { N.said.add(a.id); putAlertsLocal(); }
  bubbleSay(sent ? 'Obrigada! Avisei os outros pilotos: ' + KINDS[k][2].toLowerCase() + '.' : 'Marquei no seu mapa: ' + KINDS[k][2].toLowerCase() + '. Os outros pilotos só veem quando houver conexão com o servidor.');
  paintNav(); drawNav();
  if (k === 'fechada' && N && N.on && !N.done) { const h = (N.head || 0) * Math.PI / 180, x = { ...a, la: a.la + 35 / 111195 * Math.cos(h), lo: a.lo + 35 / (111195 * Math.cos(a.la * Math.PI / 180)) * Math.sin(h), at: N.pos }; offerDetour(x); }
  return sent;
}
async function vote(a, ok) {
  sheet = ''; write('scooters-avisos', [...mine(), { ...a, t: Date.now(), gone: ok ? undefined : a.id }].slice(-40));
  try { await fetch(API + 'api/avisos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: a.id, la: a.la, lo: a.lo, ok }), signal: AbortSignal.timeout(8000) }); } catch (e) {}
  if (N && N.r) putAlertsLocal(); bubbleSay('Obrigada por confirmar!'); paintNav(); drawNav();
}

// ---- desenho ----
const pinHtml = (k, s) => '<div class="mk ' + (s ? 's' : '') + '"><b style="background:' + KINDS[k][0] + '">' + KINDS[k][1] + '</b></div>';
let markKey = '';
function drawNav(fit) {
  if (!map) return;
  const L2 = window.L_;
  if (!navLines) { navLines = L2.layerGroup().addTo(map); marks = L2.layerGroup().addTo(map); }
  navLines.clearLayers();
  if (N && N.r) {
    const r = N.r, cut2 = N.on ? [onRoute(r, prev.lat, prev.lng, Math.max(0, N.seg - 3)).p, ...r.shape.slice(N.seg + 1)] : r.shape;
    if (!N.on) for (const x of N.list) if (x !== r) L2.polyline(x.shape, { color: '#64748b', weight: 7, opacity: 0.75, interactive: false }).addTo(navLines);
    if (!N.done) { L2.polyline(cut2, { color: '#fff', weight: 13, interactive: false }).addTo(navLines); L2.polyline(cut2, { color: N.alt ? '#ef4444' : '#2f6bff', weight: 8, dashArray: N.alt ? '4 13' : null, interactive: false }).addTo(navLines); }
    if (N.alt) { L2.polyline(N.alt.r.shape, { color: '#fff', weight: 13, interactive: false }).addTo(navLines); L2.polyline(N.alt.r.shape, { color: '#22c55e', weight: 8, interactive: false }).addTo(navLines); }
    L2.marker([N.to.lat, N.to.lng], { interactive: false, icon: L2.divIcon({ className: '', iconSize: [0, 0], html: '<div class="mk"><b style="background:#e11d48"><span>' + (N.to.ic || '🏁') + '</span></b></div>' }) }).addTo(navLines);
  }
  const pts = (N && N.r ? N.r.alerts : isFull() ? [...around.pts, ...people()] : people()).filter((a) => layers[LAYER_OF(a.k)]).slice(0, 160), key = pts.map((a) => a.id).join() + map.getZoom();
  if (key !== markKey) { markKey = key; marks.clearLayers(); if (map.getZoom() >= 13) for (const a of pts) L2.marker([a.la, a.lo], { interactive: false, icon: L2.divIcon({ className: '', iconSize: [0, 0], html: pinHtml(a.k, a.k === 'sem' || a.k === 'rad') }) }).addTo(marks); }
  if (fit) navView(true);
}
// área do mapa que sobra entre o quadro de cima e o painel de baixo
function freeArea() { const h = $('route').clientHeight, t = nv.querySelector('.top'), b = nv.querySelector('.sh') || nv.querySelector('.low .od'), o = $('route').getBoundingClientRect().top; return isFull() ? [t ? t.getBoundingClientRect().bottom - o : 60, b ? Math.max(0, h - (b.getBoundingClientRect().top - o)) : 0, h] : [0, 0, h]; }
// devolve true quando a navegação cuida do enquadramento do mapa
function navView(force) {
  if (!N || !N.r || !map) return false;
  const [t, b, h] = freeArea();
  if (!N.on || N.alt) { const k = h + '|' + b + isFull(); if (force || N.fit !== k) { N.fit = k; map.fitBounds([...(N.alt ? N.alt.r.shape : []), ...N.r.shape.slice(N.on ? N.seg : 0)], isFull() ? { paddingTopLeft: [46, t + (N.alt ? 60 : 30)], paddingBottomRight: [46, b + 26], animate: false } : { padding: [28, 40], animate: false }); } return true; }
  if (Date.now() < freeTo || !prev) return true;
  if (frame2 === 'rota' && isFull()) { if (Date.now() - (N.wide || 0) > 8000) { N.wide = Date.now(); seeRoute(); } return true; }
  const z = isFull() ? (speedNow > 11 ? 16 : 17) : 16, at = map.project([prev.lat, prev.lng], z), mid = t + (h - b - t) * (isFull() ? 0.66 : 0.6);
  map.setView(map.unproject(at.add([0, h / 2 - mid]), z), z, { animate: false });
  return true;
}
const nv = document.createElement('div'); nv.id = 'nv'; const pill = document.createElement('button'); pill.type = 'button'; pill.id = 'go-pill';
$('map-box').append(pill, nv);
pill.onclick = () => { if (N) fullMap(true); else openDest(); };
// enquadramento: '' segue a scooter, 'rota' mostra o caminho inteiro
let frame2 = '';
const EYE = SV('<circle cx="32" cy="32" r="16"/><path d="M32 5v11M32 48v11M5 32h11M48 32h11"/><circle cx="32" cy="32" r="5" fill="#fff" stroke="none"/>', '#fff', 5.5), WHOLE = SV('<circle cx="15" cy="49" r="7"/><circle cx="49" cy="15" r="7"/><path d="M22 49h15q9 0 9-9 0-8-9-8H27q-9 0-9-8.500 0-8.500 9-8.500h15"/>', '#fff', 5.5);
const hasLine = () => !!(N && N.r) || T.pts.length > 1;
function seeRoute() {
  const pts = N && N.r ? N.r.shape.slice(N.on ? N.seg : 0) : T.pts.map((p) => [p[0], p[1]]); if (!map) return;
  if (pts.length < 2) { bubbleSay(N ? 'Ainda estou traçando a rota.' : 'Escolha um destino, que eu mostro a rota inteira aqui.', 6000); paintNav(); return; }
  frame2 = 'rota'; freeTo = 0; const [t, b] = freeArea(), me = prev && N && N.on ? [[prev.lat, prev.lng]] : [];
  map.fitBounds([...me, ...pts], { paddingTopLeft: [84, t + 34], paddingBottomRight: [84, b + 30], maxZoom: 17, animate: false }); paintNav();
}
async function seeMe() {
  frame2 = ''; freeTo = 0;
  if (!prev) { bubbleSay('Procurando a sua posição no GPS...'); paintNav(); try { const a = await hereNow(); if (!prev) prev = lastFix = { ...a, t: Date.now(), v: 0 }; drawRoute(); } catch (e) { bubbleSay('Ligue o GPS para eu achar a scooter.'); paintNav(); return; } }
  if (view === 'br') { view = 'me'; $('map-me').classList.add('on'); $('map-br').classList.remove('on'); }
  if (N && N.on && !N.done) navView(true);
  else { const [t, b, h] = freeArea(), z = 17, at = map.project([prev.lat, prev.lng], z), low = b > h * 0.75 ? 0 : b; map.setView(map.unproject(at.add([0, h / 2 - (t + (h - low - t) / 2)]), z), z, { animate: false }); }
  paintNav();
}
let nvHtml = '';
function paintNav() {
  const box = $('map-box'), nav2 = !!N;
  box.classList.toggle('navi', !!(N && (N.on || N.state)) || !!sheet);
  const m = N && N.on && !N.done && N.r ? nextMan(N.pos) : null, dm = m ? m.at - N.pos : N && N.on && N.r ? N.r.m - N.pos : 0;
  pill.innerHTML = N && N.on && !N.done ? arrow(m ? m.ic : 'go', '#93c5fd', 7) + '<span>' + farT(dm) + (m && m.st ? ' · ' + esc(m.st) : '') + '</span>' : N ? PIN + '<span>' + esc(N.to.name) + '</span>' : PIN + '<span>Para onde vamos?</span>';
  let h = '';
  const speedo = '<div class="sp' + (limit && speedNow * 3.6 > limit * 1.08 + 3 ? ' ov' : '') + '">' + (limit ? '<em aria-label="Limite de ' + limit + ' quilômetros por hora">' + limit + '</em>' : '') + '<b>' + Math.round((speedNow > 0.5 ? speedNow : 0) * 3.6) + '</b><small>km/h</small></div>', warnB = '<button type="button" class="al" data-a="avisar" aria-label="Avisar um perigo">' + WARN + '</button>';
  const talk = note2 ? '<div class="say" role="status"><img src="charlote-pin.png" alt=""><div>' + esc(note2) + '</div></div>' : '<span></span>';
  const eyes = [true ? '<button type="button" class="ey" data-a="rota" aria-label="Ver a rota inteira" aria-pressed="' + (frame2 === 'rota') + '">' + WHOLE + '</button>' : '', '<button type="button" class="ey" data-a="eu" aria-label="Voltar para onde a scooter está" aria-pressed="' + (frame2 === '' && !!N && N.on) + '">' + EYE + '</button>'];
  const mid = (al = true) => '<div class="mid"><div class="lt">' + (al ? warnB : '') + speedo + '</div>' + talk + '<div class="rt">' + eyes.join('') + '</div></div>', p = batNow();
  if (sheet === 'avisar') h = '<div class="low"><div class="sh"><div class="rw" style="padding:12px 0 0"><div><b>O que você viu?</b><small>Toque uma vez, de preferência parado</small></div><button type="button" class="btn g" style="flex:none;width:52px" data-a="fecha" aria-label="Fechar">✕</button></div><div class="rep">' + REPORTS.map((k) => '<button type="button" data-r="' + k + '"><i style="background:' + KINDS[k][0] + '">' + KINDS[k][1] + '</i>' + KINDS[k][2] + '</button>').join('') + '</div><div class="wa gd" style="margin:0"><img src="charlote-pin.png" alt=""><span>Marca o lugar onde você está. Sem confirmação, o aviso some sozinho.</span></div></div></div>';
  else if (!N) h = '<div class="chips">' + [['sem', 'sem', 'Semáforos'], ['rad', 'rad', 'Radares'], ['avi', 'fechada', 'Interdições e perigos']].map((c) => '<button type="button" data-l="' + c[0] + '" aria-pressed="' + layers[c[0]] + '">' + KINDS[c[1]][1] + c[2] + '</button>').join('') + '</div><div class="low">' + mid() + '<div data-a="destino">' + odCard('') + '</div></div>';
  else if (N.state === 'busca') h = '<div class="low"><div class="sh">' + odCard(N.to.name) + '<div class="wa gd"><img src="charlote-pin.png" alt=""><span>Traçando o melhor caminho para a sua scooter...</span></div><button type="button" class="btn g" style="width:100%" data-a="sair">Cancelar</button></div></div>';
  else if (N.state === 'erro') h = '<div class="low"><div class="sh">' + odCard(N.to.name) + '<div class="wa">⚠️ <span>' + esc(N.err) + '</span></div><div class="rw"><button type="button" class="btn g" data-a="sair">Fechar</button><button type="button" class="btn w" data-a="denovo">Tentar de novo</button></div></div></div>';
  else if (N.done) h = '<div class="top k"><div style="font-size:44px">🏁</div><div><b style="font-size:25px">Você chegou!</b><span>' + esc(N.to.name) + '</span></div></div><div class="low">' + mid(false) + '<div class="sh" style="padding-top:14px"><div class="rw"><div><b>' + num((T.d >= N.d0 ? T.d - N.d0 : T.d) / 1000, 1) + ' km</b><small>percorridos</small></div><div><b>' + Math.max(1, Math.round((Date.now() - N.t0) / 60000)) + ' min</b><small>de caminho</small></div>' + (N.b0 !== null && p !== null && !N.mode ? '<div><b>~' + Math.max(0, Math.round(N.b0 - p)) + '%</b><small>de bateria</small></div>' : '') + '</div><div class="rw" style="margin-top:12px">' + (N.mode ? '' : '<button type="button" class="btn" data-a="salvar">📍 Salvar local</button>') + '<button type="button" class="btn g" data-a="sair">Concluir</button></div></div></div>';
  else {
    const r = N.r, need = useOf(N.on ? left2(r, N.pos, 'e') : r.eq, p), arr = p === null ? null : p - need, eta = new Date(Date.now() + (N.on ? left2(r, N.pos, 's') : r.s) * 1000), hh = hm(+eta), mn = Math.max(1, Math.round((N.on ? left2(r, N.pos, 's') : r.s) / 60)), minT = mn >= 60 ? Math.floor(mn / 60) + ' h ' + String(mn % 60).padStart(2, '0') : mn + ' min';
    const g = (a, c, t) => '<div><b class="' + c + '">' + a + '</b><small>' + t + '</small></div>', R0 = Math.round, stripe = (c1, c2) => 'repeating-linear-gradient(120deg,' + c1 + ' 0 6px,' + c2 + ' 6px 11px)';
    const bar = p === null ? '' : arr >= 0 ? '<div class="bar"><i style="left:0;width:' + arr + '%;background:linear-gradient(90deg,#16a34a,#4ade80)"></i><i style="left:' + arr + '%;width:' + need + '%;background:' + stripe('#fbbf24', '#d97706') + '"></i></div>' : '<div class="bar"><i style="left:0;width:' + p + '%;background:' + stripe('#ef4444', '#b91c1c') + '"></i></div>';
    const col = arr >= 20 ? 'ok' : arr >= 8 ? 'am' : 'bad';
    if (!N.on) {
      const back = p === null ? 0 : arr - useOf(r.eq, Math.max(0, arr)), empty = p !== null && arr < 1;
      const bx = N.mode ? '' : p === null ? '<div class="wa">🔋 <span>Diga quanto a scooter marca, para eu calcular se a bateria dá. Esse caminho usa cerca de ' + R0(need) + '%.</span></div>'
        : '<div class="bx"><div class="hd"><span>🔋 Bateria neste percurso</span><b>' + (empty ? R0(p) + '% agora' : R0(p) + '% → ' + R0(arr) + '%') + '</b></div>' + bar + '<div class="g3">' + (empty ? g('~' + R0(need) + '%', 'bad', 'precisa') + g(R0(p) + '%', '', 'você tem') + g('~' + Math.max(1, R0(need - p)) + '%', 'bad', 'falta') : g('~' + Math.max(1, R0(need)) + '%', 'am', 'vai gastar') + g('~' + R0(arr) + '%', col, 'na chegada') + g(back >= 1 ? '~' + R0(back) + '%' : 'não dá', back >= 8 ? '' : 'bad', 'se voltar')) + '</div></div>'
        + (empty ? '<div class="wa">⚠️ <span>A bateria não chega até lá. Carregue antes de sair.</span></div>' : arr < 12 ? '<div class="wa">⚠️ <span>Chega com pouca bateria. Subida e peso podem gastar mais.</span></div>' : back >= 12 ? '<div class="wa gd">✅ <span>Dá para ir e voltar com folga.</span></div>' : '<div class="wa">🔌 <span>Dá para ir, mas planeje carregar antes de voltar.</span></div>');
      h = '<div class="low"><div class="mid"><span></span><div class="rt">' + eyes.join('') + '</div></div><div class="sh">' + odCard(N.to.name, { swap: !N.mode, rev: N.rev }) + '<div class="rw"><div><b>' + minT + '</b><small>chega às ' + hh + '</small></div>' + (N.list.length > 1 ? '<button type="button" class="alt" data-a="outra" aria-label="Ver outro caminho">' : '<div style="text-align:right">') + '<b>' + num(r.m / 1000, 1) + ' km</b><small>' + (N.list.length > 1 ? (r.hw ? '⇄ pela rodovia' : '⇄ caminho ' + (N.k + 1) + ' de ' + N.list.length) : esc((N.to.addr || '').slice(0, 40))) + '</small>' + (N.list.length > 1 ? '</button>' : '</div>') + '</div>'
        + (r.hw ? '<div class="wa">🛣️ <span>' + (N.list.some((x) => !x.hw) ? 'Só em caso de urgência: ' : 'Não achei caminho sem rodovia. ') + num(r.hw / 1000, 1) + ' km ' + (N.list.some((x) => !x.hw) ? 'pela rodovia' : 'são nela') + '. Confira se a sua scooter pode circular.' + '</span></div>' : r.cost === 'bicycle' ? '<div class="wa gd">🌿 <span>' + (N.k ? 'Outro caminho' : 'Melhor caminho') + ' sem rodovia. ' + (r.contra === undefined ? 'Siga sempre as placas e confira o piso.' : r.contra >= 45 ? 'Atenção: uma rua daqui pode ser contramão. Siga as placas.' : r.off >= 120 ? 'Atenção: ' + farT(r.off) + ' por trilha, ciclovia ou passagem particular. Veja se dá para passar.' : r.dirt >= 150 ? 'Tem ' + farT(r.dirt) + ' de estrada de terra.' + (r.doubt ? ' Siga sempre as placas.' : '') : r.doubt ? 'Siga as placas: não deu para confirmar a mão de todas as ruas.' : 'Só por ruas e estradas comuns. Siga as placas.') + '</span></div>' : '') + (bx || '<div style="height:10px"></div>') + '<div class="rw">'
        + (N.rev ? '<button type="button" class="btn" data-a="swap">Ver a ida</button>' : (p === null && !N.mode ? '<button type="button" class="btn g" data-a="bateria">🔋 Informar</button>' : empty ? '<button type="button" class="btn g" data-a="recarga">🔌 Recarga</button>' : N.to.phone ? '<a class="btn g" style="display:grid;place-items:center;text-decoration:none" href="tel:' + telOf(N.to.phone) + '">📞 Ligar</a>' : N.list.length > 1 ? '<button type="button" class="btn g" data-a="outra">Outra rota</button>' : '<button type="button" class="btn g" data-a="sair">Cancelar</button>') + '<button type="button" class="btn w" data-a="iniciar"' + (N.check && !r.hw ? ' disabled' : '') + '>' + (empty ? 'Ir assim mesmo' : r.hw ? 'Ir pela rodovia' : N.check ? 'Conferindo as ruas…' : '▶ Iniciar') + '</button>')
        + '</div><p class="cr">Confira a sinalização: ela vale mais que o mapa. <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">Corrigir o mapa</a></p></div></div>';
    } else {
      const al = N.r.alerts.find((a) => a.at - N.pos > 0 && a.at - N.pos < KINDS[a.k][4] && layers[LAYER_OF(a.k)]), big = al && al.k !== 'sem' && al.k !== 'lom' && (!m || al.at < m.at) ? al : N.alt ? N.alt.a : null, x = m && r.man.find((y) => y.at > m.at + 4);
      h = N.redo ? '<div class="top">' + arrow('uturn') + '<div><b style="font-size:24px">Recalculando...</b><span>Siga com atenção</span></div></div>'
        : big ? '<div class="top ' + (big.k === 'rad' ? 'p' : 'y') + '"><div class="ic">' + KINDS[big.k][1] + '</div><div><b>' + farT(Math.max(10, big.at - N.pos)) + '</b><span>' + (big.k === 'rad' ? 'Radar' + (big.max ? ' · limite ' + big.max + ' km/h' : ' à frente') : KINDS[big.k][3].split('.')[0]) + '</span></div></div>'
        : '<div class="top">' + (m ? arrow(m.ic) : '<div style="font-size:40px">🏁</div>') + '<div><b>' + farT(dm) + '</b><span>' + esc(m ? cap(m.pt) : 'até ' + N.to.name) + '</span></div></div>';
      h += '<div class="nx">' + (big && m && !N.alt ? '<span>' + arrow(m.ic, '#93c5fd', 8) + farT(dm) + '</span>' : al && (al.k === 'sem' || al.k === 'lom') ? '<span>' + KINDS[al.k][1] + ' ' + KINDS[al.k][2] + ' em ' + farT(al.at - N.pos) + '</span>' : x && x.at - m.at < 600 ? '<span>Depois ' + arrow(x.ic, '#93c5fd', 8) + ' ' + esc(x.pt.split(/ (?:na|no|em) /)[0]) + '</span>' : '') + '<button type="button" data-a="voz" aria-label="' + (navMute ? 'Ligar' : 'Desligar') + ' voz">' + (navMute ? '🔇' : '🔊') + '</button><button type="button" style="margin-left:0" data-a="menor" aria-label="Voltar à tela inicial">⌄</button></div>';
      const bottom = N.alt ? '<div class="sh"><div class="rw" style="padding:12px 0"><div><b style="font-size:19px">Seguir pelo desvio?</b><small>+' + N.alt.min + ' min · +' + num(N.alt.km, 1) + ' km' + (p === null ? '' : ' · ~' + Math.max(0, R0(N.alt.bat)) + '% de bateria a mais') + '</small></div></div><div class="rw"><button type="button" class="btn g" data-a="manter">Manter</button><button type="button" class="btn w" data-a="desvio">↪ Seguir desvio</button></div></div>'
        : '<div class="sh">' + (p === null || N.mode ? '<div style="height:10px"></div>' : '<div class="bx"><div class="hd"><span>🔋 Bateria ao vivo</span><b>agora ' + R0(p) + '%</b></div>' + bar + '<div class="g3">' + g(Math.max(0, R0((N.b0 === null ? p : N.b0) - p)) + '%', '', 'já gastou') + g('~' + Math.max(1, R0(need)) + '%', 'am', 'falta gastar') + g(arr < 1 ? 'não dá' : '~' + R0(arr) + '%', col, 'na chegada') + '</div></div>') + '<div class="rw"><div><b>' + hh + '</b><small>chegada</small></div><div><b>' + minT + '</b><small>faltam</small></div><div><b>' + num((r.m - N.pos) / 1000, 1) + ' km</b><small>faltam</small></div><button type="button" class="btn r" data-a="sair">Sair</button></div></div>';
      h += '<div class="low">' + mid() + bottom + '</div>';
    }
  }
  if (wrong && !sheet) h = '<div class="top cm" role="alert"><div class="ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500" fill="#fff"/><circle cx="12" cy="12" r="9.200" fill="#dc2626"/><rect x="5.500" y="10" width="13" height="4" rx=".8" fill="#fff"/></svg></div><div><b>Parece contramão</b><span>Confira a placa e pare em lugar seguro</span></div></div>' + h.replace(/<div class="top[\s\S]*?(?=<div class="nx">|<div class="low">|<div class="chips">)/, '');
  if (h !== nvHtml) { nvHtml = h; nv.innerHTML = h; }
}
const telOf = (p) => String(p).split(/[;,/]/)[0].replace(/[^\d+]/g, '');
nv.onclick = async (e) => {
  const b = e.target.closest('[data-a],[data-l],[data-r]'); if (!b) return;
  if (b.dataset.l) { layers[b.dataset.l] = !layers[b.dataset.l]; write('scooters-layers', layers); if (layers[b.dataset.l]) aroundStep(true); markKey = ''; paintNav(); drawNav(); return; }
  if (b.dataset.r) return report(b.dataset.r);
  const a = b.dataset.a;
  if (a === 'destino') openDest(); else if (a === 'rota') return seeRoute(); else if (a === 'eu') return seeMe(); else if (a === 'avisar') sheet = 'avisar'; else if (a === 'fecha') sheet = '';
  else if (a === 'sair') { endNav(); return; } else if (a === 'iniciar') { beginNav(); return; } else if (a === 'denovo') { startRoute(N.to, { mode: N.mode }); return; }
  else if (a === 'outra') { const me = N; N.k = (N.k + 1) % N.list.length; N.r = N.list[N.k]; if (!N.r.pts) putAlerts(N.r); auditNow(me); drawNav(true); }
  else if (a === 'swap') { const me = N; if (!me.rev) { me.ida = [me.list, me.r, me.k]; me.state = 'busca'; paintNav(); try { me.volta = me.volta || await getRoutes(me.to, me.from, { one: true, cost: me.r.cost, hw: !!me.r.hw }); if (N !== me) return; Object.assign(me, { list: me.volta, r: me.volta[0], k: 0, rev: true }); } catch (x) {} me.state = 'pronta'; } else { Object.assign(me, { list: me.ida[0], r: me.ida[1], k: me.ida[2], rev: false }); } drawNav(true); }
  else if (a === 'bateria') openBatt(); else if (a === 'recarga') { endNav(); openDest(); charging(); return; }
  else if (a === 'salvar') { endNav(); savePark(false); fullMap(false); go('park'); return; }
  else if (a === 'menor') fullMap(false); else if (a === 'voz') { navMute = !navMute; write('scooters-navmute', navMute); if (navMute) hush(); }
  else if (a === 'manter') { N.alt = null; drawNav(); } else if (a === 'desvio') { Object.assign(N, { r: N.alt.r, list: [N.alt.r], k: 0, avoid: N.alt.avoid, alt: null, pos: 0, seg: 0, off: 0 }); const f = nextMan(0); putAlerts(N.r); navSay('Certo, vamos pelo desvio. ' + (f ? cue(f, f.at < 60 ? null : f.at) : '')); if (f) N.said.add(f.at + ':m'); drawNav(); }
  paintNav();
};
$('batt').addEventListener('close', () => paintNav());
// liga tudo ao que já existia
{ const f = drawRoute; drawRoute = () => { if (N && N.r) fitted = view + T.pts.length + (prev ? 'p' : '') + $('route').clientHeight; else if (isFull() && view === 'me' && fitted && (frame2 === 'rota' || Date.now() < freeTo)) fitted = view + T.pts.length + (prev ? 'p' : '') + $('route').clientHeight; f(); drawNav(); navView(); }; }
{ const f = onPos; onPos = (p) => { const was = prev; acc2 = p.coords.accuracy; f(p); if (!bulk && prev && prev !== was) navStep(speedNow); else if (!bulk && isFull()) paintNav(); }; if (watch !== null) { navigator.geolocation.clearWatch(watch); watch = null; startGps(); } }
{ const f = $('map-full').onclick; $('map-full').onclick = (e) => { if (isFull() && sheet) sheet = ''; frame2 = ''; freeTo = 0; f(e); if (N) N.fit = ''; paintNav(); drawNav(!!N); if (isFull()) aroundStep(); if (map && !map.navDrag) { map.navDrag = 1; map.on('dragstart', () => { freeTo = Date.now() + 9000; }); map.on('zoomend', () => drawNav()); } }; }
{ const f = window.nativeBack; window.nativeBack = () => { if (!$('gate').hidden || document.querySelector('dialog[open]') || !isFull()) return f(); if (sheet) { sheet = ''; paintNav(); return true; } if (N && !N.on) { endNav(); return true; } return f(); }; }
$('park-walk').onclick = () => { if (!track.park) return; const [lat, lng] = track.park.q.split(',').map(Number); startRoute({ name: 'Sua scooter', addr: 'Local salvo', lat, lng, ic: '🛵' }, { mode: 'pedestrian' }); };
SCREENS.navegar = ['a escolha de destino', () => openDest()];

// ---- conversa: “me leva para...”, “tem um buraco aqui” e oficinas ----
// "em Curitiba", "na cidade de Recife - PE": acha o centro da cidade e procura lá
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
const REPAIR = /oficinas?|consert\w+|borrach\w+|mecanic\w+|bicicletari\w+|auto ?eletric\w+|assistencia( tecnica)?|(loja|venda|revenda)s? de (scooter|patinete|moto|bicicleta|bike)|^(scooters?|patinetes?|e-?bikes?)$|(scooters?|motos?|bicicletas?|bikes?|patinetes?) eletric\w+|baterias?/;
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
showRepairPlaces = async function (q, place) {
  const card = node('div', '', 'card places'), title = node('p', place ? L('Procurando em ' + place.name + '...', 'Looking in ' + place.name + '...') : L('Procurando oficinas perto de você...', 'Looking for repair shops near you...')); card.append(title); $('ai-msgs').append(card); card.scrollIntoView({ block: 'nearest' });
  const me = await regionNow(), at = place || me, away = !!place && (!me || kmBetween(me, place) > 80), where = place ? 'em ' + place.name + (place.uf ? ', ' + place.uf : '') + ' e região' : 'na sua região'; let list = [], fail = false;
  if (at) try { list = await repairs(at); } catch (e) { fail = true; }
  const el = list.filter((x) => x.k === 'e').length;
  title.textContent = !at ? L('Não consegui sua localização. Ative o GPS e permita o acesso.', 'I could not get your location. Turn on GPS.') : list.length ? L('Achei ' + list.length + ' locais ' + where + (el ? ', ' + el + (el === 1 ? ' deles de scooter ou veículo elétrico' : ' deles de scooters e veículos elétricos') : '') + '. Ligue antes para confirmar se atendem a sua scooter.', 'I found ' + list.length + ' places in your area. Call first to check they service your scooter.') : fail ? L('Não consegui consultar a lista agora. Tente de novo em instantes.', 'I could not load the list right now.') : L('Não achei oficinas cadastradas ' + where + '.', 'No listed places in your area.');
  const p = batNow(), box = node('div', ''), tabs = node('div', '', 'ptabs'); let k = '', n = 6;
  const draw = () => {
    const l = k ? list.filter((x) => x.k === k) : list; box.textContent = '';
    for (const x of l.slice(0, n)) {
      const c = node('div', '', 'pl'); c.innerHTML = '<div class="a"><em>' + x.ic + '</em><div><b>' + esc(x.name) + '</b><small>' + esc(x.kind) + ' · ' + esc(x.addr) + '</small></div><span>' + num(place && !away && me ? kmBetween(me, x) : x.km, 1) + ' km<small>' + (away ? 'do centro' : '🔋 ~' + Math.max(1, Math.round(useOf((place && me ? kmBetween(me, x) : x.km) * 1300, p))) + '%') + '</small></span></div><div class="c"><button type="button" class="g">' + (away ? '📋 ' + L('Copiar endereço', 'Copy address') : '🧭 ' + L('Ir com a Charlote', 'Go with Charlote')) + '</button>' + (telOf(x.phone) ? '<a href="tel:' + telOf(x.phone) + '">📞 ' + L('Ligar', 'Call') + '</a>' : '') + '</div>';
      c.querySelector('button').onclick = (e) => { if (away) { navigator.clipboard.writeText(x.name + ' · ' + x.addr + (x.phone ? ' · ' + x.phone : '')).catch(() => {}); e.target.textContent = '✓ ' + L('Copiado', 'Copied'); return; } $('ai').close(); goPlace(x); }; box.append(c);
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
function goTo(where) {
  const w = flat(where).replace(/^(a |o |ao |minha |meu )+/, '').trim(), s = saved();
  $('ai').close();
  if (/^casa$/.test(w)) { if (s.casa) startRoute(s.casa); else openDest('', 'casa'); return; }
  if (/^(trabalho|servico)$/.test(w)) { if (s.trabalho) startRoute(s.trabalho); else openDest('', 'trabalho'); return; }
  if (/^(scooter|moto|onde estacionei|local salvo)/.test(w) && track.park) { $('park-walk').onclick(); return; }
  if (/carreg|recarga/.test(w)) { openDest(); charging(); return; }
  openDest(where);
}
// lojas e oficinas em qualquer cidade do país
function shopAsk(n) {
  if (!(/oficina|assistencia|borrachari|bicicletari|revend|concessionaria|mecanic|\blojas?\b|consert\w*|arrum\w*|repar\w*/.test(n) && /scooter|moto|bike|bicicleta|patinete|eletric|pneu|bateria|oficina|borrachari|bicicletari|mecanic|assistencia/.test(n))) return null;
  const c = cityIn(n);
  if ((c && isUF(c[0]) && !/^(sao paulo|rio de janeiro)$/.test(c[0])) || (!c && /\b(brasil|pais|estado)\b/.test(n))) return 'Tenho oficinas, bicicletarias e lojas de scooter do Brasil inteiro na minha lista. Me diga a cidade, por exemplo: oficina de scooter em Curitiba.';
  if (!c) return /\blojas?\b|revend|concessionaria/.test(n) && /perto|aqui|proxim|regiao|cidade|onde|tem\b/.test(n) ? showRepairPlaces(n).then(() => 'Veja os locais na tela.') : null;
  return cityAt(c).then((p) => (p ? showRepairPlaces(n, p).then(() => 'Veja os locais na tela.') : 'Não achei a cidade “' + c[0] + '”. Escreva o nome completo, com o estado se puder.'), () => 'Não consegui consultar a cidade agora. Tente de novo em instantes.');
}
function navCommand(text) {
  { const h = foneHelp(flat(text)); if (h) return h; }
  { const s = shopAsk(flat(text).trim()); if (s) return s; }
  const n = flat(text).trim(), m = n.match(/^\W*(?:charlot+e?\W+)?(?:me lev[ae]|lev[ae]-me|navegar|navega|tracar rota|traca (?:a |uma )?rota|rota|como (?:eu )?chego|quero ir|vamos|me gui[ae]|gui[ae]-me|take me|navigate)\s+(?:ate|para|pra|pro|ao|to)\s+(.{2,80})$/);
  if (m && !/\b(tela|graficos?|checklist|configurac\w*|historico|parte|aba|aplicativo)\b/.test(m[1])) { const raw = text.trim().slice(-m[1].length).replace(/[?.!]+$/, ''); setTimeout(() => goTo(raw), 900); return L('Procurando ' + raw + ' no mapa.', 'Looking for ' + raw + ' on the map.'); }
  if (n.split(/\s+/).length <= 10 && (/perto|proxim|onde (tem|fica|ha)|\bnear/.test(n) || cityIn(n)) && !/pesso|estacionei|scooter/.test(n) && CATS.some((c) => c[0].test(n.replace(/[?.!]+$/, '')))) { const c = CATS.find((x) => x[0].test(n.replace(/[?.!]+$/, ''))); setTimeout(() => { $('ai').close(); openDest(n.replace(/[?.!]+$/, '').match(c[0])[0] + (cityIn(n) ? ' em ' + cityIn(n).filter(Boolean).join(' - ') : '')); }, 900); return 'Procurando ' + c[1].toLowerCase() + (cityIn(n) ? ' em ' + cityIn(n)[0].replace(/(^| )[a-z]/g, (t) => t.toUpperCase()) + '.' : ' perto de você.'); }
  if (/onde (eu )?(posso |consigo |da para |da pra )?(carreg|recarreg)|ponto de recarga|carregador (perto|proximo)/.test(n)) { setTimeout(() => goTo('recarga'), 900); return 'Procurando pontos de recarga perto de você.'; }
  if (/^\W*(encerr\w+|cancel\w+|par[ae]\w*|sair d[ae]) (a )?(navegacao|rota)/.test(n) && N) { endNav(); return L('Navegação encerrada.', 'Navigation ended.'); }
  if (N && N.on && !N.done && /\b(quanto falta|falta muito|que horas (eu )?chego|quando (eu )?chego|vai dar a bateria|bateria (da|chega))\b/.test(n)) { const s = left2(N.r, N.pos, 's'), p = batNow(), a = p === null ? null : p - useOf(left2(N.r, N.pos, 'e'), p); return 'Faltam ' + num((N.r.m - N.pos) / 1000, 1) + ' km, uns ' + Math.max(1, Math.round(s / 60)) + ' min. A chegada é às ' + hm(Date.now() + s * 1000) + (a === null ? '.' : a < 1 ? ', mas a bateria pode não dar.' : ', com cerca de ' + Math.round(a) + '% de bateria.'); }
  if (n.split(/\s+/).length <= 9 && /\b(aqui|na pista|nesta rua|na rua|a frente|avis[ae]\w*|marc[ae]\w*)\b/.test(n) && !/\?|estacion/.test(text)) {
    const k = /interditad|bloquead|fechada/.test(n) ? 'fechada' : /acidente|batida/.test(n) ? 'acidente' : /semaforo|farol|sinaleir/.test(n) && /defeito|quebrad|apagad|estragad/.test(n) ? 'semdef' : /buraco/.test(n) ? 'buraco' : /alagad|alagament|enchente/.test(n) ? 'agua' : null;
    if (k) return report(k).then((ok) => (ok ? 'Obrigada! Avisei os outros pilotos: ' : 'Marquei no seu mapa: ') + KINDS[k][2].toLowerCase() + '.');
  }
  return null;
}
{ const f = ask; ask = async (q) => { const r = navCommand(q.replace(NAME, ' ').trim()); if (!r) return f(q); aiMsg(q, true); const t = await r; aiMsg(t); return t; }; }
{ const f = doAction; doAction = (name, x = {}) => { if (name === 'navegar' && x.destino) { setTimeout(() => goTo(String(x.destino).slice(0, 80)), 900); return 'Procurando ' + String(x.destino).slice(0, 80) + ' no mapa.'; } return f(name, x); }; }
{ const f = aiContext; aiContext = () => { const d = f(); if (N && N.on && !N.done && N.r) { const p = batNow(), e = left2(N.r, N.pos, 'e'), m = nextMan(N.pos); d.navegacao = { destino: N.to.name, faltam_km: +((N.r.m - N.pos) / 1000).toFixed(1), faltam_min: Math.round(left2(N.r, N.pos, 's') / 60), proxima: m ? farT(m.at - N.pos) + ': ' + m.pt : 'chegada', bateria_na_chegada_pct: p === null ? null : Math.max(0, Math.round(p - useOf(e, p))) }; } return d; }; }
paintNav(); if (map) drawNav();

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
  if (!NAT || !NAT.fone || !/\bfones?\b/.test(n) || !/configur|funcion|respond|ouve|ouvir|escut|botao|como (eu )?(uso|usar|chamo)|ligad|conectad/.test(n)) return null;
  const f = NAT.fone(), set = /configur/.test(n); if (set) setTimeout(() => NAT.openVoice(), 7000);
  return (f ? 'O fone “' + f + '” está ligado' + (foneMic() || /fio/.test(f) ? ' e eu ouço por ele. ' : ', mas o Android não liberou o microfone dele. Confira se a opção de chamadas está ligada no Bluetooth. ') : 'Não achei fone ligado. Conecte o fone no Bluetooth do celular. ')
    + 'Com o app aberto, aperte o botão do fone uma vez para falar comigo. Se tiver música tocando, segure o botão.' + (set ? ' Vou abrir a tela do Android: em assistente digital, escolha Scooters List. Assim o botão me chama mesmo com o celular no bolso.' : ' Se segurar o botão e abrir outro assistente, me peça: configurar fone.');
}
