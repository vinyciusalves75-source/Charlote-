
// ===== 2.5: a Charlote conhece a rotina, a bateria e o bolso do usuário =====
const ROT = {};
{
const DAY = 864e5, median = (l) => { const s = [...l].sort((a, b) => a - b), k = s.length >> 1; return s.length ? (s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2) : 0; };
const minOf = (t) => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); }, hhmm = (m) => { const k = Math.round(m / 5) * 5; return Math.floor(k / 60) % 24 + 'h' + (k % 60 ? String(k % 60).padStart(2, '0') : ''); };
const keyDay = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const brl = (v) => 'R$ ' + num(v, 2), kmT = (m) => num(m / 1000, m < 9950 ? 1 : 0) + ' km', DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// ---- lugares e horários que se repetem ----
const ends = (r) => (r.pts && r.pts.length > 1 ? [r.pts[0], r.pts.at(-1)] : null), close2 = (a, b, m) => M([a[0], a[1]], [b[0], b[1]]) < m;
const spot = (p) => { const s = saved(); for (const [k, t] of [['casa', 'casa'], ['trabalho', 'trabalho']]) if (p && s[k] && close2(p, [s[k].lat, s[k].lng], 350)) return t; return ''; };
const seen = () => { const from = Math.max(Date.now() - 56 * DAY, read('scooters-rot0') || 0); return routes.filter((r) => r.start >= from && r.m >= 300).sort((a, b) => a.start - b.start); };
function habitsOf(list, today = +DAY0()) {
  const G = [];
  for (const r of list) {
    const e = ends(r), t = minOf(r.start), g = G.find((x) => Math.abs(median(x.t) - t) <= 60 && (e && x.e ? close2(e[0], x.e[0], 350) && close2(e[1], x.e[1], 350) : !e === !x.e && Math.abs(r.m - median(x.m)) < Math.max(400, median(x.m) * 0.25)));
    const it = g || { t: [], m: [], q: [], days: new Set(), e }; if (!g) G.push(it);
    it.t.push(t); it.m.push(r.m); it.q.push(r.e || r.m); it.days.add(+DAY0(new Date(r.start)));
  }
  return G.map((g) => {
    const days = [...g.days].sort((a, b) => a - b), first = new Date(days[0]), did = Array(7).fill(0), could = Array(7).fill(0);
    for (const d of days) did[new Date(d).getDay()]++;
    // o dia de hoje só conta se o passeio já aconteceu
    for (let d = first; +d <= today; d = DAY0(d, 1)) if (+d < today || g.days.has(today)) could[d.getDay()]++;
    const rate = (from, to) => { let a = 0, b = 0; for (let i = from; i <= to; i++) { a += did[i % 7]; b += could[i % 7]; } return [a, b]; }, [wa, wb] = rate(1, 5);
    const on = (w) => (did[w] >= 3 && did[w] / could[w] >= 0.6) || (w > 0 && w < 6 && wa >= 3 && wa / wb >= 0.5 && (could[w] < 2 || did[w] > 0));
    const week = [0, 1, 2, 3, 4, 5, 6].filter(on);
    return { t: median(g.t), m: median(g.m), q: median(g.q), n: days.length, week, last: days.at(-1), a: g.e ? spot(g.e[0]) : '', b: g.e ? spot(g.e[1]) : '' };
  }).filter((g) => g.week.length && today - g.last <= 14 * DAY).sort((a, b) => a.t - b.t);
}
const habits = () => habitsOf(seen());
const weekText = (w) => (w.length === 7 ? 'todo dia' : w.join() === '1,2,3,4,5' ? 'de segunda a sexta' : w.join() === '0,6' ? 'no fim de semana' : w.length === 1 ? (w[0] === 0 || w[0] === 6 ? 'aos ' : 'às ') + DIAS[w[0]] + 's' + (w[0] === 0 || w[0] === 6 ? '' : '-feiras') : w.map((x) => DIAS[x].slice(0, 3)).join(', '));
const wayText = (g) => (g.a && g.b ? (g.a === 'casa' ? 'De casa' : 'Do ' + g.a) + ' para ' + (g.b === 'casa' ? 'casa' : 'o ' + g.b) : g.b ? 'Para ' + (g.b === 'casa' ? 'casa' : 'o ' + g.b) : g.a ? 'Saindo ' + (g.a === 'casa' ? 'de casa' : 'do ' + g.a) : g.t < 720 ? 'Passeio da manhã' : g.t < 1080 ? 'Passeio da tarde' : 'Passeio da noite');
const plan2 = (d) => habits().filter((g) => g.week.includes(d.getDay()));
// o que ainda falta rodar hoje e o que vem amanhã
function forecast(now = new Date()) {
  const done = seen().filter((r) => r.start >= +DAY0(now)), t = now.getHours() * 60 + now.getMinutes();
  const today = plan2(DAY0(now)).filter((g) => g.t > t - 20 && !done.some((r) => Math.abs(minOf(r.start) - g.t) <= 60 && Math.abs(r.m - g.m) < g.m * 0.4 + 400)), next = plan2(DAY0(now, 1));
  const sum = (l, k) => l.reduce((a, g) => a + g[k], 0), u = usage(), p = level();
  const f = { today, next, km0: sum(today, 'm'), km1: sum(next, 'm'), pct: p };
  if (p !== null) { f.night = drain(p, sum(today, 'q') / 1000, u); f.after = drain(f.night, sum(next, 'q') / 1000, u); f.use1 = f.night - f.after; f.need1 = 100 - drain(100, sum(next, 'q') / 1000, u); }
  return f;
}
const SAFE = 20;
function chargeTip(f = forecast()) {
  if (f.pct === null || !(f.today.length || f.next.length)) return null;
  if (f.today.length && f.night < 10) return { k: 'carga', icon: '🔌', title: 'Carregue antes de sair', text: 'Hoje você ainda costuma rodar uns ' + kmT(f.km0) + ', e a scooter está com ' + Math.round(f.pct) + '%. Pode não dar.' };
  if (f.next.length && f.after < SAFE) return { k: 'carga', icon: '🔌', title: 'Carregue hoje à noite', text: 'Amanhã você costuma rodar uns ' + kmT(f.km1) + ' a partir das ' + hhmm(f.next[0].t) + '. Isso gasta uns ' + Math.round(f.need1) + '%, e a scooter ' + (f.today.length ? 'deve terminar o dia com ' : 'está com ') + Math.round(f.night) + '%.' };
  return null;
}
// ---- chuva na hora de sair ou de voltar ----
const rainAt = (d, h) => { const x = weather && (weather.h48 || []).find((y) => y.data === keyDay(d) && y.h === h); return x ? x.chuva_pct : null; };
function rains(now = new Date()) {
  const out = [], t = now.getHours() * 60 + now.getMinutes();
  for (const k of [0, 1]) {
    const d = DAY0(now, k), l = k ? plan2(d) : forecast(now).today;
    l.forEach((g, i) => {
      if (!k && g.t < t) return;
      const h = Math.floor(g.t / 60), p = rainAt(d, h); if (p === null || p < 50) return;
      const alt = [h - 1, h + 1, h - 2, h + 2].filter((x) => x >= 5 && x <= 23 && (k || x * 60 > t)).map((x) => [x, rainAt(d, x)]).find((x) => x[1] !== null && x[1] < 35);
      out.push({ k: 'chuva', d, g, p, day: k, back: l.length > 1 && i === l.length - 1, alt, icon: '🌧️', title: 'Chuva ' + (l.length > 1 && i === l.length - 1 ? 'na sua volta' : 'na hora de sair'), text: p + '% de chance de chuva ' + (k ? 'amanhã ' : 'hoje ') + 'às ' + h + 'h' + (l.length > 1 && i === l.length - 1 ? ', na hora em que você costuma voltar.' : ', na hora em que você costuma sair.') + (alt ? ' Às ' + alt[0] + 'h a chance cai para ' + alt[1] + '%.' : ' Leve capa e reduza a velocidade.') });
    });
  }
  return out;
}

