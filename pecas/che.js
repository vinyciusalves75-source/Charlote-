
// ===== 2.6: chegada confirmada e caminhos que ela aprende =====
const PATHS = 'scooters-caminhos', paths = () => read(PATHS) || [], setPaths = (l) => write(PATHS, l);
// distância de um ponto até um caminho, em metros
const dTo = (s, a, b) => onRoute({ shape: s, cum: s.map(() => 0) }, a, b).d;
const each = (s, m) => { const o = [s[0]]; let last = s[0]; for (let i = 1; i < s.length; i++) { const d = M(last, s[i]); if (d < m) continue; const k = Math.floor(d / m); for (let j = 1; j <= k; j++) o.push([last[0] + (s[i][0] - last[0]) * j * m / d, last[1] + (s[i][1] - last[1]) * j * m / d]); last = o.at(-1); } o.push(s.at(-1)); return o; };
const lenOf = (s) => { let t = 0; for (let i = 1; i < s.length; i++) t += M(s[i - 1], s[i]); return t; };
// quanto de A passa junto de B (0 a 1); ignora as pontas, onde o GPS e a calçada confundem
const along = (A, B, near2 = 40) => { const P = each(A, 30); if (P.length < 6 || B.length < 2) return 1; const Q = P.slice(2, -2); return Q.filter((p) => dTo(B, p[0], p[1]) < near2).length / Q.length; };
const alike = (A, B) => Math.min(along(A, B), along(B, A));
const thin = (s, tol = 9) => { // Douglas-Peucker: guarda só os pontos que importam
  if (s.length < 3) return s; const keep = new Set([0, s.length - 1]), st = [[0, s.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = dTo([s[a], s[b]], s[i][0], s[i][1]); if (d > m) { m = d; k = i; } } if (m > tol) { keep.add(k); st.push([a, k], [k, b]); } }
  return [...keep].sort((x, y) => x - y).map((i) => s[i]);
};
const sameEnd = (p, to) => M([p.to.lat, p.to.lng], [to.lat, to.lng]) < 90;
const learnedFor = (from, to) => paths().filter((p) => sameEnd(p, to) && (M(p.shape[0], [from.lat, from.lng]) < 300 || dTo(p.shape, from.lat, from.lng) < 60));
function savePath(me, pref) {
  const s = thin(me.track.map((p) => [+p[0].toFixed(5), +p[1].toFixed(5)])), m = lenOf(s); if (s.length < 2 || m < 300) return null;
  const l = paths(); let o = l.find((p) => sameEnd(p, me.to) && M(p.shape[0], s[0]) < 300 && alike(p.shape, s) > 0.85);
  if (o) { o.n++; o.t = Date.now(); o.s = Math.round((o.s * (o.n - 1) + (Date.now() - me.t0) / 1000) / o.n); }
  else { o = { id: Date.now().toString(36), to: { name: me.to.name, lat: +me.to.lat.toFixed(5), lng: +me.to.lng.toFixed(5) }, shape: s, m: Math.round(m), s: Math.round((Date.now() - me.t0) / 1000), n: 1, t: Date.now(), cost: me.r.cost }; l.push(o); }
  if (pref) for (const p of l) if (sameEnd(p, me.to) && M(p.shape[0], s[0]) < 300) p.pref = p === o;
  // até 4 caminhos por destino e 60 no total: saem os mais antigos e menos usados
  const out = []; for (const p of [...l].sort((a, b) => (b === o) - (a === o) || !!b.pref - !!a.pref || b.n - a.n || b.t - a.t)) if (out.length < 60 && out.filter((z) => sameEnd(z, p.to)).length < 4) out.push(p); setPaths(out); return o.id;
}
const changed = (me) => { if (!me.plan0 || me.mode) return false; const P = each(me.track, 30), far = P.filter((p) => dTo(me.plan0, p[0], p[1]) > 45).length; return far * 30 >= 250 && far / P.length >= 0.12; };

