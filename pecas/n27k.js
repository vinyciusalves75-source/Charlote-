// ===== 2.8.4: a rota olha para que lado a scooter vai, e o celular gasta menos bateria =====
{
const RAD = Math.PI / 180, dif = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180), vec = (a, b) => [(b[1] - a[1]) * 111195 * Math.cos(a[0] * RAD), (b[0] - a[0]) * 111195], rumo = (a, b) => { const [x, y] = vec(a, b); return (Math.atan2(x, y) / RAD + 360) % 360; };
const ponto = (r, at) => { const c = r.cum; if (at <= 0) return r.shape[0]; if (at >= c.at(-1)) return r.shape.at(-1); let i = 1; while (c[i] < at) i++; const k = (at - c[i - 1]) / (c[i] - c[i - 1] || 1), a = r.shape[i - 1], b = r.shape[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const lado = (r, a, b) => { const p = ponto(r, Math.max(0, a)), q = ponto(r, Math.min(r.cum.at(-1), b)); return M(p, q) < 3 ? null : rumo(p, q); };
let mexeu = Date.now(); setInterval(() => { if ((speedNow || 0) > 0.8) mexeu = Date.now(); }, 1000);
const parado = () => Date.now() - mexeu; window.parado27 = parado;

// a scooter está indo para o mesmo lado que a rota?
window.alinha27 = () => { if (!N || N.head === undefined) return true; const d = lado(N.r, N.pos + 2, N.pos + 22); return d === null || dif(N.head, d) < 42; };

// passou da curva ou saiu da rota: percebe em poucos metros, sem esperar se afastar
window.fora27 = (q, r, ms) => {
  const me = N, p = [prev.lat, prev.lng], v = ms || 0, h = me.head, now = Date.now(), S = me.fr27 = me.fr27 || { n: 0, m: 0, last: p, r }; if (S.r !== r) { S.r = r; S.n = 0; S.m = 0; }
  const andou = M(S.last, p); S.last = p; if (h === undefined || v < 1.4 || me.redo) return !!me.redo && S.n > 1;
  const erro = Math.min(30, acc2 || 10);
  // 1) seguiu reto (ou para outro lado) no ponto da curva
  const k = r.man.filter((m) => m.at <= q.at + 6 && q.at - m.at < 60 && m.ic !== 'round').at(-1);
  if (k && k.at > 12) {
    const a = lado(r, k.at - 28, k.at - 4), b = lado(r, k.at + 4, k.at + 30);
    if (a !== null && b !== null && dif(a, b) > 38) {
      const c = ponto(r, k.at), [x, y] = vec(c, p), longe = Math.hypot(x, y), certo = dif(h, b) < Math.max(28, dif(a, b) * 0.45);
      if (!certo && longe > Math.max(15, erro * 0.8 + 6) && q.d > Math.max(8, erro * 0.45) && (longe < 5 || dif(rumo(c, p), b) > 32)) { if (++S.n >= 2) { sair(me); return true; } return true; }
    }
  }
  // 2) no meio do caminho, virou para outro lado ou está voltando
  const d = lado(r, q.at, q.at + 20), torto = d !== null && dif(h, d) > 62 && !r.man.some((m) => Math.abs(m.at - q.at) < 26);
  if (torto && (q.d > Math.max(12, erro * 0.8) || dif(h, d) > 145)) S.m += Math.min(andou, 30); else if (!torto) { S.m = 0; if (S.n && q.d < 8) S.n = 0; }
  if (S.m > (q.d > 20 ? 18 : 38)) { sair(me); return true; }
  return false;
};
const sair = (me) => { me.off = Math.max(me.off || 0, 1); if (window.tira27) tira27(); reroute(); };

// pistas lado a lado (avenida e marginal): se a scooter já está na outra pista, a rota passa a sair dali, sem mandar virar à toa
const distVia = (w, p) => { const kx = 111195 * Math.cos(p[0] * RAD); let b = 1e9; for (let i = 0; i < w.pts.length - 1; i++) { const ax = (w.pts[i][1] - p[1]) * kx, ay = (w.pts[i][0] - p[0]) * 111195, dx = (w.pts[i + 1][1] - w.pts[i][1]) * kx, dy = (w.pts[i + 1][0] - w.pts[i][0]) * 111195, l = dx * dx + dy * dy, t = l ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / l)) : 0, d = Math.hypot(ax + t * dx, ay + t * dy); if (d < b) b = d; } return b; };
const naVia = (w, p) => { const kx = 111195 * Math.cos(p.lat * RAD); let b = 1e9, o = null; for (let i = 0; i < w.pts.length - 1; i++) { const A = w.pts[i], B = w.pts[i + 1], ax = (A[1] - p.lng) * kx, ay = (A[0] - p.lat) * 111195, dx = (B[1] - A[1]) * kx, dy = (B[0] - A[0]) * 111195, l = dx * dx + dy * dy, t = l ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / l)) : 0, d = Math.hypot(ax + t * dx, ay + t * dy); if (d < b) { b = d; o = { lat: A[0] + (B[0] - A[0]) * t, lng: A[1] + (B[1] - A[1]) * t }; } } return b < 25 ? o : null; };
let via27 = null;
{ const f = window.onBR; window.onBR = (L, best, v, now) => { if (f) f(L, best, v, now); try { pista(L, best, v, now); } catch (e) {} }; }
function pista(L, best, v, now) {
  if (best && best.d < 13 && best.axis < 20 && acc2 <= 20 && (!best.w.ow || (best.w.ow > 0 ? best.f < 60 : best.f > 120))) via27 = { w: best.w, t: now }; else if (via27 && now - via27.t > 5000) via27 = null;
  const me = N; if (!me || !me.on || me.done || me.redo || me.mode || !me.r || v < 2 || !via27 || via27.t !== now) return;
  const r = me.r, q = onRoute({ ...r, shape: r.shape.slice(0, Math.min(r.shape.length, me.seg + 60)) }, prev.lat, prev.lng, Math.max(0, me.seg - 3)), rp = ponto(r, q.at), P = me.pi27 = me.pi27 || { n: 0, m: 0, ja: new Map() };
  const outra = distVia(best.w, rp), d = lado(r, q.at, q.at + 20), junto = L.some((x) => x.w !== best.w && x.axis < 28 && distVia(x.w, rp) < 7) || (d !== null && roadsAt({ lat: rp[0], lng: rp[1] }, d, OTHER).some((x) => x.axis < 28 && x.d < 7)); // a outra pista pode ser rua ou ciclovia
  if (q.d < 45 && q.d > best.d + 6 && outra > 7 && junto && d !== null && dif(me.head ?? d, d) < 30) { P.n++; P.m += v * Math.min(3, (now - (P.t || now)) / 1000); } else { P.n = Math.max(0, P.n - 2); if (!P.n) P.m = 0; } P.t = now;
  const J = P.ja.get(best.w); if (P.n >= 5 && P.m >= 24 && (!J || (J.n < 3 && now - J.t > 15000)) && now - calc > 6000) { P.ja.set(best.w, { n: (J ? J.n : 0) + 1, t: now }); P.n = 0; P.m = 0; me.quieto27 = true; reroute({ calado: true }).finally(() => { me.quieto27 = false; }); }
}
// de onde recalcular: o ponto da rua em que a scooter está, e não a rua do lado
window.aqui27 = () => { if (via27 && Date.now() - via27.t < 4000 && prev) { const o = naVia(via27.w, prev); if (o) return o; } return { lat: prev.lat, lng: prev.lng }; };

