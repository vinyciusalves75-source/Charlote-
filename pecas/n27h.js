
// ===== estacionar: tudo no nosso mapa, com a listra vermelha até a scooter =====
{
const far27 = (a, b) => M([a.lat, a.lng], [b.lat, b.lng]);
// sem internet ou bem pertinho: linha reta até ela, melhor que nada
const straight27 = (from, to) => { const shape = [[from.lat, from.lng], [to.lat, to.lng]], m = Math.max(1, far27(from, to)); return { shape, enc: null, cum: [0, m], m, s: m / 1.2, cost: 'pedestrian', hw: 0, eq: 0, legs: [{ a: 0, b: m, s: m / 1.2, e: 0 }], man: [], foot: true, side: '', alerts: [], straight: true }; };
{ const f = getRoutes; getRoutes = async (from, to, o = {}) => { if (o.mode !== 'pedestrian') return f(from, to, o); if (far27(from, to) < 35) return [straight27(from, to)]; try { const l = await f(from, to, o); return l.length && l[0].m < far27(from, to) * 6 + 400 ? l : [straight27(from, to)]; } catch (e) { return [straight27(from, to)]; } }; }
const style27 = () => read('scooters-listra') || 'pontos';
window.listra27 = (L2, pts, lay) => {
  const s = style27(), ln = (c, w, o = {}) => L2.polyline(pts, { color: c, weight: w, interactive: false, lineJoin: 'round', ...o }).addTo(lay);
  if (s === 'pontos') { ln('#fff', 15, { dashArray: '0.1 21', lineCap: 'round' }); ln('#ff1f3d', 10.5, { dashArray: '0.1 21', lineCap: 'round', className: 'fl27a' }); }
  else if (s === 'setas') { ln('#fff', 17); ln('#f0142f', 12); const z = map.getZoom(), P = pts.map((p) => map.project(p, z)); let left = 22; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = a.distanceTo(b); while (left <= d) { const t = left / d; L2.marker(map.unproject(L2.point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t), z), { interactive: false, icon: L2.divIcon({ className: '', iconSize: [0, 0], html: '<i class="sv27" style="transform:translate(-50%,-50%) rotate(' + Math.round(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI) + 'deg)"></i>' }) }).addTo(lay); left += 34; } left -= d; } }
  else { ln('#7f0a1c', 17); ln('#fff', 12.5); ln('#f0142f', 12.5, { dashArray: '15 11', lineCap: 'butt', className: 'fl27b' }); }
  const e = N.r.shape.at(-1), to = [N.to.lat, N.to.lng]; if (M(e, to) > 7) L2.polyline([e, to], { color: '#f0142f', weight: 5, dashArray: '2 9', lineCap: 'round', interactive: false }).addTo(lay);
};
const parkAt = () => { const [lat, lng] = track.park.q.split(',').map(Number); return { name: 'Sua scooter', addr: 'Estacionada · ' + String(track.park.when || '').replace(/:\d\d$/, ''), lat, lng, ic: '🛵' }; };
$('park-open').onclick = () => { if (track.park) startRoute(parkAt(), { mode: 'pedestrian' }); };
$('park-walk').onclick = () => { if (track.park) startRoute(parkAt(), { mode: 'pedestrian', auto: true }); };
// as etiquetas com posição também abrem aqui dentro
{ const f = renderTrack; renderTrack = () => { f(); [...document.querySelectorAll('.tag')].forEach((el, i) => { const t = track.tags[i], m = t && String(t.where).match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/); if (m) el.querySelector('button').onclick = () => startRoute({ name: t.name, addr: 'Etiqueta GPS', lat: +m[1], lng: +m[2], ic: '📍' }, { mode: 'pedestrian' }); }); }; try { renderTrack(); } catch (e) {} }
{ const z = setInterval(() => { if (!map) return; clearInterval(z); map.on('zoomend', () => { if (N && N.r && N.r.foot && style27() === 'setas') drawNav(); }); }, 1500); }