// ---- bolha perto da bandeira ----
const cgb = document.createElement('div'); cgb.className = 'cgb'; cgb.hidden = true; cgb.setAttribute('role', 'status'); $('map-box').append(cgb);
let bub = null;
function placeBub() {
  if (!bub || !N || !map || !isFull()) { cgb.hidden = true; return; }
  cgb.hidden = false; const p = map.latLngToContainerPoint([N.to.lat, N.to.lng]), W = $('map-box').clientWidth, h = cgb.offsetHeight, w = cgb.offsetWidth, [top, low, H] = freeArea(), x = Math.min(W - w - 10, Math.max(10, p.x - w * 0.6)), y = Math.min(H - low - h - 14, Math.max(top + 10, p.y - 84 - h)), on = p.y - 84 - h >= top + 10 && p.y < H - low + 40;
  cgb.style.left = x + 'px'; cgb.style.top = y + 'px'; cgb.style.setProperty('--s', Math.min(w - 34, Math.max(16, p.x - x - 9)) + 'px'); cgb.classList.toggle('nt', !on);
}
function showBub(kind, title, sub, btns, secs, done) {
  if (bub) clearTimeout(bub.t); const me = bub = { kind, N, done };
  cgb.innerHTML = '<b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + (secs ? '<div class="pg"><i style="animation-duration:' + secs + 's"></i></div>' : '') + '<div class="bt">' + btns.map(([k, t, y]) => '<button type="button" data-b="' + k + '"' + (y ? ' class="y"' : '') + '>' + esc(t) + '</button>').join('') + '</div>';
  if (secs) me.t = setTimeout(() => { if (bub === me) { hideBub(); if (done) done(); } }, secs * 1000); placeBub();
}
const hideBub = () => { if (bub) clearTimeout(bub.t); bub = null; cgb.hidden = true; };
function finishUp(me) { // chegou de verdade: guarda o caminho e, se ele mudou, pergunta uma vez
  if (me.mode || me.kept) return; me.kept = true; const dev = changed(me), id = savePath(me); if (!id) return;
  const o = paths().find((p) => p.id === id); if (!dev || !o || o.pref || o.asked || N !== me) return;
  setPaths(paths().map((p) => (p.id === id ? { ...p, asked: true } : p)));
  showBub('muda', 'Você mudou o caminho', 'Quer usar este da próxima vez?', [['este', 'Sim, este', 1], ['antigo', 'O antigo']], 60); me.newId = id;
}
cgb.onclick = (e) => {
  const k = e.target.closest('button')?.dataset.b, me = N; if (!k || !me) return; e.stopPropagation(); const kind = bub && bub.kind; hideBub();
  if (k === 'cheguei') arrive(true);
  else if (k === 'nao') { me.wait = { at: prev ? [prev.lat, prev.lng] : null, t: Date.now() }; if (kind === 'auto') { me.done = false; me.kept = false; me.hold = true; if (NAT && NAT.nav) NAT.nav(true); keepAwake(); navSay('Certo, seguimos até ' + (me.to.name === 'Destino' ? 'o destino' : me.to.name) + '.'); paintNav(); drawNav(true); } }
  else if (k === 'este') { setPaths(paths().map((p) => { const o = paths().find((z) => z.id === me.newId); return o && sameEnd(p, o.to) && M(p.shape[0], o.shape[0]) < 300 ? { ...p, pref: p.id === o.id, low: p.id === o.id ? false : p.low } : p; })); bubbleSay('Combinado! Da próxima vez começo por este caminho.'); paintNav(); }
  else if (k === 'antigo') { setPaths(paths().map((p) => (p.id === me.newId ? { ...p, low: true, pref: false } : p))); bubbleSay('Certo, fico com o caminho antigo.'); paintNav(); }
};
{ const f = arrive; arrive = (sure) => {
  const me = N; if (!me || me.done) return; f(); if (me.mode) return;
  if (sure === true) { finishUp(me); return; }
  if (isFull()) showBub('auto', '✓ Rota concluída', 'Guardei este caminho para a próxima vez.', [['nao', 'Ainda não cheguei']], 12, () => { if (N === me && me.done) finishUp(me); }); else finishUp(me);
}; }
{ const f = beginNav; beginNav = () => { f(); if (N && N.on) { hideBub(); Object.assign(N, { plan0: N.r.shape, track: [[N.from ? N.from.lat : prev.lat, N.from ? N.from.lng : prev.lng]], still: 0, wait: null, hold: false, kept: false }); } }; }
{ const f = endNav; endNav = (q) => { const me = N, near3 = me && me.on && me.track && prev ? M([me.to.lat, me.to.lng], [prev.lat, prev.lng]) : 1e9; hideBub(); if (me && me.on && !me.mode && !me.kept && me.track && (me.done || near3 < 120)) { me.kept = true; savePath(me); } return f(q); }; }
{ const f = navStep; navStep = (ms) => {
  const me = N, p = prev;
  if (me && me.on && !me.done && me.track && p) {
    if (acc2 <= 30 && M(me.track.at(-1), [p.lat, p.lng]) >= 14) { me.track.push([p.lat, p.lng]); if (me.track.length > 4000) me.track = thin(me.track, 5); }
    const end = M([me.to.lat, me.to.lng], [p.lat, p.lng]), slow = (ms || 0) < 0.7, now = Date.now();
    // “ainda não cheguei”: só volta a concluir depois de se mexer
    if (me.wait && ((me.wait.at && M(me.wait.at, [p.lat, p.lng]) > 60) || now - me.wait.t > 18e4)) { me.wait = null; me.hold = false; }
    if (me.hold) { if (watchRoads()) roadStep(ms); paintNav(); drawNav(); placeBub(); return; }
    me.still = slow ? me.still || now : 0;
    // parou perto, mas não em cima: na dúvida, pergunta
    if (me.still && now - me.still > 20000 && end < 150 && !me.wait && !bub && isFull()) { navSay('Você chegou?'); showBub('duvida', 'Você chegou?', '', [['cheguei', '✓ Cheguei', 1], ['nao', 'Ainda não']], 0); }
    else if (bub && bub.kind === 'duvida' && !slow && ms > 2.5) hideBub();
  }
  f(ms); placeBub();
}; }
{ const f = paintNav; paintNav = () => { f(); placeBub(); }; }
{ let bound = false; const hook = () => { if (!bound && map) { bound = true; map.on('move zoom resize', placeBub); } }; const f = drawNav; drawNav = (x) => { f(x); hook(); placeBub(); }; }
setInterval(() => { if (N && N.on && !N.done && prev && N.still) navStep(speedNow); }, 6000); // parado, o GPS manda poucas leituras

