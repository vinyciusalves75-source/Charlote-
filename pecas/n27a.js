
// ===== 2.7 =====
{
const C27 = { alto: 2, mao: false, lim: true, lom: true, nome: true, sco: false, ...(read('scooters-mapas') || {}) };
const save27 = () => write('scooters-mapas', C27);
window.cfg27 = C27;

// ---- 1. fila de fala: o caminho vem primeiro, nada corta uma frase no meio e nenhuma curva fica para trás ----
const NOW = 0, SOON = 1, HAZ = 2, INFO = 3, ANS = 4;
let line27 = [], cur27 = null, other27 = 0, busy27 = false, lastCue = '', clips = new Map(), log27 = [];
const lenOf27 = (t) => 0.5 + String(t).length / 14.5;
const txt27 = (x) => (typeof x.t === 'function' ? x.t() : x.t);
// segundos até a próxima fala de curva
const dueIn = () => { if (!N || !N.on || N.done || !N.r || N.redo) return 1e9; const m = nextMan(N.pos); if (!m) return 1e9; const v = Math.max(2.5, speedNow || 0), d = m.at - N.pos, k = m.at + ':'; if (N.said.has(k + 'n')) return 1e9; const z = zones(v), g = !N.said.has(k + 'm') && d > z.mid ? d - z.mid : d - z.near; return Math.max(0, g / v); };
const zones = (v) => ({ near: Math.max(42, v * 6.5), mid: Math.max(300, v * 20) });
const boost27 = () => { const v = speedNow || 0; return Math.min(2, C27.alto + (v > 6 ? 0.35 : 0)); };
const setGain = () => { if (NAT && NAT.ganho) NAT.ganho(Math.round(1000 + boost27() * 800)); };
const clipOf = (t) => { t = clean(t); if (!fishOk || !wantsFish() || musicOn() || !navigator.onLine) return null; let c = clips.get(t); if (!c) { c = { url: null }; c.p = voiceOf(t).then((u) => { c.url = u; return u; }); c.p.catch(() => { clips.delete(t); }); clips.set(t, c); if (clips.size > 14) { const [k, o] = clips.entries().next().value; clips.delete(k); if (o.url) URL.revokeObjectURL(o.url); } } return c; };
window.preVoice = (t) => { clipOf(t); };
async function out27(x, t) { // devolve true quando a frase saiu inteira
  setGain(); if (foneLive || foneTry) await foneOff();
  hush(); const id = sayId, say2 = clean(t); duck(true);
  const guard = nap((lenOf27(say2) * 2 + 7) * 1000).then(() => 'tempo'); let r;
  try {
    const c = clipOf(t); let url = c && c.url;
    // sem tempo de esperar a voz natural: usa a do celular, que sai na hora
    if (c && !url) url = await Promise.race([c.p.catch(() => null), nap(x.p === NOW ? 650 : x.p === SOON ? 1500 : 5000).then(() => null)]);
    if (id !== sayId) return false;
    if (url) {
      const a = player = new Audio(url), end = new Promise((ok, no) => { a.addEventListener('ended', ok); a.addEventListener('error', no); }); end.catch(() => {});
      try { await louder(a); if (id !== sayId) return false; await a.play(); r = await Promise.race([end, guard]); } catch (e) { if (id !== sayId) return false; player = null; r = await Promise.race([phoneSpeak(say2), guard]); }
    } else r = await Promise.race([phoneSpeak(say2), guard]);
    return id === sayId && r !== 'tempo';
  } catch (e) { return false; } finally { if (id === sayId) player = null; duck(false); }
}
async function pump27() {
  if (busy27) return; busy27 = true;
  try {
    for (;;) {
      line27 = line27.filter((x) => (!x.ok || x.ok()) && Date.now() - x.at < x.ttl); if (!line27.length) break;
      line27.sort((a, b) => a.p - b.p || a.at - b.at); const x = line27[0], t = txt27(x);
      if (!t) { line27.shift(); continue; }
      // um aviso só começa se der para terminar antes da próxima curva
      if (x.p >= HAZ && dueIn() < lenOf27(t) + 0.6 && dueIn() < 30) { await nap(300); if (x.p === HAZ && x.hot && x.hot()) { /* perigo colado: não espera */ } else continue; }
      if (other27 && x.p !== NOW && Date.now() - x.at < 15000) { await nap(200); continue; }
      line27.shift(); cur27 = x; lastSaid = Date.now(); bubbleSay(t); if (x.p <= SOON) lastCue = t; paintNav();
      if (navMute && !x.force) { if (x.done) x.done(true); cur27 = null; continue; }
      const held = !busy; if (held) { busy = true; if (rec) rec.abort(); } const lv = LV, hot2 = lv && lv.state === 'hear'; if (hot2 && lv.stop) { lv.muted = true; lv.stop(); }
      const whole = await out27(x, t); log27.push([Date.now(), x.p, whole, t]); if (log27.length > 80) log27.shift();
      if (hot2 && LV === lv) lv.muted = false; if (held) { busy = false; } cur27 = null; lastSaid = Date.now();
      if (x.done) x.done(whole); if (!whole && x.p !== INFO && !x.again && (!x.ok || x.ok())) line27.push({ ...x, again: true, at: Date.now() });
    }
  } finally { busy27 = false; cur27 = null; if (!busy) listen(); }
}
navSay = (t, o = {}) => {
  const x = { t, p: INFO, ttl: 14000, ...o, at: Date.now() }, k = typeof t === 'string' ? t : o.key;
  if (k && line27.some((y) => (typeof y.t === 'string' ? y.t : y.key) === k)) return Promise.resolve(); if (cur27 && k && (cur27.key || cur27.t) === k) return Promise.resolve();
  if (k && !o.again && x.p === INFO && log27.some((l) => l[2] && l[3] === k && Date.now() - l[0] < 25000)) return Promise.resolve();
  line27.push(x);
  // a curva é agora e ela está falando outra coisa: a curva passa na frente
  if (x.p === NOW && ((cur27 && cur27.p > SOON) || (!cur27 && other27))) hush();
  pump27(); return Promise.resolve();
};
{ const f = speak; speak = async (t) => { if (N && N.on && !N.done && isFull()) return new Promise((ok) => { const w = setTimeout(ok, 60000), L = pieces(t); if (!L.length) return ok(); L.forEach((y, i) => { clipOf(y); line27.push({ t: y, p: ANS, ttl: 50000, at: Date.now() + i / 100, force: true, done: () => { if (i === L.length - 1) { clearTimeout(w); ok(); } } }); }); pump27(); }); other27++; setGain(); try { return await f(t); } finally { other27--; } }; }
{ const f = beginNav; beginNav = () => { line27 = []; f(); if (N && N.on && N.r) { const m = nextMan(0); if (m) N.said.add(m.at + ':l'); } if (N && N.on && NAT) { const v = au && au.vol; if (typeof v === 'number' && v < 45) setTimeout(() => navSay('O volume do celular está baixo. Aumente para me ouvir melhor.', { p: INFO }), 6000); } }; }
{ const f = endNav; endNav = (q) => { if (!q || (N && !N.done)) line27 = []; return f(q); }; }
// chamada a cada leitura do GPS: antes da curva, na hora e, se sobrar reta, quanto falta
window.turnCue = (m, v, r) => {
  const d = m.at - N.pos, z = zones(v), k = m.at + ':', me = N, live = () => N === me && N.r === r && N.on && !N.done, mark = (s) => N.said.add(k + s), had = (s) => N.said.has(k + s);
  const x = r.man.find((y) => y.at > m.at + 4), full = () => cue(m, null).slice(0, -1) + (x && x.at - m.at < 90 ? ' e, logo depois, ' + x.pt : '') + '.';
  if (d <= z.near) { if (!had('n')) { mark('n'); mark('m'); mark('l'); navSay(full, { p: NOW, key: k + 'n', ttl: 9000, ok: () => live() && m.at - N.pos > -14, done: (w) => { if (w) (me.told = me.told || new Set()).add(k); } }); if (x) preCue(x); } return; }
  if (d <= z.mid) { if (!had('m') && d > z.near + v * 4.5) { mark('m'); mark('l'); clipOf(full()); navSay(() => cue(m, Math.max(20, m.at - N.pos)), { p: SOON, key: k + 'm', ttl: 12000, ok: () => live() && m.at - N.pos > z.near + v * 2 }); } return; }
  if (!had('l') && d > z.mid + v * 9 && N.pos > 12) { mark('l'); navSay(() => 'Siga em frente por ' + farS(m.at - N.pos) + '.', { p: INFO, key: k + 'l', ttl: 9000, ok: live }); }
};
// se o GPS pulou e uma curva passou sem ser falada, fala o que vem agora
window.passCue = (r) => { if (!N.told) N.told = new Set(); for (const m of r.man) { if (m.at > N.pos + 4) break; const k = m.at + ':'; if (N.said.has(k + 'n') || N.said.has(k + 'x') || m.at < 6) continue; N.said.add(k + 'x'); N.lost27 = (N.lost27 || 0) + 1; } };

// ---- 2. ruas: o aviso de contramão é opcional e ela aprende as ruas de mão dupla ----
const TWO = 'scooters-mao', two27 = () => read(TWO) || {}; let twoC = two27(), told27 = new Map(), ag = null;
// rodovia e pista duplicada têm sentido único de cada lado: ela nunca aprende mão dupla nelas
const isBR = (w) => /^(motorway|trunk)/.test(w.hw || ''), sense = (x) => (x.w.ow > 0 ? x.f : 180 - x.f), isDual = (w, p, h) => { const L = roadsAt(p, h), me = L.find((x) => x.w.id === w.id); return !!me && L.some((x) => x.w !== me.w && x.w.ow && x.w.hw === me.w.hw && x.axis < 25 && x.d < 38 && Math.abs(sense(x) - sense(me)) > 130); }, noTwo = (w, p) => { if (isBR(w)) return true; let b = 1e9, k = 0; w.pts.forEach((q, j) => { const d = M(q, [p.lat, p.lng]); if (d < b) { b = d; k = j; } }); const i = Math.min(k, w.pts.length - 2); return [i, Math.max(0, i - 1)].some((j) => isDual(w, p, hdg(w.pts[j], w.pts[j + 1]))); };
const noPlate = () => (read('scooters-tipo') || 'auto') === 'auto'; window.brTxt = () => (noPlate() ? 'Scooter sem placa não pode andar nela.' : 'Só com acostamento ou faixa própria.');
let brN = 0, brT = 0, brSaid = 0; // andando na pista da rodovia, e não na marginal ao lado
window.onBR = (L, best, v, now) => { const w = best && best.w, yes = w && isBR(w) && !/_link$/.test(w.hw) && v > 2 && acc2 <= 14 && best.d < 9 && !L.some((x) => x.w !== w && !isBR(x.w) && x.axis < 35 && x.d < best.d + 14); if (!yes) { if (now - brT > 6000) brN = 0; return; } brN++; brT = now; if (brN < 6 || now - brSaid < 6e5) return; brSaid = now; navSay('Atenção: parece que você está na rodovia. ' + brTxt() + ' Saia com segurança assim que der.', { p: 2, ttl: 9000, force: true }); };
const isTwo = (id) => (twoC[id] || {}).n >= 3; window.isTwo27 = isTwo;
const setTwo = (id, n) => { twoC[id] = { n, t: Date.now() }; const ks = Object.keys(twoC); if (ks.length > 500) for (const k of ks.sort((a, b) => twoC[a].t - twoC[b].t).slice(0, 80)) delete twoC[k]; write(TWO, twoC); if (n >= 3 && ROADS.has(+id)) ROADS.get(+id).ow = 0; };
{ const f = addRoads; addRoads = (els) => { f(els); for (const e of els) { const w = ROADS.get(e.id); if (w && w.ow && isTwo(w.id) && !isBR(w)) w.ow = 0; } }; }
// andando contra a seta do mapa: guarda onde e há quanto tempo, para a rota seguir em frente
window.against27 = (w, v, now, head) => {
  if (noTwo(w, prev, head)) { ag = null; return; }
  if (!ag || now - ag.t > 9000) ag = { m: 0, at: now, ids: new Set() }; ag.m += v * Math.min(3, ag.t ? (now - ag.t) / 1000 : 1); ag.t = now; ag.w = w; ag.head = head;
  if (!ag.ids.has(w.id) && ag.m > 40) { ag.ids.add(w.id); const o = twoC[w.id] || { n: 0, t: 0 }; if (now - o.t > 6e5) setTwo(w.id, o.n + 1); }
};
const going27 = () => ag && Date.now() - ag.t < 25000 && ag.m > 60;
window.maoSay = (w, now) => { if (!C27.mao) return false; const k = w.name || w.id; if (now - (told27.get(k) || 0) < 6e5) return false; told27.set(k, now); return true; };
const learnTwo = () => { const ids = new Set(ag && Date.now() - ag.t < 3e5 ? ag.ids : []); if (prev && ag && ag.w) ids.add(ag.w.id); if (!ids.size && prev) { const b = roadsAt(prev, 0).filter((x) => x.d < 14 && x.w.ow)[0]; if (b) ids.add(b.w.id); } const no = [...ids].filter((id) => ROADS.has(+id) && noTwo(ROADS.get(+id), prev, ag ? ag.head : 0)); no.forEach((id) => ids.delete(id)); if (!ids.size && no.length) return -1; for (const id of ids) setTwo(id, 99); wrong = null; paintNav(); return ids.size; };
// a partir da próxima esquina à frente, em vez de mandar voltar
const hdg = (a, b) => (Math.atan2((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 180 / Math.PI + 360) % 360, dif = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180), key27 = (p) => p[0].toFixed(6) + ',' + p[1].toFixed(6);
function aheadOf(p, w, head, max = 1100) {
  const at = new Map(); for (const y of ROADS.values()) for (const q of y.pts) { const k = key27(q); if (!at.has(k)) at.set(k, new Set()); at.get(k).add(y); }
  const pre = [[p.lat, p.lng]], out = []; let L0 = 0, h = head, way = w, seen = new Set(), first = true;
  for (let hop = 0; hop < 14 && way && L0 < max; hop++) {
    seen.add(way.id); let pts = way.pts, i = 0; const me = pre.at(-1);
    if (first) { let b = 1e9; pts.forEach((q, j) => { const n = pts[j + 1] || pts[j - 1], dir = pts[j + 1] ? hdg(q, n) : hdg(n, q), d = M(q, me); if (d < b) { b = d; i = j; } }); const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)]; if (dif(hdg(a, c), h) > 90) { pts = [...pts].reverse(); i = pts.length - 1 - i; } while (i < pts.length && (M(pts[i], me) < 8 || dif(hdg(me, pts[i]), h) > 80)) i++; first = false; }
    else { if (key27(pts.at(-1)) === key27(me)) pts = [...pts].reverse(); i = pts.findIndex((q) => key27(q) === key27(me)) + 1; }
    for (; i < pts.length && L0 < max; i++) { const a = pre.at(-1), q = pts[i]; L0 += M(a, q); h = hdg(a, q); pre.push(q); const side = [...(at.get(key27(q)) || [])].some((y) => y !== way && !seen.has(y.id) && !y.shut && y.pts.length > 1 && (() => { const j = y.pts.findIndex((z) => key27(z) === key27(q)), n = y.pts[j + 1] || y.pts[j - 1], g = hdg(q, n); return dif(g, h) > 32 && dif(g, h) < 150; })()); if (side && L0 > 45) out.push({ n: pre.length, m: L0, h }); }
    const e = pre.at(-1), nx = [...(at.get(key27(e)) || [])].filter((y) => !seen.has(y.id) && !isBR(y)).map((y) => { const f = key27(y.pts[0]) === key27(e) ? y.pts[1] : key27(y.pts.at(-1)) === key27(e) ? y.pts.at(-2) : null; return f ? [dif(hdg(e, f), h), y] : null; }).filter((x) => x && x[0] < 32).sort((a, b) => a[0] - b[0])[0]; way = nx ? nx[1] : null;
  }
  return { pre, out };
}
function glue27(pre, L0, h, r) { // emenda o trecho em frente com a rota que sai da esquina
  const cum = [0]; for (let i = 1; i < pre.length; i++) cum.push(cum[i - 1] + M(pre[i - 1], pre[i])); const m0 = cum.at(-1), v = Math.max(4, r.m / Math.max(1, r.s)), eq = r.eq / Math.max(1, r.m) * m0;
  let k = 1; while (k < r.shape.length - 1 && r.cum[k] < 12) k++; const t = (hdg(r.shape[0], r.shape[k]) - h + 540) % 360 - 180, st = '', man = r.man.filter((x) => x.at > 10).map((x) => ({ ...x, at: x.at + m0 }));
  if (Math.abs(t) > 32) { const q = r.shape[Math.min(k, r.shape.length - 1)], n = roadsAt({ lat: q[0], lng: q[1] }, hdg(r.shape[0], q)).find((y) => y.axis < 25 && y.d < 15 && y.w.name), nm = n ? n.w.name : ''; man.unshift({ at: m0, ic: t > 0 ? 'right' : 'left', pt: 'vire à ' + (t > 0 ? 'direita' : 'esquerda') + (nm ? ' ' + naRua(nm) : ''), st: nm }); }
  return { ...r, enc: null, shape: [...pre, ...r.shape.slice(1)], cum: [...cum, ...r.cum.slice(1).map((x) => x + m0)], m: r.m + m0, s: r.s + m0 / v, eq: r.eq + eq, legs: [{ a: 0, b: m0, s: m0 / v, e: eq }, ...r.legs.map((l) => ({ ...l, a: l.a + m0, b: l.b + m0 }))], man, contra: 0, off: r.off || 0, dirt: r.dirt || 0, ahead: true, alerts: [], pts: undefined };
}
window.ahead27 = async (me, here, opt) => {
  const base = () => getRoutes(here, me.to, opt); if (me.mode || !going27() || !ag.w) return base();
  let l = [], err = null; try { l = await base(); } catch (e) { err = e; }
  try {
    const { pre, out } = aheadOf(prev, ag.w, ag.head), v = Math.max(3, speedNow || 0), can = out.filter((o) => o.m > 50 + v * 5).slice(0, 2); let best = null;
    for (const o of can) { const q = pre[o.n - 1], r = (await getRoutes({ lat: q[0], lng: q[1] }, me.to, { ...opt, heading: undefined, one: true, cost: me.r.cost }))[0]; if (!r) continue; const back = r.shape.filter((z, i) => r.cum[i] < o.m + 60).filter((z) => M(z, [prev.lat, prev.lng]) < 30).length; if (back) continue; if (!best || o.m + r.m < best.t - 40) best = { t: o.m + r.m, o, r }; }
    if (best && (!l.length || (me.tries || 0) > 1 || best.t < l[0].m * 1.7 + 900)) { if (best.r.cost === 'bicycle' && best.r.contra === undefined) await Promise.race([auditRoute(best.r), nap(5000)]).catch(() => {}); if (!(best.r.contra >= 45)) return [glue27(pre.slice(0, best.o.n), best.o.m, best.o.h, best.r), ...l]; }
  } catch (e) {}
  if (!l.length) throw err || new Error('rota'); return l;
};