// ---- economia ----
const CARS = { moto: ['uma moto a gasolina', 35], carro: ['um carro', 10] };
const eco = () => ({ gas: 6.45, vs: 'moto', carga: 1.2, ...(read('scooters-eco') || {}) });
const gain = (r, o = eco()) => Math.max(0, r.m / 1000 / CARS[o.vs][1] * o.gas - (r.spent || 0) / 100 * o.carga);
const gains = (l) => l.reduce((a, r) => a + gain(r), 0);
function ecoAnswer(n) {
  if (!/\b(economiz\w*|economia|poupei|poupou|poupando)\b/.test(n) || /bateria|como|dica/.test(n)) return null;
  const q = rangeOf(n) || rangeOf('mes'), l = rides().filter((r) => r.start >= q.from && r.start < q.to);
  if (!l.length) return q.label + ' ainda não há passeio gravado.';
  return q.label + ' você economizou cerca de ' + brl(gains(l)) + ' em ' + kmT(l.reduce((a, r) => a + r.m, 0)) + ', comparado com ' + CARS[eco().vs][0] + '. É uma estimativa.';
}

// ---- manutenção por km e por tempo ----
const CARE = [['pneu', '🛞', 'Calibrar os pneus', 150, 7], ['freio', '🛑', 'Freios e pastilhas', 500, 30], ['paraf', '🔩', 'Parafusos e guidão', 500, 30], ['revisao', '🧰', 'Revisão completa', 1500, 180]];
const care = () => { const s = read('scooters-manut') || {}; let nw = false; for (const c of CARE) if (!s[c[0]]) { s[c[0]] = { m: O.m, t: Date.now(), init: 1 }; nw = true; } if (nw) write('scooters-manut', s); return s; };
function careList() {
  const s = care();
  return CARE.map(([k, icon, name, km, days]) => {
    const x = s[k], dm2 = Math.max(0, O.m - x.m) / 1000, dd = Math.max(0, (Date.now() - x.t) / DAY), part = Math.max(dm2 / km, dd / days);
    return { k, icon, name, part, due: part >= 1, soon: part >= 0.85, base: x.t, init: !!x.init, km: dm2, days: dd, left: part >= 1 ? 'Está na hora' : dm2 / km > dd / days ? 'Faltam ' + kmT((km - dm2) * 1000) : 'Faltam ' + (Math.ceil(days - dd) === 1 ? '1 dia' : Math.ceil(days - dd) + ' dias') };
  });
}
const careDone = (k) => { const s = care(), old = s[k]; s[k] = { m: O.m, t: Date.now() }; write('scooters-manut', s); refresh(); return old; };
function careAnswer(n) {
  const did = /\b(calibrei|enchi|troquei|apertei|ajustei|regulei|fiz|revisei|terminei)\b/.test(n) && !/\?|\bquando\b|gast|\bkm\b/.test(n) ? (/pneu/.test(n) && /calibr|enchi/.test(n) ? 'pneu' : /freio|pastilha/.test(n) ? 'freio' : /parafus|guidao/.test(n) ? 'paraf' : /revisao/.test(n) ? 'revisao' : '') : '';
  if (did) { careDone(did); return 'Anotei: ' + CARE.find((c) => c[0] === did)[2].toLowerCase() + ' em dia. Eu aviso quando chegar a próxima vez.'; }
  if (!/\b(minha manutencao|manutencao (esta |ta )?em dia|proxima (manutencao|revisao|calibragem)|(quando|falta\w*|hora de).*(calibr\w*|revis\w*|manutenc\w*))\b/.test(n)) return null;
  const l = careList(), due = l.filter((x) => x.due); if (/calibr|pneu/.test(n)) { const x = l[0]; return 'Calibragem: ' + x.left.toLowerCase() + '. ' + (x.init ? 'Você ainda não me contou quando calibrou: diga “calibrei os pneus” ou toque em Fiz.' : 'A última que você marcou foi em ' + dm(x.base) + '.'); }
  if (/revis/.test(n)) { const x = l[3]; return 'Revisão completa: ' + x.left.toLowerCase() + '. O prazo do manual da sua scooter vale mais que o meu.'; }
  return (due.length ? 'Está na hora de: ' + due.map((x) => x.name.toLowerCase()).join(', ') + '. ' : 'Está tudo em dia, pelo que você me contou. ') + l.filter((x) => !x.due).map((x) => x.name + ': ' + x.left.toLowerCase()).join('. ') + '.';
}