// ---- na próxima vez: o caminho da pessoa, refeito por ruas permitidas ----
async function mineRoute(p, from, to) {
  let s = p.shape; if (M(s[0], [from.lat, from.lng]) >= 300) { let k = 0, b = 1e9; s.forEach((q, i) => { const d = M(q, [from.lat, from.lng]); if (d < b) { b = d; k = i; } }); s = s.slice(k); }
  const L0 = lenOf(s); if (L0 < 250) return null;
  const P = each(s, 60), n0 = Math.min(8, Math.max(2, Math.round(L0 / 450))), viaOf = (n) => Array.from({ length: n }, (_, i) => P[Math.round((i + 1) * (P.length - 1) / (n + 1))]).map((q) => ({ lat: +q[0].toFixed(6), lon: +q[1].toFixed(6), type: 'through', radius: 25 }));
  // menos pontos na segunda tentativa: um ponto caído do outro lado da avenida faria dar uma volta à toa
  for (const cost of [...new Set([p.cost, 'motor_scooter', 'motorcycle', 'bicycle'])].filter((c) => c && c !== 'pedestrian')) for (const n of [...new Set([n0, Math.max(2, n0 >> 1)])]) {
    try {
      const body = { locations: [{ lat: from.lat, lon: from.lng }, ...viaOf(n), { lat: to.lat, lon: to.lng }], costing: cost, units: 'kilometers', language: 'pt-BR' }; if (COSTS[cost]) body.costing_options = { [cost]: COSTS[cost]() };
      const d = await polite(SVC.rota + '?json=' + encodeURIComponent(JSON.stringify(body)), {}, 9000), r = plan(d.trip, cost);
      if (r.hw) break; if (r.m > L0 * 1.12 + 120 || along(s, r.shape, 45) < 0.8) continue;
      if (cost === 'bicycle') { await auditRoute(r); if (r.contra >= 45 || r.unsure) break; }
      return r;
    } catch (e) { if (!noWay(e)) throw e; break; }
  }
  return null;
}
window.withMine = async (me, list) => {
  if (me.mode || !me.from) return list; const L = learnedFor(me.from, me.to).sort((a, b) => !!b.pref - !!a.pref || !!a.low - !!b.low || b.n - a.n || b.t - a.t); if (!L.length) return list;
  const work = (async () => {
    const got = [];
    for (const p of L.slice(0, 2)) { const hit = list.find((r) => !r.hw && !r.mine && alike(r.shape, p.shape) > 0.85); const r = hit || await mineRoute(p, me.from, me.to).catch(() => null); if (!r || got.some((g) => alike(g.shape, r.shape) > 0.9)) continue; r.mine = { n: p.n, pref: !!p.pref, low: !!p.low, id: p.id, s: M(p.shape[0], [me.from.lat, me.from.lng]) < 300 ? p.s : 0 }; got.push(r); }
    if (!got.length) return list; let rest = list.filter((r) => !got.includes(r) && (r.hw || !got.some((g) => alike(g.shape, r.shape) > 0.9)));
    // sempre oferece um caminho novo para testar
    if (rest.filter((r) => !r.hw).length < 1 && got[0].m > 900) try { const q = got[0].shape[Math.floor(got[0].shape.length / 2)]; rest = [...(await getRoutes(me.from, me.to, { one: true, avoid: [{ la: q[0], lo: q[1] }] })).filter((r) => !r.hw && r.m < got[0].m * 1.7 && !got.some((g) => alike(g.shape, r.shape) > 0.85)).slice(0, 1), ...rest]; } catch (e) {}
    return [...got.filter((r) => !r.mine.low), ...rest, ...got.filter((r) => r.mine.low)].slice(0, 4);
  })();
  return Promise.race([work, nap(14000).then(() => list)]);
};
const minsOf = (x) => Math.max(1, Math.round((x.mine && x.mine.s > 60 && x.mine.s < x.s * 2.2 ? (x.mine.s + x.s) / 2 : x.s) / 60));
const tagOf = (me, r) => {
  if (r.mine) return ['⭐', !r.mine.low && (r.mine.pref || r === me.list.find((x) => x.mine)) ? 'Seu caminho' : 'Outro caminho seu', 'Você já fez ' + (r.mine.n === 1 ? '1 vez' : r.mine.n + ' vezes')];
  if (r.hw) return ['🛣️', 'Pela rodovia', 'Só em caso de urgência']; const o = me.list.filter((x) => !x.mine && !x.hw);
  const best = o.reduce((a, b) => (b.s < a.s ? b : a)); if (r === best && me.list.every((x) => !x.mine || minsOf(r) < minsOf(x))) return ['⚡', 'Mais rápido', 'Você ainda não fez este']; return ['✨', r === o[0] ? 'Novo para testar' : 'Outro caminho novo', r.dirt >= 150 ? 'Tem ' + farT(r.dirt) + ' de terra' : r.off >= 120 ? 'Tem trecho de ciclovia' : 'Você ainda não fez este'];
};
window.pickPanel = (me, p, eyes) => {
  if (me.mode || me.rev || !me.list.some((r) => r.mine)) return ''; const r = me.r, need = useOf(r.eq, p), arr = p === null ? null : p - need, empty = p !== null && arr < 1;
  return '<div class="low"><div class="mid"><span></span><div class="rt">' + eyes.join('') + '</div></div><div class="sh">' + odCard(me.to.name, { swap: true }) + '<div class="rtl" role="radiogroup" aria-label="Escolha o caminho">' + me.list.map((x, i) => { const t = tagOf(me, x), mn = minsOf(x); return '<button type="button" role="radio" data-pk="' + i + '" aria-checked="' + (x === r) + '"><em>' + t[0] + '</em><span><b>' + t[1] + '</b><small>' + t[2] + '</small></span><u>' + (mn >= 60 ? Math.floor(mn / 60) + ' h ' + String(mn % 60).padStart(2, '0') : mn + ' min') + '<small>' + num(x.m / 1000, 1) + ' km · 🔋 ~' + Math.max(1, Math.round(useOf(x.eq, p))) + '%</small></u></button>'; }).join('') + '</div>'
    + (r.contra >= 45 ? '<div class="wa">⚠️ <span>Uma rua daqui pode ser contramão. Siga as placas.</span></div>' : '') + (r.hw ? '<div class="wa">🛣️ <span>' + num(r.hw / 1000, 1) + ' km pela rodovia. Confira se a sua scooter pode circular.</span></div>' : '') + (empty ? '<div class="wa">⚠️ <span>A bateria não chega até lá. Carregue antes de sair.</span></div>' : arr !== null && arr < 12 ? '<div class="wa">⚠️ <span>Chega com ~' + Math.round(arr) + '% de bateria. Subida e peso gastam mais.</span></div>' : '')
    + '<div class="rw">' + (p === null ? '<button type="button" class="btn g" data-a="bateria">🔋 Informar</button>' : empty ? '<button type="button" class="btn g" data-a="recarga">🔌 Recarga</button>' : '<button type="button" class="btn g" data-a="sair">Cancelar</button>') + '<button type="button" class="btn w" data-a="iniciar"' + (me.check && !r.hw ? ' disabled' : '') + '>' + (empty ? 'Ir assim mesmo' : r.hw ? 'Ir pela rodovia' : me.check ? 'Conferindo as ruas…' : '▶ Iniciar') + '</button></div><p class="cr">Confira a sinalização: ela vale mais que o mapa.</p></div></div>';
};
nv.addEventListener('click', (e) => { const b = e.target.closest('[data-pk]'); if (!b || !N) return; const me = N; me.k = +b.dataset.pk; me.r = me.list[me.k]; if (!me.r.pts) putAlerts(me.r); auditNow(me); paintNav(); drawNav(true); });
// por voz: “cheguei” e “ainda não cheguei”
{ const f = control; control = (n) => {
  if (N && N.on && /^\W*(ja )?(cheguei|chegamos|estou no lugar|conclui(r|do)?( a rota)?|finaliza(r)? a rota)\W*$/.test(n)) { if (N.done) return 'Isso, você já chegou!'; soon(() => { if ($('ai').open) $('ai').close(); arrive(true); }); return 'Que bom! Vou guardar este caminho.'; }
  if (N && N.on && /^\W*(eu )?(ainda )?nao cheguei( ainda)?\W*$/.test(n)) { soon(() => { if ($('ai').open) $('ai').close(); if (N && N.done) { if (!bub) showBub('auto', '', '', [['nao', '.']], 0); cgb.querySelector('[data-b="nao"]').click(); } }); return 'Certo, continuamos.'; }
  return f(n); }; }
Object.assign(ROT, { mineRoute, setPaths, paths, savePath, learnedFor, alike, changed, showBub });