// aviso de perigo: sai da tela quando já passou ou quando a scooter está parada
const visto = new Map();
window.perto27 = (a) => { const d = a.at - N.pos; if (parado() > 6000) return false; if (d > 30) { visto.delete(a.id); return true; } const t = visto.get(a.id); if (!t) { visto.set(a.id, Date.now()); return true; } return Date.now() - t < 9000; };

// ---- chegou, mas o lugar salvo (Casa, Trabalho) está marcado longe dali: oferece corrigir ----
const salvo = (me) => { if (!me || me.mode) return null; const s = saved(); return ['casa', 'trabalho'].find((k) => s[k] && M([s[k].lat, s[k].lng], [me.to.lat, me.to.lng]) < 30) || null; };
window.raio27 = (me) => (salvo(me) ? 400 : 150);
let muda27 = null; const nomeDe = (k) => (k === 'casa' ? 'Casa' : 'Trabalho');
const corrige = () => { const x = muda27; muda27 = null; if (!x) return ''; const s = saved(); write('scooters-places', { ...s, [x.k]: { ...s[x.k], lat: x.la, lng: x.lo } }); if (navigator.vibrate) navigator.vibrate(30); return 'Pronto! Marquei ' + (x.k === 'casa' ? 'a sua casa' : 'o seu trabalho') + ' aqui.'; };
window.corrige27 = corrige;
{ const f = arrive; arrive = (sure) => { const me = N, k = salvo(me), d = k && prev ? M([me.to.lat, me.to.lng], [prev.lat, prev.lng]) : 0; f(sure);
  if (sure === true && k && d > 60 && acc2 <= 25) { const x = muda27 = { k, la: prev.lat, lo: prev.lng, t: Date.now() };
    const ask2 = () => { if (muda27 !== x || N !== me) return; if (bub) return setTimeout(ask2, 1500); navSay((k === 'casa' ? 'A sua casa está marcada' : 'O seu trabalho está marcado') + ' a ' + farS(d) + ' daqui. Quer que eu corrija para este lugar?', { p: 3, force: true }); showBub('lugar', 'Corrigir o ponto ' + (k === 'casa' ? 'da Casa' : 'do Trabalho') + '?', 'Está marcado a ' + farT(d) + ' daqui.', [['lugsim', '📍 Sim, é aqui', 1], ['lugnao', 'Não']], 40); }; setTimeout(ask2, 1200); } }; }
{ const f = cgb.onclick; cgb.onclick = (e) => { const k = e.target.closest('button')?.dataset.b; if (k !== 'lugsim' && k !== 'lugnao') return f(e); e.stopPropagation(); hideBub(); if (k === 'lugsim') { const t = corrige(); if (t) { bubbleSay(t); navSay(t, { p: 3, force: true }); } } else muda27 = null; paintNav(); }; }
{ const f = ask; ask = async (q, ...z) => { if (muda27 && Date.now() - muda27.t < 90000) { const n = flat(q); if (/^\W*(sim|quero|pode|isso|corrig\w*|claro|e aqui|aham|ok)\b/.test(n) && n.split(' ').length < 7) { hideBub(); return corrige(); } if (/^\W*(nao|deixa)\b/.test(n) && n.split(' ').length < 6) { muda27 = null; hideBub(); return 'Certo, deixei como estava.'; } } return f(q, ...z); }; }