// ---- bateria: guarda o quanto acertou e aprende também com a leitura do painel ----
const precis = () => (read('scooters-prec') || []).slice(-6), miss = () => { const l = precis(); return l.length ? l.reduce((a, x) => a + Math.abs(x.p - x.r), 0) / l.length : null; };
{ const f = setBase; setBase = (pct) => {
  const c = charge(); if (c.mode === 'manual' && pct <= c.from && (O.m - B.m0) >= 1000) write('scooters-prec', [...(read('scooters-prec') || []), { t: Date.now(), p: Math.round(c.left), r: pct }].slice(-20));
  f(pct); refresh(); }; }
{ const f = finishTrip; let busy2 = false; finishTrip = () => {
  if (busy2) return; busy2 = true;
  try {
    const c = charge(), now = readAuto();
    if (c.mode === 'auto' && T.bat !== null && T.bat - now >= 3 && T.e >= 1000) { calib = [...calib, { drop: T.bat - now, km: T.e / 1000, hi: T.bat, lo: now }].slice(-12); write('scooters-calib', calib); }
    const m = T.d; f(); if (m >= 300) { endOf = routes.at(-1); setTimeout(showEnd, 400); } refresh();
  } finally { busy2 = false; }
}; }
$('trip-save').onclick = () => finishTrip();

// ---- conselhos, do mais urgente para o menos ----
function tips() {
  const out = [], f = forecast(), c = chargeTip(f), r = rains(), due = careList().filter((x) => x.due);
  if (r.length) out.push(r[0]); if (c) out.push(c); if (r[1]) out.push(r[1]);
  if (due.length) out.push({ k: 'manut', icon: due[0].icon, title: 'Manutenção', text: (due.length === 1 ? 'Está na hora: ' + due[0].name.toLowerCase() + '.' : due.length + ' itens estão na hora: ' + due.map((x) => x.name.toLowerCase()).join(', ') + '.') });
  if (!c && f.pct !== null && f.next.length) out.push({ k: 'ok', icon: '✅', title: 'Bateria tranquila', text: 'Amanhã você costuma rodar uns ' + kmT(f.km1) + '. Com ' + Math.round(f.night) + '% dá com folga.' });
  if (f.pct === null && f.next.length) out.push({ k: 'semcarga', icon: '🔋', title: 'Quanto a scooter marca?', text: 'Amanhã você costuma rodar uns ' + kmT(f.km1) + '. Me diga a bateria e eu vejo se dá.' });
  return out;
}
const learned = () => { const h = habits(), n = new Set(seen().map((r) => +DAY0(new Date(r.start)))).size; return { h, n }; };

// ---- telas ----
const mk = (id, title, cls = '') => { const d = document.createElement('dialog'); d.id = id; d.className = 'sheet r25 ' + cls; d.setAttribute('aria-label', title); d.innerHTML = '<div class="trip-head"><h2>' + title + '</h2><button type="button" class="x" data-a="x" aria-label="Fechar">✕</button></div><div class="bd"></div>'; document.body.append(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-a="x"]')) d.close(); }); return d; };
const box = (icon, title, text, cls = '', extra = '') => '<div class="tp ' + cls + '"><em aria-hidden="true">' + icon + '</em><div><b>' + esc(title) + '</b><p>' + esc(text) + '</p>' + extra + '</div></div>';
const rot = mk('rot', 'Sua rotina'), fim = mk('fim', 'Passeio salvo'), sos = mk('sos', 'Precisa de ajuda?');
let forget = false;
function paintRot() {
  const { h, n } = learned(), f = forecast(), t = tips(), m = rangeOf('mes'), l = rides().filter((r) => r.start >= m.from), er = miss(), o = eco(), u = usage();
  const bar = f.pct !== null && f.next.length ? '<div class="bb"><i style="width:' + Math.round(f.after) + '%"></i><u style="width:' + Math.round(f.use1) + '%"></u></div><div class="bl"><span>Hoje à noite <b>' + Math.round(f.night) + '%</b></span><span>Amanhã, depois de rodar <b>' + Math.round(f.after) + '%</b></span></div>' : '';
  rot.querySelector('.bd').innerHTML =
    (t.length ? t.map((x) => box(x.icon, x.title, x.text, x.k)).join('') : h.length ? box('😌', 'Tudo tranquilo', 'Não vejo nada para você resolver agora.', 'ok') : box('🌱', 'Estou aprendendo com você', n ? 'Já vi ' + (n === 1 ? '1 dia' : n + ' dias') + ' de passeio. Quando um caminho se repetir em 3 dias, eu começo a prever.' : 'Rode normalmente. Quando um caminho se repetir em 3 dias, eu começo a prever.', 'ok'))
    + (h.length ? '<h3>O que eu aprendi</h3><div class="ls">' + h.slice(0, 6).map((g) => '<div><em>' + (g.t < 720 ? '🌅' : g.t < 1080 ? '☀️' : '🌙') + '</em><span><b>' + wayText(g) + '</b><small>' + weekText(g.week) + ', perto das ' + hhmm(g.t) + '</small></span><strong>' + kmT(g.m) + '</strong></div>').join('') + '</div>' : '')
    + (bar ? '<h3>Bateria até amanhã</h3><div class="cd">' + bar + '</div>' : '')
    + '<h3>Bateria sob medida</h3><div class="cd"><div class="two"><div><b>' + (er === null ? '—' : '±' + num(er, 0) + '%') + '</b><small>meu erro médio</small></div><div><b>~' + Math.round(reach(100, u)) + ' km</b><small>por carga na sua scooter</small></div></div><p>' + (u.n ? 'Já me ajustei ' + u.n + (u.n === 1 ? ' vez' : ' vezes') + '. ' : '') + 'Diga quanto a scooter marca depois de rodar, e eu acerto a conta.</p><button type="button" data-a="bat">🔋 Informar bateria</button></div>'
    + '<h3>Economia no mês</h3><div class="cd"><div class="two"><div><b class="g">' + brl(gains(l)) + '</b><small>economizados</small></div><div><b>' + kmT(l.reduce((a, r) => a + r.m, 0)) + '</b><small>rodados</small></div></div>'
    + '<div class="sg" role="group" aria-label="Comparar com">' + Object.entries({ moto: 'Moto a gasolina', carro: 'Carro' }).map(([k, x]) => '<button type="button" data-vs="' + k + '" aria-pressed="' + (o.vs === k) + '">' + x + '</button>').join('') + '</div>'
    + '<label class="fd"><span>Gasolina, por litro</span><input id="e-gas" inputmode="decimal" value="' + num(o.gas, 2) + '"></label><label class="fd"><span>Uma carga completa custa</span><input id="e-carga" inputmode="decimal" value="' + num(o.carga, 2) + '"></label><p>Estimativa em reais: ' + CARS[o.vs][0] + ' fazendo ' + CARS[o.vs][1] + ' km por litro. Ajuste os valores da sua cidade.</p></div>'
    + '<button type="button" class="ln" data-a="manut">🧰 Manutenção<span>' + (careList().some((x) => x.due) ? 'está na hora' : 'em dia') + ' ›</span></button>'
    + '<button type="button" class="ln" data-a="mem">💡 O que eu sei sobre você<span>ver e apagar ›</span></button><p class="nt">A sua rotina fica guardada neste celular. Em perguntas livres, só um resumo vai para a IA, sem endereços.</p><button type="button" class="qt" data-a="esquecer">' + (forget ? 'Toque de novo para confirmar' : 'Esquecer o que aprendeu') + '</button>';
}
const openRot = () => { forget = false; paintRot(); if (!rot.open) rot.showModal(); getWeather().then(() => { if (rot.open && !rot.contains(document.activeElement?.closest?.('input'))) paintRot(); }); };
rot.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
  if (b.dataset.vs) { write('scooters-eco', { ...eco(), vs: b.dataset.vs }); paintRot(); }
  else if (a === 'bat') { rot.close(); if ($('ai').open) $('ai').close(); go('home'); openBatt(); }
  else if (a === 'manut') { rot.close(); if ($('ai').open) $('ai').close(); openCare(); }
  else if (a === 'mem') { rot.close(); openMem(); }
  else if (a === 'esquecer') { if (forget) { write('scooters-rot0', Date.now()); forget = false; refresh(); } else forget = true; paintRot(); }
});
rot.addEventListener('change', (e) => { const k = { 'e-gas': 'gas', 'e-carga': 'carga' }[e.target.id], v = toNum(e.target.value); if (k) { if (v > 0 && v < 100) write('scooters-eco', { ...eco(), [k]: v }); paintRot(); } });

