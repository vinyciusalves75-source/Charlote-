
// ===== segurança em primeiro lugar: a 1ª opção é sempre o caminho mais seguro, conferido rua por rua =====
{
// peso de cada metro: rua calma vale 1; avenida, mais; rodovia, muito mais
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
async function grade27(r) {
  if (r.sf || r.foot || !r.enc) return r.sf || null;
  const d = await trace(r, r.cost, SEEN), o = cost27(d.edges || []); if (o.m < r.m * 0.9) return null;
  for (const t of r.man) o.risk += t.ic === 'left' ? 60 : 20; // virar à esquerda cruza o trânsito
  o.risk0 = o.risk; r.sf = o; if (o.br > 120) r.hw = Math.max(r.hw || 0, Math.round(o.br)); return o;
}
const risk27 = (r) => {
  if (!r.sf) return 1e8 + r.s; let k = r.sf.risk0 * (1 - 0.4 * Math.min(1, (r.sf.ciclo || 0) / (r.sf.m || 1))); for (const a of people()) if (HIT[a.k] && onRoute(r, a.la, a.lo).d < 25) k += HIT[a.k] * (a.f || a.ok > 1 ? 1 : 0.5);
  return k + (r.contra >= 45 ? 1e7 : 0) + (r.contra === undefined || r.cost !== 'bicycle' ? 0 : (r.off || 0) * 12) + (r.doubt || r.unsure ? 400 + k * 0.4 : 0);
};
const same27 = (a, b) => Math.abs(a.m - b.m) < 60 && [0.25, 0.5, 0.75].every((f) => onRoute(a, ...b.shape[Math.floor((b.shape.length - 1) * f)]).d < 25);
const uniq27 = (l) => l.filter((r, i) => !l.slice(0, i).some((q) => same27(q, r)));
async function calm27(from, to, o = {}) { const l = await routeBy('bicycle', from, to, { ...o, calm: true }); l.forEach((r) => { r.calm = true; }); return l; }
// caminho que procura as ciclovias e ciclofaixas da cidade
async function ciclo27(from, to, o = {}) { if (!noPlate27()) return []; const l = await routeBy('bicycle', from, to, { ...o, ciclo: true }); l.forEach((r) => { r.calm = true; }); return l; }
async function rank27(me) {
  const key = me.rev ? 'rkV' : 'rkI', A = me.rev ? me.to : me.from, B = me.rev ? me.from : me.to, l0 = me.list, r0 = me.r; if (me[key] || !A) return; me[key] = 1; me.check = true; paintNav();
  const live = () => N === me && !me.on && me.list === l0; let all = l0.slice(), done = false;
  const work = (async () => {
    const extra = Promise.all([ciclo27(A, B).catch(() => []), calm27(A, B).catch(() => [])]).then((x) => [...x[0].slice(0, 2), ...x[1]]), first = Promise.allSettled(all.map(grade27)); const add = (await extra).filter((r) => r.m < all[0].m * 2 + 1500); all = uniq27([...all, ...add]).slice(0, 8); await first; if (!live()) return;
    await Promise.allSettled(all.filter((r) => !r.sf).map(grade27));
    // o primeiro da fila só fica em primeiro depois de conferida a mão de cada rua
    for (let i = 0; i < 5 && live(); i++) { all.sort((a, b) => risk27(a) - risk27(b)); const t = all[0]; if (t.cost !== 'bicycle' || t.contra !== undefined || t.unsure) break; await auditRoute(t); }
    // tem que sobrar pelo menos uma outra escolha já conferida
    { const o = all.slice(1); if (live() && !o.some((r) => !r.hw && (r.cost !== 'bicycle' || r.contra !== undefined))) { const b = o.find((r) => r.cost === 'bicycle' && r.contra === undefined); if (b) await auditRoute(b); } }
  })().catch(() => {});
  await Promise.race([work, nap(20000)]); done = true; if (!live()) { if (me[key] === 1) me[key] = 0; if (N === me && (me.on || (me.rev ? 'rkV' : 'rkI') === key)) me.check = false; return; }
  all.sort((a, b) => risk27(a) - risk27(b)); const top = all[0], sure = !!(top.sf && !(top.contra >= 45) && !top.hw && !(top.cost === 'bicycle' && top.contra === undefined));
  // as outras escolhas: a mais rápida e as de sempre, sem rua na contramão; rodovia por último
  const rest = all.slice(1).filter((r) => !(r.contra >= 45) && !(r.cost === 'bicycle' && (r.contra === undefined || r.off >= 120 || (r.sf && r.sf.off >= 120)))), ok1 = rest.filter((r) => !r.hw).sort((a, b) => !!b.mine - !!a.mine || a.s - b.s).slice(0, 3), br = rest.filter((r) => r.hw).sort((a, b) => a.hw - b.hw).slice(0, 1);
  me.safe = sure ? top : null; me.blind = !top.sf; me.list = [top, ...ok1, ...br].slice(0, 4); me.check = false;
  if (!me.picked || !me.list.includes(r0)) { me.k = 0; me.r = top; } else me.k = me.list.indexOf(r0);
  if (!me.r.pts) putAlerts(me.r); paintNav(); drawNav(true);
}
// já andando: se o caminho novo pega rodovia, procura outro na hora
async function ride27(me) {
  const r = me.r; if (!r || r.foot || r.sf || !r.enc) return; const o = await grade27(r).catch(() => null); if (!o || !(o.br > 120) || N !== me || me.r !== r || !prev) return;
  if (r.wanted) return; const here = { lat: prev.lat, lng: prev.lng };
  try { const l = (await calm27(here, me.to, { one: true, ...(N.head === undefined ? {} : { heading: N.head }) })).slice(0, 1); await Promise.allSettled(l.map(grade27)); const c = l[0]; if (c && c.sf && !c.hw) { await auditRoute(c); if (N === me && me.r === r && !(c.contra >= 45) && !(c.off >= 120)) { Object.assign(me, { r: c, list: [c, r], k: 0, pos: 0, seg: 0, off: 0, said: new Set() }); putAlerts(c); drawNav(); paintNav(); navSay('Troquei por um caminho sem rodovia.', { p: 2 }); return; } } } catch (e) {}
  if (N === me && me.r === r) navSay('Atenção: este caminho tem um trecho de rodovia. ' + brTxt(), { p: 2 });
}
{ const f = auditNow; auditNow = async (me) => {
  if (!me || !me.r || me.mode || me.r.foot) return f(me);
  if (!me.on && !me[me.rev ? 'rkV' : 'rkI']) return rank27(me);
  await f(me); if (me.on && N === me) ride27(me); }; }
nv.addEventListener('click', (e) => { if (N && e.target.closest('[data-pk],[data-a="outra"]')) N.picked = true; }, true);
{ const f = beginNav; beginNav = () => { if (N && N.r && N.r.hw) N.r.wanted = true; return f(); }; }
const temCiclo = (r) => !!(r.sf && r.sf.ciclo >= 300 && r.sf.ciclo >= r.m * 0.12 && !(r.sf.dirt >= 150)); window.temCiclo27 = temCiclo;
window.why27 = (r) => (r.contra >= 45 ? 'Uma rua pode ser contramão' : temCiclo(r) ? farT(r.sf.ciclo).replace(/^./, (x) => x.toUpperCase()) + ' de ciclovia ou ciclofaixa' : r.dirt >= 150 || (r.sf && r.sf.dirt >= 150) ? 'Tem ' + farT(r.dirt || r.sf.dirt) + ' de terra' : r.sf && r.sf.fast >= 300 ? 'Tem ' + farT(r.sf.fast) + ' de avenida rápida' : r.off >= 120 ? 'Tem trecho de trilha ou passagem' : r.sf ? (r.sf.ave > r.m * 0.35 ? 'Por ruas e avenidas comuns' : 'Só por ruas mais calmas') : 'Ruas não conferidas');
window.tag27 = (me, r) => {
  const done = r.mine ? ' · você já fez ' + (r.mine.n === 1 ? '1 vez' : r.mine.n + ' vezes') : '';
  if (r.hw) return ['🛣️', 'Passa por rodovia', (read('scooters-tipo') || 'auto') === 'auto' ? 'Proibido para scooter sem placa' : 'Só com acostamento'];
  if (r === me.safe) return [temCiclo(r) ? '🚲' : '🛡️', r.mine ? 'Mais seguro, o seu caminho' : temCiclo(r) ? 'Mais seguro, pela ciclovia' : 'Mais seguro', why27(r) + done];
  if (r.mine) return ['⭐', 'Seu caminho', why27(r) + done];
  if (me.check) return ['🔎', 'Conferindo…', 'Vendo rua por rua'];
  return r === me.list.filter((x) => !x.hw).reduce((a, b) => (b.s < a.s ? b : a)) ? ['⚡', 'Mais rápido', why27(r)] : ['✨', 'Outro caminho', why27(r)];
};
{ const f = beginNav; beginNav = () => { f(); const me = N; if (me && me.on && me.r && temCiclo(me.r)) setTimeout(() => { if (N === me && !me.done) navSay('Este caminho usa ciclovia. Vá até 32 por hora no máximo e dê a vez para quem está a pé e de bicicleta.', { p: 3, ttl: 30000 }); }, 9000); }; }
Object.assign(ROT, { ciclo27, cost27, grade27, risk27, rank27, ride27 });
}