// ---- tempo e bateria com a mesma régua para todos os caminhos: o jeito que a pessoa realmente roda ----
window.media27 = () => { const v = routes.slice(-15).filter((r) => r.moving > 90 && r.m > 400).map((r) => r.m / r.moving).sort((a, b) => a - b); return v.length >= 2 ? Math.min(12.5, Math.max(3.3, v[v.length >> 1])) : 6; };
window.gasto27 = () => (O.m > 3000 && O.e > 0 ? Math.min(2.2, Math.max(0.8, O.e / O.m)) : 1.15);
window.regua27 = (r, cost) => {
  if (cost === 'pedestrian' || !r.legs || !r.legs.length) return; const v = window.media27(), g = window.gasto27(); let s = 0, e = 0;
  for (const l of r.legs) { const m = l.b - l.a, raw = l.s > 0 ? m / l.s : 6, k = Math.min(1.15, Math.max(0.85, raw / 7)) * (m > 900 ? 1.12 : m < 150 ? 0.85 : 1), w = Math.min(topSpeed() / 3.6, v * k); l.s = m / w + 2; l.e = m * g * Math.min(1.12, Math.max(0.92, (22 + 0.42 * w * w) / (22 + 0.42 * v * v))); s += l.s; e += l.e; }
  r.s = s; r.eq = e;
};

