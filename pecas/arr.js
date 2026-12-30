
// ===== arrastar a Charlote para escolher o destino =====
// só antes de iniciar a rota: andando, ela mostra a posição de verdade
// ela aparece no mapa assim que o app abre; esta posição é só para mostrar, não entra nos km nem na bateria
let seen3 = null; const spot26 = () => prev || seen3;
{ const f = drawRoute; drawRoute = () => { if (prev || !seen3 || T.pts.length) return f(); prev = { ...seen3, t: 0, v: 0 }; try { f(); } finally { prev = null; } }; }
// no mapa pequeno, ela fica longe do botão “Para onde vamos?”, para dar para segurar
const clear26 = () => {
  if (!map || isFull() || N || view === 'br' || !pin) return; const w = map.getSize().x, h = map.getSize().y, p = map.latLngToContainerPoint(pin.getLatLng()), l = T.pts.map((q) => map.latLngToContainerPoint([q[0], q[1]]));
  const wide = l.length ? Math.max(...l.map((q) => q.x)) - Math.min(...l.map((q) => q.x)) : 0, tall = l.length ? Math.max(...l.map((q) => q.y)) - Math.min(...l.map((q) => q.y)) : 0;
  if (wide > w * 0.35 || tall > h * 0.4) return; const X = w * (h < 150 ? 0.82 : 0.52), Y = h * (h < 150 ? 0.7 : h < 220 ? 0.54 : 0.6); if (Math.abs(p.x - X) > 6 || Math.abs(p.y - Y) > 6) map.panBy([p.x - X, p.y - Y], { animate: false });
};
{ const f = drawRoute; drawRoute = () => { f(); clear26(); }; }
const showUp = async () => {
  if (prev || document.hidden || !$('gate').hidden || (seen3 && Date.now() - seen3.at < 6e4)) return;
  try {
    if (NAT ? !NAT.has('loc') || !NAT.gpsOn() : (await navigator.permissions.query({ name: 'geolocation' })).state !== 'granted') return;
    const a = await hereNow(); if (!prev) { seen3 = { ...a, at: Date.now() }; drawRoute(); }
  } catch (e) {}
};
document.addEventListener('visibilitychange', () => setTimeout(showUp, 600)); { let n = 0; const t = setInterval(() => { if (++n > 200 || prev || seen3) clearInterval(t); else showUp(); }, 3000); }
let PK = null; const pkc = document.createElement('div'); pkc.id = 'pk'; pkc.hidden = true; pkc.setAttribute('role', 'status'); $('map-box').append(pkc);
const canPick = (small) => (isFull() || small) && !!map && !!spot26() && !(N && N.on) && !(N && N.state === 'busca') && !sheet && speedNow < 3;
const pickIcon = () => window.L_.divIcon({ className: 'her pk', iconSize: [0, 0], html: '<s></s><u></u><u></u><b class="pin3"><svg viewBox="0 0 86 108"><defs><linearGradient id="pkq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".45" stop-color="#a855f7"/><stop offset="1" stop-color="#ff2d55"/></linearGradient></defs><path d="M43 106C33 88 5 72 5 42a38 38 0 0 1 76 0C81 72 53 88 43 106z" fill="url(#pkq)" stroke="#fff" stroke-width="3"/><path d="M14 30q6-15 19-19" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/></svg><em></em></b>' });
const vibe = (n) => { try { navigator.vibrate(n); } catch (e) {} };
const addrOf = async (la, lo) => {
  const u = new URLSearchParams({ format: 'jsonv2', lat: la.toFixed(5), lon: lo.toFixed(5), zoom: '18', addressdetails: '1', 'accept-language': 'pt-BR' }), d = await polite(SVC.lugar.replace(/search$/, 'reverse') + '?' + u, {}, 9000), a = d.address || {};
  const road = a.road || a.pedestrian || a.footway || a.hamlet || '', near4 = d.lat ? M([+d.lat, +d.lon], [la, lo]) < 60 : true, own = near4 && d.name && d.name !== road ? d.name : '';
  return { name: own || [road, near4 && road ? a.house_number : ''].filter(Boolean).join(', ') || 'Local marcado no mapa', addr: [own ? road : '', a.suburb || a.neighbourhood, a.city || a.town || a.village || a.municipality].filter(Boolean).join(', ') };
};
function pickCard() {
  if (!PK) { pkc.hidden = true; return; }
  const me = PK, f = me.why, d = spot26() ? M([spot26().lat, spot26().lng], me.at) : null, far = d === null ? '' : 'a ' + farT(d) + ' de você';
  pkc.hidden = false;
  pkc.innerHTML = me.moved ? '<div class="pt"><img src="charlote-pin.png" alt=""><div><b>' + (me.name ? esc(me.name) : me.drag ? 'Solte onde você quer ir' : 'Já vou traçar a rota…') + '</b><small>' + esc([me.addr, far].filter(Boolean).join(' · ')) + '</small></div></div><div class="bt"' + (f ? '' : ' hidden') + '><button type="button" data-p="x">Cancelar</button><button type="button" class="y" data-p="ok">' + (f ? '✓ É a' + (f === 'casa' ? ' minha casa' : 'qui que trabalho') : '➤ Ir até aqui') + '</button></div>'
    : '<div class="pt"><img src="charlote-pin.png" alt=""><div><b>' + (f ? 'Onde fica ' + (f === 'casa' ? 'a sua casa?' : 'o seu trabalho?') : 'Para onde eu vou?') + '</b><small>Segure em mim e arraste, ou toque no lugar.</small></div></div><div class="bt"><button type="button" data-p="x">Cancelar</button></div>';
}
function startPick(at, why) {
  if (!map) return; if (PK) endPick(true); hideBub(); const c = at || (spot26() ? [spot26().lat, spot26().lng] : [map.getCenter().lat, map.getCenter().lng]);
  PK = { at: c, why: why || null, moved: false, drag: false, name: '', addr: '', n: 0 }; $('map-box').classList.add('pick');
  PK.line = window.L_.polyline([c, c], { color: '#22d3ee', weight: 4, dashArray: '2 11', interactive: false }).addTo(map);
  PK.real = spot26() ? window.L_.circleMarker([spot26().lat, spot26().lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#2f6bff', fillOpacity: 1, interactive: false }).addTo(map) : null;
  PK.mk = window.L_.marker(c, { interactive: false, zIndexOffset: 2000, icon: pickIcon() }).addTo(map); pickCard();
}
function movePick(ll) { if (!PK) return; PK.at = [ll.lat, ll.lng]; PK.mk.setLatLng(ll); if (spot26()) { PK.line.setLatLngs([[spot26().lat, spot26().lng], PK.at]); const e = PK.drag && pkc.querySelector('small'); if (e) e.textContent = 'a ' + farT(M([spot26().lat, spot26().lng], PK.at)) + ' de você'; } }
async function dropPick() {
  const me = PK; if (!me) return; me.drag = false; me.moved = true; me.mk.getElement().classList.remove('up'); const k = ++me.n; me.name = me.addr = ''; pickCard();
  try { const a = await addrOf(...me.at); if (PK === me && me.n === k && !me.drag) { Object.assign(me, a); pickCard(); } } catch (e) { if (PK === me && me.n === k && !me.drag) { me.name = 'Local marcado no mapa'; pickCard(); } }
  if (me.why) return; await nap(700); if (PK === me && me.n === k && !me.drag) pkc.querySelector('[data-p=ok]').click(); // um instante para pegar ela de novo
}
function endPick(quiet) { const me = PK; if (!me) return; PK = null; for (const x of [me.line, me.real, me.mk]) if (x) x.remove(); $('map-box').classList.remove('pick'); pkc.hidden = true; if (!quiet) { if (N) N.fit = ''; paintNav(); drawRoute(); if (N) drawNav(true); } }
pkc.onclick = (e) => {
  const k = e.target.closest('button')?.dataset.p, me = PK; if (!k || !me) return; e.stopPropagation();
  if (k === 'x') { endPick(); if (me.why) openDest('', me.why); return; }
  if (!me.moved) return; const to = { name: me.name || 'Local marcado no mapa', addr: me.addr, lat: +me.at[0].toFixed(6), lng: +me.at[1].toFixed(6) }; endPick(true); drawRoute();
  if (me.why) { destFor = me.why; choose(to); bubbleSay('Pronto, guardei ' + (me.why === 'casa' ? 'a sua casa.' : 'o seu trabalho.')); } else startRoute(to);
};
{ // o dedo: segurar a Charlote (ou a bandeira) arrasta; segurar o mapa faz ela pular até ali
  const box = $('route'); let g = null, tick = 0; const at = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const lift = (p) => map.containerPointToLatLng([p[0], p[1] - g.up]);
  const begin = (from, p) => { g.on = true; if (!isFull()) { fullMap(true); p = g.p = at(g.c); } if (!PK) startPick(from, null); PK.drag = true; PK.moved = true; PK.name = PK.addr = ''; PK.n++; PK.mk.getElement().classList.add('up'); vibe(18); movePick(lift(p)); pickCard(); };
  const edge = () => { // perto da borda, o mapa anda junto
    if (!g || !g.on || !PK) return; const [x, y] = g.p, w = box.clientWidth, h = box.clientHeight - (pkc.offsetHeight || 0) - 20, q = 54, dx = x < q ? -1 : x > w - q ? 1 : 0, dy = y - g.up < q + 20 ? -1 : y > h - q * 0.6 ? 1 : 0;
    if (dx || dy) { map.panBy([dx * 13, dy * 13], { animate: false }); movePick(lift(g.p)); } };
  const down = (e) => {
    if (g) { if (!g.on) { clearTimeout(g.t); g = null; } return; } if (!canPick(!!e.target.closest('.her b')) || e.button > 0) return;
    const her = e.target.closest('.her b'), flag = !her && e.target.closest('.flag'), p = at(e); if (!her && !flag && e.target.closest('a,button')) return;
    g = { id: e.pointerId, c: e, p0: p, p, her, flag, on: false, up: 46, from: flag && N ? [N.to.lat, N.to.lng] : null };
    if (!her && !flag) g.t = setTimeout(() => { if (g && !g.on && !g.multi) { g.up = 0; begin(null, g.p); map.dragging.disable(); } }, PK ? 420 : 560);
  };
  const move = (e) => { if (!g || e.pointerId !== g.id) return; g.c = e; g.p = at(e); const far = Math.hypot(g.p[0] - g.p0[0], g.p[1] - g.p0[1]);
    if (!g.on) { if (far > 8) { if (g.her || g.flag) begin(g.from, g.p); else { clearTimeout(g.t); g = null; } } return; } e.preventDefault(); if (!tick) tick = setInterval(edge, 45); movePick(lift(g.p)); };
  const up = (e) => { if (!g || e.pointerId !== g.id) return; clearTimeout(g.t); clearInterval(tick); tick = 0; const was = g; g = null; if (was.on) { if (map.dragging && isFull()) map.dragging.enable(); dropPick(); } else if (PK && e.type === 'pointerup' && !was.her && !was.flag) { movePick(map.containerPointToLatLng(was.p)); dropPick(); } };
  box.addEventListener('pointerdown', down, true); addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // o mapa não pode andar enquanto ela é arrastada
  for (const t of ['touchstart', 'mousedown', 'pointerdown']) box.addEventListener(t, (e) => { if (canPick(!!e.target.closest('.her b')) && e.target.closest('.her b,.flag') && !(e.touches && e.touches.length > 1)) e.stopPropagation(); }, true);
  box.addEventListener('contextmenu', (e) => { if (isFull()) e.preventDefault(); });
}
{ const f = navView; navView = (x) => (PK ? true : f(x)); }
{ const f = drawRoute; drawRoute = () => { if (!PK) f(); }; }
{ const f = beginNav; beginNav = () => { endPick(true); f(); }; }
{ const f = startRoute; startRoute = (to, o) => { endPick(true); return f(to, o); }; }
{ const f = $('map-full').onclick; $('map-full').onclick = (e) => { endPick(true); f(e); if (isFull() && !N && !T.moving && (read('scooters-arrasta') || 0) < 3) { write('scooters-arrasta', (read('scooters-arrasta') || 0) + 1); bubbleSay('Segure em mim e me arraste até onde você quer ir.', 8000); paintNav(); } }; }
const openPick = async (why) => { if (dest.open) dest.close(); if (N && N.on) return; if (N) endNav(true); fullMap(true); await seeMe(); startPick(null, why); };
{ const f = openDest; openDest = (q, w) => { const r = f(q, w), go2 = dest.querySelector('.goo'); if (go2 && !w) { const d = document.createElement('p'); d.className = 'tip'; d.textContent = 'Ou segure a Charlote no mapa e arraste até onde você quer ir.'; go2.after(d); } return r; }; }
{ const f = control; control = (n) => { if (/\b(escolh\w*|marc\w*|apont\w*|arrast\w*|mostr\w* onde)\b.*\b(no|pelo) mapa\b/.test(n) && !/perigo|buraco|radar|semaforo/.test(n) && !(N && N.on)) { soon(() => { if (LV) endTalk(); if ($('ai').open) $('ai').close(); openPick(null); }); return 'Abri o mapa. Segure em mim e me arraste até onde você quer ir.'; } return f(n); }; }
{ const f = window.nativeBack; window.nativeBack = () => { if (PK && !document.querySelector('dialog[open]')) { pkc.querySelector('[data-p=x]').click(); return true; } return f ? f() : false; }; }
Object.assign(ROT, { pk: () => PK, startPick, endPick, openPick });