// ---- resumo do passeio ----
let endOf = null, seenEnd = null, guess = 0, told2 = '';
function paintEnd() {
  const r = endOf, m = rangeOf('mes'), l = rides().filter((x) => x.start >= m.from), c = charge(), can = c.mode === 'manual' && (O.m - B.m0) >= 1000;
  fim.querySelector('.bd').innerHTML = '<p class="big">' + (r.m >= 950 ? 'Você rodou ' + kmT(r.m) + '!' : 'Passeio curtinho de ' + Math.round(r.m / 10) * 10 + ' m.') + '</p><small class="wh">' + wd(r.start) + ', das ' + hm(r.start) + ' às ' + hm(r.end) + '</small>'
    + '<div class="four2"><div><b>' + mins(r.moving) + '</b><small>em movimento</small></div><div><b>' + num(r.moving ? r.m / r.moving * 3.6 : 0) + ' km/h</b><small>média</small></div><div><b>' + (r.spent === null ? '—' : '~' + Math.round(r.spent) + '%') + '</b><small>de bateria</small></div><div><b class="g">' + brl(gain(r)) + '</b><small>economizados</small></div></div>'
    + (told2 ? '<div class="cd ok2">' + esc(told2) + '</div>' : can ? '<div class="cd"><b class="qq">Quanto a scooter marca agora?</b><div class="stp"><button type="button" data-s="-1" aria-label="Menos">−</button><output>' + guess + '%</output><button type="button" data-s="1" aria-label="Mais">+</button></div><button type="button" class="go" data-a="certo">Confirmar</button><p>Pelas minhas contas são ' + Math.round(c.left) + '%. Sua resposta deixa a próxima previsão mais certa.</p></div>' : c.mode === 'none' ? '<div class="cd"><p>Me diga a bateria da scooter, e eu passo a calcular o gasto de cada passeio.</p><button type="button" class="go" data-a="bat">🔋 Informar bateria</button></div>' : '')
    + '<div class="mt"><span>Neste mês</span><b>' + kmT(l.reduce((a, x) => a + x.m, 0)) + ' · ' + brl(gains(l)) + ' economizados</b></div>';
}
function showEnd() {
  if (!endOf || endOf === seenEnd) return; if (Date.now() - endOf.end > 12 * 36e5) { endOf = null; return; }
  if (document.hidden || !$('gate').hidden || document.querySelector('dialog[open]') || N || speedNow > 1.5) return;
  const c = charge(); guess = c.left === null ? 0 : Math.round(c.left); told2 = ''; seenEnd = endOf; paintEnd(); fim.showModal();
}
setInterval(() => { if (endOf && !fim.open) showEnd(); }, 5000);
fim.addEventListener('close', () => { if (endOf === seenEnd) endOf = null; });
fim.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.s) { guess = Math.min(Math.round(B.pct), Math.max(0, guess + +b.dataset.s)); fim.querySelector('output').textContent = guess + '%'; }
  else if (b.dataset.a === 'certo') { const p = Math.round(charge().left), d = Math.abs(p - guess); setBase(guess); told2 = d <= 1 ? '🎯 Acertei! Previ ' + p + '% e deu ' + guess + '%.' : '✓ Anotei. Previ ' + p + '% e deu ' + guess + '%. A próxima conta já usa isso.'; paintEnd(); }
  else if (b.dataset.a === 'bat') { fim.close(); openBatt(); }
});