// ---- bateria do celular: enfeite não precisa se mexer enquanto a pessoa pilota ou com o celular parado na mesa ----
let toque = Date.now(); for (const k of ['pointerdown', 'touchmove', 'keydown', 'wheel']) addEventListener(k, () => { toque = Date.now(); if (document.body.classList.contains('poupa')) poupa(); }, { passive: true, capture: true });
const poupa = () => { const roda = (speedNow || 0) > 1.4 || !!(N && N.on && !N.done && isFull()); document.body.classList.toggle('poupa', !window.__semPoupar && (roda || Date.now() - toque > 20000)); };
setInterval(poupa, 1500);

// ---- chuva: a previsão erra a hora e o bairro; o que a pessoa vê vale mais ----
let viu27 = null; const visto27 = () => (viu27 && Date.now() - viu27.t < 90 * 6e4 ? viu27 : null);
const chance1 = () => +(((weather && weather.hours) || [])[0] || [])[1] || 0;
window.molha27 = () => { const v = visto27(); if (v) return v.sim; return !!weather && (weather.rain >= 0.5 || (weather.rain > 0 && chance1() >= 40)); };
window.chuva27 = () => { const v = visto27(), min = v && Math.max(1, Math.round((Date.now() - v.t) / 6e4)); if (v) return (v.sim ? 'sim' : 'não') + ', a pessoa está no local e confirmou há ' + min + ' min (isso vale mais que a previsão)'; if (!weather) return 'não sei'; if (molha27()) return 'provavelmente sim, pela previsão da cidade'; return weather.rain > 0 ? 'a previsão marca chuvisco, mas com chance baixa: não afirme que está chovendo, diga que talvez tenha chuvisco' : 'não'; };
{ const f = ask; ask = async (q, ...z) => { const n = flat(q); if (!/\?/.test(q) && !/^\W*(e )?(em )?(onde|quais?|quando|sera|vai|se)\b/.test(n)) { if (/\b(nao (esta|ta|estava|tem)( mais)? (chovendo|chuva)|nao chove|parou de chover|sem chuva|chuva (parou|passou))\b/.test(n)) viu27 = { sim: false, t: Date.now() }; else if (/\b((esta|ta|comecou a|comecando a) (chovendo|chover)|chovendo (aqui|muito|forte|agora))\b/.test(n)) viu27 = { sim: true, t: Date.now() }; } return f(q, ...z); }; }
Object.assign(ROT, { chuva27 });

// ---- na ciclovia (scooter, patinete e bicicleta elétrica): no máximo 32 km/h ----
let cN = 0, cT = 0, cD = 0;
window.ciclo32 = (p, head, v, now, best) => {
  if ((read('scooters-tipo') || 'auto') !== 'auto') return false;
  const o = roadsAt(p, head, OTHER).find((x) => x.w.hw === 'cycleway' && x.axis < 28 && x.d < 7), na = !!o && (!best || o.d + 2 < best.d) && (acc2 || 99) <= 15; cD = na ? cD + 1 : 0; if (cD < 3) { cN = 0; return na; }
  if (v * 3.6 > 34) cN++; else cN = 0; if (cfg27.lim && cN >= 3 && now - cT > 60000) { cT = now; navSay('Na ciclovia, o máximo é 32 por hora. Reduza um pouco.', { p: 2, ttl: 8000 }); } return true;
};
{ const f = window.onBR; window.onBR = (L, best, v, now) => { f(L, best, v, now); try { ciclo32(prev, N && N.head !== undefined ? N.head : rumo([trail.at(-3)?.lat ?? prev.lat, trail.at(-3)?.lng ?? prev.lng], [prev.lat, prev.lng]), v, now, best); } catch (e) {} }; }
Object.assign(ROT, { ciclo32 });
}