// ---- achou a scooter? pergunta uma vez e confirma sozinha ----
const isPark = () => !!(N && N.on && N.mode === 'pedestrian' && N.to.name === 'Sua scooter'); let hunt = null; const outs27 = () => (typeof au === 'object' && au && Array.isArray(au.outs) ? [...au.outs] : []); // { me, asked, no: hora do “ainda não”, outs }
function found27(how) {
  if (!hunt || hunt.ok) return; hunt.ok = true; const me = hunt.me; clearTimeout(hunt.t); if (track.park) { track.park.ok = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); keep(); try { renderTrack(); } catch (e) {} }
  if (N === me) { me.done = true; if (NAT && NAT.nav) NAT.nav(false); } vibrate27([60, 60, 120]); const t = how === 'som' ? 'Conectei no som da sua scooter. Achamos!' : how === 'andou' ? 'Achamos a scooter! Bom passeio.' : 'Que bom, achamos a sua scooter!'; bubbleSay('✓ ' + t); paintNav(); drawNav(); speak(t); setTimeout(() => { if (N === me) endNav(); paintNav(); }, 7000);
}
const vibrate27 = (p) => { try { navigator.vibrate(p); } catch (e) {} };
function ask27b() { // só voz, sem botão: quem ficou perto dela por alguns segundos achou
  if (!hunt || hunt.ok || hunt.asked) return; hunt.asked = true; vibrate27(80); const me = hunt; navSay('Chegamos na sua scooter. Se ainda não achou, é só me falar.', { p: 2 });
  clearTimeout(me.t); const see = () => { if (hunt !== me || me.ok || !me.asked || !isPark()) return; if (prev && M([prev.lat, prev.lng], [N.to.lat, N.to.lng]) > 38) { me.asked = false; return; } if (ROT.ear && ROT.ear.busy) { me.t = setTimeout(see, 4000); return; } found27('tempo'); }; me.t = setTimeout(see, 14000);
}
function not27() { if (!hunt || hunt.ok) return; clearTimeout(hunt.t); hunt.asked = false; hunt.no = Date.now(); hunt.at = prev ? [prev.lat, prev.lng] : null; const d = prev ? M([prev.lat, prev.lng], [N.to.lat, N.to.lng]) : 0; navSay('Tudo bem, continuo com você. ' + (d > 12 ? 'Ela está a uns ' + farS(d) + '. ' : 'O ponto salvo é bem aqui. ') + 'Olhe em volta: o GPS pode errar alguns metros.', { p: 2 }); }
{ const f = arrive; arrive = (sure) => { if (!isPark()) return f(sure); if (sure === true) return hunt && found27('voz'); if (!prev || M([prev.lat, prev.lng], [N.to.lat, N.to.lng]) > 24) return; if (hunt && !(hunt.no && (Date.now() - hunt.no < 45000))) ask27b(); }; }
{ const f = navStep; navStep = (ms) => {
  if (!isPark()) { if (hunt && (!N || N !== hunt.me)) hunt = null; return f(ms); } if (!hunt || hunt.me !== N) hunt = { me: N, outs: outs27() }; if (hunt.ok) return;
  N.still = 0; f(ms); if (!prev || !N) return; const d = M([prev.lat, prev.lng], [N.to.lat, N.to.lng]);
  if (d < 14 + Math.min(10, (acc2 || 10) / 3) && !hunt.asked && !(hunt.no && Date.now() - hunt.no < 45000)) ask27b();
  if (ms > 3.2 && (hunt.fast = (hunt.fast || 0) + 1) > 4 && (hunt.asked || d < 90)) found27('andou'); else if (ms <= 3.2) hunt.fast = 0;
}; }
// o som da scooter conectou sozinho: ela está ali
setInterval(() => { if (!hunt || hunt.ok || !isPark() || typeof au !== 'object' || !au) return; const l = outs27(); if (l.some((x) => !hunt.outs.includes(x)) && prev && M([prev.lat, prev.lng], [N.to.lat, N.to.lng]) < 60) found27('som'); hunt.outs = l; }, 1500);
// andando a pé não conta km nem gasta a bateria da scooter
{ const f = addMove; addMove = (...a) => { if (N && N.on && N.mode === 'pedestrian' && !(hunt && hunt.ok)) return; return f(...a); }; }
// por voz: “achei”, “encontrei”, “ainda não achei”
{ const f = control; control = (n) => { if (isPark() && hunt && !hunt.ok) { if (/^\W*(nao|ainda nao|nao (achei|encontrei|to vendo|estou vendo)|cade)\b/.test(n)) { not27(); return 'Vamos procurar juntas.'; } if (/^\W*(sim|achei|encontrei|ja (achei|encontrei)|aqui esta|ta aqui|esta aqui|isso|achamos)\b/.test(n)) { setTimeout(() => found27('voz'), 50); return 'Que bom!'; } } return f(n); }; }
{ const f = renderTrack; renderTrack = () => { f(); if (track.park && track.park.ok) $('park-info').textContent = '✓ Você encontrou a scooter às ' + track.park.ok + '. Salve de novo quando estacionar.'; }; try { renderTrack(); } catch (e) {} }
Object.assign(ROT, { hunt: () => hunt, ask27b, found27 });
}