// ---- manutenção, dentro do Checklist ----
const cbox = document.createElement('div'); cbox.id = 'care'; $('t-check').append(cbox);
let undo = null;
function paintCare() {
  cbox.innerHTML = '<h3 class="st">Manutenção por km</h3>' + careList().map((x) => '<div class="mcr' + (x.due ? ' due' : x.soon ? ' soon' : '') + '"><em>' + x.icon + '</em><div><b>' + x.name + '</b><small>' + (undo && undo.k === x.k ? 'Anotado agora' : x.left + (x.init ? ' · contando desde ' + dm(x.base) : ' · feito em ' + dm(x.base))) + '</small><span class="pb"><i style="width:' + Math.min(100, Math.round(x.part * 100)) + '%"></i></span></div><button type="button" data-k="' + x.k + '">' + (undo && undo.k === x.k ? 'Desfazer' : '✓ Fiz') + '</button></div>').join('')
    + '<button type="button" class="of">📍 Ver oficinas perto de mim</button><p class="note">Os prazos são sugestões minhas. O manual da sua scooter vale mais.</p>';
}
function openCare() { go('check'); paintCare(); cbox.scrollIntoView({ block: 'start' }); }
cbox.onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.className === 'of') { $('ai').open || $('ai').showModal(); ask('oficina de scooter perto de mim'); return; }
  if (undo && undo.k === b.dataset.k) { const s = care(); s[undo.k] = undo.old; write('scooters-manut', s); undo = null; refresh(); return; }
  undo = { k: b.dataset.k, old: care()[b.dataset.k] }; const me = undo; careDone(b.dataset.k); setTimeout(() => { if (undo === me) { undo = null; paintCare(); } }, 8000);
};

// ---- pedido de ajuda: prepara tudo, e a pessoa confirma ----
const contact = () => read('scooters-sos'), intl = (t) => { let d = String(t).replace(/\D/g, '').replace(/^0+/, ''); if (d.length === 10 || d.length === 11) d = '55' + d; return d.length >= 12 && d.length <= 15 ? d : ''; };
let at2 = null, edit = false, sosErr = '';
const sosText = () => 'Preciso de ajuda com a minha scooter.' + (at2 ? ' Estou aqui: https://maps.google.com/?q=' + at2.lat.toFixed(5) + ',' + at2.lng.toFixed(5) + ' (posição das ' + hm(at2.t) + ')' : '');
function paintSos() {
  const c = contact(), t = c ? intl(c.tel) : '', m = encodeURIComponent(sosText());
  sos.querySelector('.bd').innerHTML = (edit ? '' : '<p class="nt">Alguém se machucou? Ligue primeiro para o 192.</p><div class="em"><a href="tel:192">🚑<b>192</b><small>SAMU</small></a><a href="tel:193">🚒<b>193</b><small>Bombeiros</small></a><a href="tel:190">🚓<b>190</b><small>Polícia</small></a></div>')
    + (c && !edit ? '<h3>Avisar ' + esc(c.name) + '</h3><div class="cd"><p class="msg">' + esc(sosText()) + '</p><small class="ps">' + (at2 ? '📍 Sua posição já está na mensagem' : at2 === null ? 'Procurando a sua posição...' : '⚠️ Não achei a sua posição. Ligue o GPS.') + '</small><a class="go" target="_blank" rel="noopener" href="https://wa.me/' + t + '?text=' + m + '">💬 Enviar por WhatsApp</a><div class="tw"><a href="sms:+' + t + '?body=' + m + '">✉️ SMS</a><a href="tel:+' + t + '">📞 Ligar</a></div><p>Nada é enviado sozinho: você confere e toca em enviar. Sem internet, use o SMS.</p></div><button type="button" class="qt" data-a="trocar">Trocar contato</button>'
      : '<h3>' + (edit && c ? 'Trocar contato' : 'Cadastre um contato de confiança') + '</h3><div class="cd"><label class="fd2">Nome<input id="s-n" autocomplete="off" maxlength="40" value="' + esc(edit && c ? c.name : '') + '" placeholder="Ex.: Ana"></label><label class="fd2">Celular com DDD<input id="s-t" type="tel" inputmode="tel" autocomplete="off" maxlength="20" value="' + esc(edit && c ? c.tel : '') + '" placeholder="Ex.: 44 99999-0000"></label>' + (sosErr ? '<p class="er" role="alert">' + sosErr + '</p>' : '') + '<button type="button" class="go" data-a="guardar">Salvar contato</button><p>Fica guardado só neste celular.</p></div>' + (edit && c ? '<button type="button" class="qt" data-a="apagar">Apagar contato</button>' : ''));
}
function openSos(ed = false) {
  edit = ed; sosErr = ''; at2 = null; paintSos(); if (!sos.open) sos.showModal(); if (ed) return;
  hereNow().then((p) => { at2 = { lat: p.lat, lng: p.lng, t: prev && prev.lat === p.lat ? prev.t : Date.now() }; }, () => { at2 = undefined; }).then(() => { if (sos.open && !edit && contact()) paintSos(); });
}
sos.addEventListener('click', (e) => {
  const a = e.target.closest('button')?.dataset.a;
  if (a === 'guardar') { const name = $('s-n').value.trim(), tel = $('s-t').value.trim(); if (!name || !intl(tel)) { sosErr = !name ? 'Escreva o nome.' : 'Confira o número: DDD mais o celular.'; const n = name, t = tel; paintSos(); $('s-n').value = n; $('s-t').value = t; return; } write('scooters-sos', { name, tel }); renderSos(); if (edit) sos.close(); else openSos(); }
  else if (a === 'trocar') { edit = true; paintSos(); } else if (a === 'apagar') { write('scooters-sos', null); renderSos(); sos.close(); }
});
const SOS = /\b(socorro|sos)\b|\b(eu cai|levei um tombo|sofri (um )?acidente|me acidentei|bati (a |de |com a |a minha |com a minha )?scooter|me machuquei|estou machucad[oa]|fui (assaltad|roubad|atropelad)[oa]|roubaram (a )?minha scooter)\b|^\W*((eu )?(preciso|quero) (de )?|me )?ajuda( agora| urgente| por favor)?\W*$|^\W*(e uma |e )?emergencia\W*$|contato de emergencia/;

