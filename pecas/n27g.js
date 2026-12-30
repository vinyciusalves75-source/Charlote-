
// ===== nomes de lugares do Brasil: comércios, hospitais, escolas, igrejas. IBGE, Overture e Receita, atualizado todo mês =====
{
const COM27 = new Set('super supermercado supermercados mercado mercados mercadinho minimercado mercearia farmacia farmacias drogaria drogarias loja lojas bar restaurante lanchonete lanches pizzaria padaria panificadora confeitaria hospital clinica clinicas consultorio posto auto oficina mecanica salao beleza barbearia hotel pousada academia centro comercial comercio casa escola municipal estadual colegio igreja evangelica catolica assembleia deus ltda me eireli epp sa de da do das dos e em no na o a os as com para por unidade servicos distribuidora atacado atacadista varejo conveniencia materiais construcao moveis roupas modas moda pecas acessorios escritorio advocacia contabilidade odontologia odontologico laboratorio sao santa santo nossa senhora jardim vila parque rede grupo cia companhia industria'.split(' '));
// tipos parecidos: “supermercado Camilo” também é “Camilo Atacadista”
const KIN = [['super', 'supermercado', 'supermercados', 'mercado', 'mercados', 'mercadinho', 'minimercado', 'mercearia', 'atacado', 'atacadista', 'atacarejo', 'hipermercado', 'varejo'], ['farmacia', 'farmacias', 'drogaria', 'drogarias', 'farma'], ['hospital', 'maternidade', 'hospitalar'], ['clinica', 'clinicas', 'consultorio'], ['padaria', 'panificadora', 'confeitaria'], ['restaurante', 'lanchonete', 'lanches', 'bar', 'churrascaria', 'pizzaria'], ['escola', 'colegio', 'creche', 'cmei', 'centro'], ['oficina', 'mecanica', 'auto', 'motos'], ['igreja', 'assembleia', 'paroquia', 'templo', 'capela'], ['posto', 'combustiveis', 'gasolina'], ['loja', 'lojas', 'comercio', 'comercial']], kin = (a) => KIN.filter((k) => k.includes(a)).flat();
const TOP27 = new Set('hospital maternidade upa ubs prefeitura rodoviaria shopping universidade faculdade terminal aeroporto cemiterio forum delegacia detran correios estadio museu teatro cartorio santa'.split(' '));
const wd27 = (t) => flat(t).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((w) => w.length > 1), near27 = (a, b) => { const s = near1(a, b) || (b.length > 3 && a.startsWith(b) && a.length - b.length < 3 ? 0.84 : 0); return s; };
const NOM = () => SVC.nomes || 'https://raw.githubusercontent.com/vinyciusalves75-source/Charlote-/nomes/v1/';
const mineL = () => read('scooters-meus') || [];
const asRow = (x, o = {}) => ({ name: x[0], lat: x[1] / 1e5, lng: x[2] / 1e5, street: x[3], city: o.c[x[4]] || '', phone: x[6] ? (x[6].startsWith('55') && x[6].length > 11 ? '+' : '') + x[6] : '', addr: [x[3], x[5] && flat(x[5]) !== flat(o.c[x[4]] || '') && flat(x[5]) !== 'centro' ? x[5] : '', x[3] && flat(x[3]).includes(flat(o.c[x[4]] || '@')) ? '' : o.c[x[4]]].filter(Boolean).join(' · ') });
// a lista de quadros é pequena e muda todo mês: confere uma vez por dia e nunca guarda resposta vazia
let ixJob = null; const ixOf = () => (ixJob = ixJob || (async () => {
  const url = NOM() + 'indice.json'; let c = null, old = null; try { c = await caches.open('scooters-locais'); old = await c.match(url); } catch (e) {} let od = null; try { od = old && await old.clone().json(); } catch (e) {} if (od && !od.q) od = null;
  if (od && Date.now() - +(old.headers.get('x-t') || 0) < 864e5) return od;
  try { const r = await fetch(url, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('nomes ' + r.status); const t = await r.text(), d = JSON.parse(t); if (!d.q) throw new Error('nomes'); if (c) { if (od && od.v !== d.v) for (const k of await c.keys()) if (k.url.startsWith(NOM())) await c.delete(k); await c.put(url, new Response(t, { headers: { 'content-type': 'application/json', 'x-t': String(Date.now()) } })); } return d; } catch (e) { if (od) return od; throw e; }
})().catch((e) => { ixJob = null; throw e; }));
async function names27(q, at, km = 26) {
  let W = wd27(q).filter((w) => !/^(de|da|do|das|dos|em|no|na|para|ate|perto|mais|aqui)$/.test(w)); if (!at || !W.length) return []; const cs = await cities().catch(() => []), inCity = (cs.filter((c) => c.lat && kmBetween(at, c) < km + 25).map((c) => wd27(c.name))).filter((c) => c.length && c.every((w) => W.includes(w))).sort((a, b) => b.length - a.length)[0] || []; const W2 = W.filter((w) => !inCity.includes(w)); if (!W2.length) return [];
  let key = W2.filter((w) => !COM27.has(w)); if (!key.length) key = W2; const soft = W2.filter((w) => !key.includes(w));
  const rate = (name, city, bai) => { const nw = wd27(name), cw = wd27((city || '') + ' ' + (bai || '')); let s = 0, inName = 0; for (const w of key) { let b = 0; for (const v of nw) b = Math.max(b, near27(w, v)); if (b >= 0.72) { s += b; inName++; continue; } for (const v of cw) b = Math.max(b, near27(w, v) * 0.9); if (b < 0.72) return 0; s += b; } if (!inName) return 0; s /= key.length; if (inCity.length) { const t = [...cw, ...nw]; if (!inCity.every((w) => t.includes(w))) return 0; } for (const w of soft) { const same = nw.includes(w), like = !same && kin(w).some((k) => nw.includes(k)); const other = !same && !like && kin(w).length && KIN.some((g) => !g.includes(w) && g.some((k) => nw.includes(k))); s += same ? 0.12 : like ? 0.09 : other ? -0.2 : kin(w).length ? -0.18 : -0.05; } return s - Math.max(0, nw.filter((v) => !COM27.has(v)).length - key.length) * 0.03; };
  const out = mineL().map((x) => ({ ...x, sc: rate(x.name, x.addr) + 0.2, own: true, ic: '⭐' })).filter((x) => x.sc > 0.9);
  const seenL = await shared27(at).catch(() => []); for (const x of seenL) { const sc = rate(x.name, x.addr); if (sc > 0.72) out.push({ ...x, sc, ic: '🙋' }); }
  let ix = null, ix3 = {}; try { const d = await ixOf(); ix = d.q; ix3 = d.t || {}; } catch (e) {} 
  if (ix) {
    const dy = km / 111.2, dx = dy / Math.cos(at.lat * Math.PI / 180), ks = []; for (let a = Math.floor((at.lat - dy) * 4); a <= Math.floor((at.lat + dy) * 4); a++) for (let b = Math.floor((at.lng - dx) * 4); b <= Math.floor((at.lng + dx) * 4); b++) ks.push([a, b]);
    const kk = key.filter((w) => !COM27.has(w) || TOP27.has(w)), L = (kk.length ? kk : key).reduce((a, b) => (b.length > a.length ? b : a)), one = /[a-z]/.test(L[0]) ? L[0] : '0', far = ([a, b]) => Math.hypot(Math.max(0, a / 4 - at.lat, at.lat - (a + 1) / 4), Math.max(0, b / 4 - at.lng, at.lng - (b + 1) / 4));
    const files = ks.filter((k) => ix[k[0] + '_' + k[1]] !== undefined).sort((x, y) => far(x) - far(y)).slice(0, 9).map(([a, b]) => { const n = a + '_' + b, s = ix[n]; return n + (s === 0 ? '' : typeof s === 'string' && s.includes(one) ? '-' + L.slice(0, (ix3[n] || '').split(',').includes(L.slice(0, 2)) ? 3 : 2) : '-' + one); });
    const got = await Promise.allSettled(files.map((f) => stored(NOM() + f + '.json', '{"c":[],"r":[]}'))); names27.fail = got.length > 0 && got.every((g) => g.status === 'rejected');
    for (const g of got) if (g.status === 'fulfilled') for (const x of g.value.r) { const sc = rate(x[0], g.value.c[x[4]], x[5]); if (sc >= 0.72) { const r = asRow(x, g.value); r.sc = sc; r.km = kmBetween(at, r); if (r.km <= km + 4) out.push(r); } }
  }
  // primeiro o nome que combina melhor; entre iguais, o mais perto
  const top = out.reduce((m, x) => Math.max(m, x.sc), 0); return merge(out.filter((x) => x.sc > top - 0.25).map((x) => ({ ...x, km: kmBetween(at, x) })).sort((a, b) => (a.km - a.sc * 14) - (b.km - b.sc * 14))).slice(0, 25);
}
window.names27 = names27;
// lugares que outras pessoas ensinaram: só aparecem depois que duas pessoas diferentes confirmam
let shL = { k: '', t: 0, l: [] };
async function shared27(at) { const k = at.lat.toFixed(1) + '_' + at.lng.toFixed(1); if (shL.k === k && Date.now() - shL.t < 6e5) return shL.l; shL = { k, t: Date.now(), l: [] }; const r = await fetch(API + 'api/lugares?lat=' + at.lat.toFixed(2) + '&lng=' + at.lng.toFixed(2), { signal: AbortSignal.timeout(3500) }); if (r.ok) { const d = await r.json(); if (Array.isArray(d.lugares)) shL.l = d.lugares.filter((x) => typeof x.n === 'string' && isFinite(x.la)).map((x) => ({ name: x.n.slice(0, 60), addr: String(x.a || '').slice(0, 90), lat: +x.la, lng: +x.lo, phone: '' })); } return shL.l; }
// nome da rua não vira comércio, e a busca por tipo (“supermercado”) continua como era
{ const f = findPlaces2; findPlaces2 = async (q, at, key) => {
  if (!at || looksAddr(q)) return f(q, at, key);
  const [a, b] = await Promise.allSettled([f(q, at, key), names27(q, at)]), extra = b.status === 'fulfilled' ? b.value : []; if (a.status === 'rejected') { if (extra.length) return { list: extra, far: [] }; throw a.reason; }
  if (!extra.length) return a.value; const r = a.value, whole = tidy(q), rank = (x) => (x.sc ? x.sc : tidy(x.name) === whole ? 1.1 : 0.8), L = merge(extra, r.list.filter((x) => (x.km === undefined ? kmBetween(at, x) : x.km) <= REGION)).map((x) => ({ ...x, km: kmBetween(at, x) })).sort((x, y) => (x.km - rank(x) * 14) - (y.km - rank(y) * 14)), out = { list: L, far: [] }; cacheQ.set(key, out); return out; }; }
{ const f = byKind; byKind = async (at, c, rest) => { const w = (rest || '').trim(); if (w.length < 3) return f(at, c, rest); const [a, b] = await Promise.allSettled([f(at, c, rest), names27((c.w && c.w.length < 60 ? c.w : c[1] + ' ' + w), at)]), x = b.status === 'fulfilled' ? b.value.map((y) => ({ ic: c[2], ...y })) : []; if (a.status === 'rejected' && !x.length) throw a.reason; return byKm(at, merge(x, a.value || [])).map((y) => ({ ...y, ic: y.ic || c[2] })); }; }

// ---- não achou? a pessoa ensina o lugar ----
const add27 = pg27b('novo27', 'Adicionar um lugar'); let nome27 = '';
function pg27b(id, t) { const d = document.createElement('dialog'); d.id = id; d.className = 'sheet p27'; d.setAttribute('aria-label', t); d.innerHTML = '<div class="trip-head"><h2>' + t + '</h2><button type="button" class="x" aria-label="Fechar">✕</button></div><div class="bd"></div>'; d.querySelector('.x').onclick = () => d.close(); document.body.append(d); return d; }
const okName = (t) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > 2 && t.length < 61 && /[a-zà-ú]{2}/i.test(t) && !/https?:|www\.|@|\d{7}/i.test(t) ? t : ''; };
function openAdd(q) {
  nome27 = q || nome27; add27.querySelector('.bd').innerHTML = '<p class="note">Lugar novo ou que o mapa ainda não tem. Você ensina uma vez e eu lembro sempre.</p><label class="fl27">Nome do lugar<input id="n27n" maxlength="60" autocomplete="off" value="' + esc(nome27) + '" placeholder="Ex.: Supermercado Camilo"></label><label class="fl27">Endereço, se souber<input id="n27e" maxlength="90" autocomplete="off" placeholder="Ex.: Av. Massuo Yoshiy, 2530"></label><p class="note er27" role="alert" hidden></p><button type="button" class="ply27" data-n="end">🔎 Achar pelo endereço</button><div class="b27"><button type="button" data-n="aqui">📍 Estou aqui agora</button><button type="button" data-n="mapa">🗺️ Mostrar no mapa</button></div><p class="note" style="margin-top:12px">Fica salvo no seu celular. O nome e o ponto também vão para a lista dos pilotos, sem dizer quem mandou, e só aparecem para os outros depois que mais alguém confirmar. Não coloque a sua casa aqui.</p>'; if (!add27.open) add27.showModal();
}
const err27 = (t) => { const e = add27.querySelector('.er27'); e.textContent = t; e.hidden = !t; return false; };
function save27(p) {
  const n = okName(nome27); if (!n) return; const x = { name: n, addr: String(p.addr || '').slice(0, 90), lat: +(+p.lat).toFixed(5), lng: +(+p.lng).toFixed(5), phone: '', t: Date.now() }; write('scooters-meus', [...mineL().filter((y) => !(tidy(y.name) === tidy(n) && kmBetween(y, x) < 0.4)), x].slice(-200)); cacheQ.clear();
  fetch(API + 'api/lugares', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ n, la: x.lat, lo: x.lng, a: x.addr }), signal: AbortSignal.timeout(8000) }).catch(() => {}); return x;
}
const done27 = (x) => { if (add27.open) add27.close(); if (dest.open) dest.close(); bubbleSay('Aprendi! ' + x.name + ' está salvo.'); speak('Pronto, aprendi onde fica ' + x.name + '.'); goPlace(x); };
window.added27 = (to) => { const x = save27({ ...to, addr: [to.name, to.addr].filter((t) => t && t !== 'Local marcado no mapa').join(' · ') }); if (x) done27(x); };
add27.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-n]'); if (!b) return; const k = b.dataset.n; nome27 = okName($('n27n').value); if (!nome27) return err27('Escreva o nome do lugar.'); err27('');
  if (k === 'mapa') { add27.close(); return openPick('novo'); }
  b.disabled = true; try {
    if (k === 'aqui') { const p = await hereNow(); let a = {}; try { a = await addrOf(p.lat, p.lng); } catch (x) {} return done27(save27({ ...p, addr: [a.name, a.addr].filter(Boolean).join(' · ') })); }
    const q = $('n27e').value.trim(); if (q.length < 5) return err27('Escreva a rua e o número, ou use um dos botões abaixo.'); const f = await findPlaces(q, await regionNow()), g = f.list[0]; if (!g || /não encontrado/.test(g.addr || '')) return err27('Não achei esse endereço. Confira a rua e o número, ou mostre no mapa.'); done27(save27({ lat: g.lat, lng: g.lng, addr: [g.name, g.addr].filter(Boolean).join(' · ') }));
  } catch (x) { err27('Não consegui agora. Confira o GPS e a internet.'); } finally { b.disabled = false; }
});
{ const f = search; search = async () => { const r = await f(), q = okName(($('dest-q') || {}).value), l = $('dest-l'); if (l && dest.open && q && !destFor && !looksAddr(q) && !l.querySelector('.add27')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'add27'; b.innerHTML = '<em>＋</em><span><b>' + (r && r.length ? 'Não é nenhum destes?' : 'Não achei. Me ensina?') + '</b><small>Adicionar “' + esc(q) + '” no mapa</small></span>'; b.onclick = (e) => { e.stopPropagation(); openAdd(q); }; const st = l.querySelector('.st'); if (r && r.length) l.append(b); else l.prepend(b); } return r; }; }
// por voz: “adiciona o supermercado Camilo na avenida Massuo Yoshiy 2530”
{ const f = guide; guide = async (n, q) => {
  const m = n.match(/^\W*(?:por favor\W+)?(?:adicion\w*|cadastr\w*|coloc\w*|registr\w*|anot\w*|ensin\w*|salv\w*)\s+(?:no mapa\s+)?(?:o |a |um |uma )?(?:lugar |local |comercio |endereco )?(?:chamad[oa] )?(.{3,50}?)(?:,)?\s+(?:que fica |fica |no endereco )?(?:n[ao]|em)\s+((?:rua|r|avenida|av|travessa|praca|estrada|rodovia|alameda)\b.{4,80})$/);
  if (!m) return f(n, q); const end = q.trim().slice(-m[2].length).replace(/[?.!]+$/, ''), nm = okName(m[1].replace(/\b\w/g, (x) => x.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, (x) => x.toLowerCase())); if (!nm) return f(n, q);
  const r = await findPlaces(end, await regionNow()), g = r.list[0]; if (!g || /não encontrado/.test(g.addr || '')) return { text: 'Não achei o endereço ' + end + '. Confira a rua e o número, ou me mostre no mapa.' }; nome27 = nm; const x = save27({ lat: g.lat, lng: g.lng, addr: [g.name, g.addr].filter(Boolean).join(' · ') });
  return { text: 'Aprendi! ' + nm + ' fica em ' + g.name + '. Quer ir até lá? Toque no cartão.', el: placeCards([x]), pick: true }; }; }
Object.assign(ROT, { names27, openAdd, save27, mineL });
}