// linhas novas nas configurações e na página da Charlote
const cfg = document.createElement('div');
cfg.innerHTML = '<h3 class="st">Emergência e rotina</h3><div class="set"><button type="button" class="row" id="sos-row"><span class="grow"><b>Contato de emergência</b><small id="sos-sub"></small></span><span>›</span></button><button type="button" class="row" id="rot-row"><span class="grow"><b>Sua rotina</b><small>Horários, bateria sob medida e economia</small></span><span>›</span></button><button type="button" class="row" id="mem-row"><span class="grow"><b>O que eu sei sobre você</b><small>Nome, gostos e lugares. Veja e apague</small></span><span>›</span></button></div><p class="note">Diga “Charlote, preciso de ajuda” e eu abro a tela de emergência.</p>';
$('ntc').before(cfg); $('sos-row').onclick = () => openSos(true); $('rot-row').onclick = openRot; $('mem-row').onclick = () => openMem();
const renderSos = () => { const c = contact(); $('sos-sub').textContent = c ? c.name + ' · ' + c.tel : 'Cadastrar uma pessoa de confiança'; };
const hr = document.createElement('button'); hr.type = 'button'; hr.id = 'ai-rot'; $('hello-cards').after(hr); hr.onclick = openRot;
function paintHr() { const t = tips()[0], { h, n } = learned(); hr.innerHTML = '<em>' + (t ? t.icon : h.length ? '😌' : '🌱') + '</em><span><b>' + esc(t ? t.title : h.length ? 'Sua rotina' : 'Aprendendo a sua rotina') + '</b><small>' + esc(t ? t.text : h.length ? 'Tudo tranquilo por aqui' : n ? 'Já vi ' + (n === 1 ? '1 dia' : n + ' dias') + ' de passeio' : 'Rode normalmente que eu aprendo') + '</small></span><i>›</i>'; }
{ const f = paintHello; paintHello = () => { f(); paintHr(); }; }

// ---- avisos certos na hora certa, mesmo com o app fechado ----
function notices(now = new Date()) {
  const out = [], t0 = +now, at = (d, h, m = 0) => +new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m), inside = (t) => { const h = new Date(t).getHours(); return h >= ntc.from && h < ntc.to; }, today = DAY0(now), eve = at(today, Math.max(ntc.from, ntc.to - 2));
  const push = (key, t, until, x, screen) => { if (t < t0) t = t0 + 15 * 6e4; if (t >= until || !inside(t)) return; out.push({ key, at: t, until, title: x.icon + ' ' + x.title, text: x.text, screen }); };
  const c = chargeTip(); if (c) push('carga-' + keyDay(today), c.title === 'Carregue antes de sair' ? t0 + 15 * 6e4 : eve, at(today, 23, 59), c, 'rotina');
  if (weather) for (const r of rains(now)) {
    const go2 = at(r.d, 0, 0) + r.g.t * 6e4, soon = go2 - 60 * 6e4, seenAt = ' Vi a previsão às ' + hm(weather.at) + '.';
    // uma hora antes, com previsão recente; senão, antes da primeira saída do dia ou na noite anterior
    const one = at(r.d, 0, 0) + plan2(r.d)[0].t * 6e4 - 60 * 6e4, w = [soon, one, ...(r.day ? [eve + 5 * 6e4] : [])].find((x) => inside(x) && Math.max(x, t0) < go2 && Math.max(x, t0) - weather.at < 14 * 36e5); if (!w) continue;
    push('chuva-' + keyDay(r.d) + '-' + Math.round(r.g.t / 60), w, go2, { ...r, text: r.text.replace(/^(\d+% de chance de chuva )(amanhã|hoje)/, (_, a, b) => a + (r.day && w >= +r.d ? 'hoje' : b)) + seenAt }, 'clima');
  }
  for (const x of careList()) if (x.due) { const d = DAY0(now, now.getHours() < 10 ? 0 : 1); push('manut-' + x.k + '-' + Math.round(x.base / 6e4), at(d, Math.max(10, ntc.from)), at(d, ntc.to) + 6 * DAY, { icon: x.icon, title: x.name, text: x.km >= 1 ? 'Você já rodou ' + kmT(x.km * 1000) + ' desde a última vez. Vamos conferir?' : 'Já faz ' + Math.round(x.days) + ' dias desde a última vez. Vamos conferir?' }, 'manutencao'); }
  const mth = rangeOf('mes'); if (rides().some((r) => r.start >= mth.from)) { const d = new Date(now.getFullYear(), now.getMonth() + 1, 1), name = now.toLocaleDateString('pt-BR', { month: 'long' }); push('mes-' + keyDay(d), at(d, Math.max(9, ntc.from), 30), at(d, ntc.to) + 2 * DAY, { icon: '📊', title: 'Seu resumo de ' + name, text: 'Veja quantos km você rodou e quanto economizou.' }, 'economia'); }
  return out.sort((a, b) => a.at - b.at).slice(0, 12);
}
let rT = 0;
function refresh() { clearTimeout(rT); rT = setTimeout(() => { paintCare(); paintHr(); if (NAT && NAT.smart && !ROT.hold) NAT.smart(JSON.stringify(ntc.on ? notices() : [])); }, 60); }
document.addEventListener('visibilitychange', () => refresh());
{ const f = sendNtc; $('ntc').addEventListener('click', refresh); $('ntc').addEventListener('change', refresh); }
{ const f = getWeather; getWeather = async () => { const w = await f(); refresh(); return w; }; }
Object.assign(SCREENS, { rotina: ['a sua rotina', openRot], manutencao: ['a manutenção', openCare], economia: ['a economia', openRot] });
OPEN.unshift([/\b(minha )?rotina\b/, 'rotina']);
let tipOn = false; $('bubble').addEventListener('click', () => { if (tipOn) { tipOn = false; $('bubble').hidden = true; openRot(); } });
// balão ao abrir o app: um conselho útil no lugar do “oi”, uma vez por dia cada um
setTimeout(async () => {
  await getWeather(); if (document.hidden || !$('gate').hidden || document.querySelector('dialog[open]') || N || speedNow > 1) return;
  const t = tips().find((x) => x.k !== 'ok'), k = t && keyDay(new Date()) + t.k; if (!t || read('scooters-tip') === k) return; write('scooters-tip', k); say(t.icon + ' ' + t.text); clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { $('bubble').hidden = true; tipOn = false; }, 12000); tipOn = true;
}, 9000);

// ---- conversa que lembra do assunto e do lugar ----
const talk = { topic: '', place: null, list: [], t: 0 }, fresh = () => Date.now() - talk.t < 6e5;
const setPlace = (x) => { if (x && typeof x.lat === 'number') { talk.place = { name: x.name || 'esse lugar', addr: x.addr || '', lat: x.lat, lng: x.lng, phone: x.phone || '' }; talk.t = Date.now(); } };
{ const f = startRoute; startRoute = async (to, o) => { setPlace(to); const r = await f(to, o); rainOnWay(); return r; }; }
{ const f = repairs; repairs = async (at) => { const l = await f(at); talk.list = l.slice(0, 6); if (l[0]) setPlace(l[0]); return l; }; }
// chuva prevista para a hora de chegar
function rainOnWay() {
  if (!N || !N.r || N.state !== 'pronta' || !weather || N.on) return;
  const d = new Date(Date.now() + left2(N.r, 0, 's') * 1000), p = rainAt(d, d.getHours()); if (p !== null && p >= 50) bubbleSay('🌧️ ' + p + '% de chance de chuva perto da chegada. Vá com calma e freie antes.');
}
const TOP = [['clima', /\b(clima|tempo|chuv\w*|chov\w*|previsao|temperatura)\b/], ['economia', /\b(economi\w*|poupei)\b/], ['rotas', /\b(rodei|andei|km|rotas?|percursos?|passeios?)\b/]];
const WHEN = /\b(hoje|amanha|ontem|anteontem|semana|mes|ano|sabado|domingo|segunda|terca|quarta|quinta|sexta|fim de semana|noite|tarde|manha|agora|depois|dia \d+|\d+ ?h|as \d+)\b/;
function carryOn(n) {
  if (!fresh()) return null;
  const x = n.match(/^\W*(?:e|mas)\s+(.{2,60}?)\W*$/);
  if (x && talk.topic && WHEN.test(x[1]) && x[1].split(' ').length <= 6 && !TOP.some((k) => k[1].test(x[1])) && !/bateria|pneu|freio|scooter|\bla\b/.test(x[1])) return { say: { clima: 'como vai estar o clima ', rotas: 'quantos km eu rodei ', economia: 'quanto eu economizei ' }[talk.topic] + x[1] };
  const ord = n.match(/\b(primeir|segund|terceir|quart|quint)[oa]\b|\bmais (perto|proxim[oa])\b/);
  if (ord && talk.list.length && /\b(lev[ae]|vamos|ir|rota|quero|navega)\b/.test(n) && !/segunda.feira/.test(n)) { const p = talk.list[ord[1] ? ['primeir', 'segund', 'terceir', 'quart', 'quint'].indexOf(ord[1]) : 0]; if (p) return { go: p }; }
  if (talk.place && /\b(la|ali|nesse lugar|esse lugar|nesse local|nessa oficina|nessa loja)\b/.test(n) && !/\bla (fora|em casa)\b/.test(n) && n.split(/\s+/).length <= 14) {
    if (/carreg|recarg|tomada/.test(n)) return { near: 'recarga' };
    if (/chov|chuv|clima|temperatura/.test(n)) return { say: 'como esta o clima ' + ((n.match(WHEN) || [''])[0] || 'agora') };
    const w = n.replace(/\b(e|la|ali|perto|por|tem|onde|alg\w+|nesse|lugar)\b/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(), c = CATS.find((k) => k[0].test(w)); if (c && /\b(tem|onde|perto)\b/.test(n)) return { near: c, w };
    if (/telefone|ligar|numero/.test(n)) return { tel: true };
    if (/\b(lev[ae]|vamos|ir|rota|chego|chegar|quanto|longe|distancia|da para|da pra|bateria|navega\w*)\b/.test(n)) return { go: talk.place };
  }
  return null;
}
async function nearThere(what, w) {
  const p = talk.place, l = what === 'recarga' ? await (async () => { const [a, b] = await Promise.allSettled([nearby(p, ['["amenity"="charging_station"]'], 10), around25(p, 10).then((q) => q.filter((z) => z.k === 'c'))]); if (a.status === 'rejected' && b.status === 'rejected') throw a.reason; return byKm(p, merge(a.value || [], b.value || [])).map((z) => ({ ...z, name: z.name || 'Ponto de recarga' })); })() : (await byKind(p, Object.assign([...what], { w }), '')).map((z) => ({ ...z, km: kmBetween(p, z) })).sort((a, b) => a.km - b.km);
  const near2 = l.filter((z) => z.km <= 10).slice(0, 3); if (near2.length) talk.list = near2;
  const nm = what === 'recarga' ? 'ponto de recarga' : what[1].toLowerCase();
  return near2.length ? 'Perto de ' + p.name + ' achei: ' + near2.map((z) => z.name + ', a ' + farS(z.km * 1000)).join('; ') + '.' + (what === 'recarga' ? ' A maioria é para carros, então confirme a tomada antes de ir.' : '') + ' Quer que eu leve você no primeiro?' : 'Não achei ' + nm + ' cadastrado perto de ' + p.name + '.' + (what === 'recarga' ? ' Muita scooter carrega em tomada comum: vale perguntar no local.' : '');
}
function smartAsk(n) {
  if (lang === 'en') return null;
  if (n.split(/\s+/).length <= 12 && SOS.test(n) && !/\b(pneu|bateria|como|configur\w*|app|aplicativo)\b/.test(n)) { setTimeout(() => openSos(/contato de emergencia/.test(n)), 300); return /contato de emergencia/.test(n) ? 'Abrindo o seu contato de emergência.' : 'Abri a ajuda. Se alguém se machucou, ligue 192. ' + (contact() ? 'A mensagem para ' + contact().name + ' está pronta, é só enviar.' : 'Você também pode cadastrar um contato de confiança.'); }
  if (/^\W*(sim|quero|pode|isso|vamos|bora|claro)\W*$/.test(n) && fresh() && talk.offer && talk.list[0]) { const p = talk.list[0]; return { go: p }; }
  const x = carryOn(n); if (x) return x;
  if (/\b((preciso|devo|tenho que|e bom|vale a pena) (re)?carregar|carrego (hoje|agora))\b/.test(n) && n.split(/\s+/).length <= 10 && !/onde|quanto tempo/.test(n)) { const c = chargeTip(), f = forecast(); if (c) return c.title + '. ' + c.text; if (f.pct === null) return 'Ainda não sei a carga. Me diga quanto a scooter marca, por exemplo: bateria em 60%.'; if (f.next.length) return 'Não precisa. Amanhã você costuma rodar uns ' + kmT(f.km1) + ', e com ' + Math.round(f.night) + '% dá com folga.'; return f.pct <= 25 ? 'Eu carregaria. A scooter está com ' + Math.round(f.pct) + '%.' : 'A scooter está com ' + Math.round(f.pct) + '%, que dá uns ' + Math.round(reach(f.pct, usage())) + ' km. Ainda não conheço a sua rotina para dizer se chega até amanhã.'; }
  if (/\b(chuva|chover|chove)\b/.test(n) && /\b(volta|voltar|ida|sair|caminho)\b/.test(n) && !WHEN.test(n.replace(/\b(hoje|amanha)\b/g, ''))) return getWeather().then(() => { const day = /amanha/.test(n) ? 1 : /hoje/.test(n) ? 0 : -1, l = habits(); if (!weather) return 'Não consegui ver a previsão agora.'; if (!l.length) return 'Ainda não aprendi os seus horários. ' + weatherText(); const r = rains().find((z) => day < 0 || z.day === day); return r ? r.text : 'Não vejo chuva forte nos horários em que você costuma rodar' + (day === 1 ? ' amanhã.' : day === 0 ? ' hoje.' : ' até amanhã.'); });
  if (/\b(minha rotina|meus horarios|o que voce (aprendeu|sabe) (sobre|de) (mim|minha rotina)|resumo do (dia|mes))\b/.test(n) && !/\babr/.test(n)) { const { h, n: k } = learned(); setTimeout(openRot, 900); return h.length ? 'Aprendi isto: ' + h.slice(0, 3).map((g) => wayText(g).toLowerCase() + ', ' + weekText(g.week) + ', perto das ' + hhmm(g.t) + ', uns ' + kmT(g.m)).join('; ') + '.' : 'Ainda estou aprendendo. ' + (k ? 'Já vi ' + (k === 1 ? '1 dia' : k + ' dias') + ' de passeio.' : 'Rode normalmente que eu vou guardando.'); }
  return ecoAnswer(n) || careAnswer(n);
}
let alias = '';
{ const f = aiMsg; aiMsg = (t, me) => { if (me && alias) { t = alias; alias = ''; } return f(t, me); }; }
{ const f = ask; ask = async (q) => {
  const n = flat(q.replace(NAME, ' ')).trim(); let r = smartAsk(n), out; talk.offer = false;
  if (r && typeof r.then === 'function') { aiMsg(q, true); out = await r; aiMsg(out); }
  else if (r && r.say) { alias = q; out = await ask(r.say); alias = ''; turns = turns.map((x, i) => (i === turns.length - 1 ? { ...x, q: String(q).slice(0, 300) } : x)); talk.t = Date.now(); return out; }
  else if (r && r.go) { const p = r.go; aiMsg(q, true); out = 'Traçando o caminho até ' + p.name + '. Já mostro o tempo e a bateria.'; aiMsg(out); setTimeout(() => { $('ai').close(); startRoute(p); }, 900); }
  else if (r && r.near) { aiMsg(q, true); const w = aiMsg('Procurando...'); try { out = await nearThere(r.near, r.w); talk.offer = /Quer que eu leve/.test(out); } catch (e) { out = 'Não consegui consultar agora. Tente de novo em instantes.'; } w.textContent = out; }
  else if (r && r.tel) { const t = telOf(talk.place.phone || ''); aiMsg(q, true); out = t ? 'O telefone de ' + talk.place.name + ' é ' + talk.place.phone + '.' : 'Não tenho o telefone de ' + talk.place.name + '.'; aiMsg(out); }
  else if (r) { aiMsg(q, true); out = r; aiMsg(out); }
  else out = await f(q);
  const k = TOP.find((z) => z[1].test(n)); if (k) { talk.topic = k[0]; talk.t = Date.now(); } else if (!(r && (r.near || r.go))) { talk.topic = ''; }
  if (talk.place) talk.t = Math.max(talk.t, Date.now() - 3e5);
  const last = turns.at(-1); if (!last || last.a !== String(out).slice(0, 500)) turns = [...turns, { q: String(q).slice(0, 300), a: String(out).slice(0, 500) }].slice(-8);
  return out; }; }
{ const f = $('ai-new').onclick; $('ai-new').onclick = () => { talk.topic = ''; talk.place = null; talk.list = []; f(); }; }
{ const f = aiContext; aiContext = () => { const d = f(), g = habits(), fc = forecast(), m = rangeOf('mes'), l = rides().filter((r) => r.start >= m.from);
  d.rotina_aprendida = g.length ? g.slice(0, 5).map((x) => wayText(x) + ', ' + weekText(x.week) + ', ' + hhmm(x.t) + ', ' + kmT(x.m)) : 'ainda aprendendo';
  if (fc.next.length) d.amanha_previsto = { km: +(fc.km1 / 1000).toFixed(1), saida: hhmm(fc.next[0].t), bateria_depois_pct: fc.pct === null ? null : Math.round(fc.after) };
  d.economia_mes = brl(gains(l)) + ' contra ' + CARS[eco().vs][0]; d.manutencao = careList().map((x) => x.name + ': ' + x.left); if (miss() !== null) d.erro_medio_da_previsao_de_bateria_pct = Math.round(miss());
  if (talk.place && fresh()) d.ultimo_lugar_falado = talk.place.name; return d; }; }
renderSos(); refresh(); BK_NO.push('scooters-sos');
routeDb('readonly', (o) => o.count()).then(() => setTimeout(refresh, 800), () => {});
Object.assign(ROT, { habitsOf, habits, forecast, chargeTip, rains, tips, notices, careList, gain, smartAsk, talk, openRot, openSos, openCare, showEnd, miss, setEnd: (r) => { endOf = r; } });
}
