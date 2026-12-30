
// ===== 2.6.1: bateria que não falha e Bluetooth que confere o aparelho =====
{
// só vale a leitura de um painel conectado agora e já reconhecido como scooter
const live26 = () => !!(device && device.gatt && device.gatt.connected && read('scooters-painel-ok') === device.id);
readAuto = () => (B.auto && live26() ? parseInt($('i-bat').textContent, 10) : NaN);
// a última leitura boa vira a base: ao desconectar, a conta segue dela, sem salto e sem voltar para trás
const anchorAt = (p) => { if (B.pct === p && B.e0 === O.e) return; B.pct = B.ap = p; B.m0 = B.am = O.m; B.e0 = B.ae = O.e; keepB(); };
{ const f = info; info = (uuid, bytes) => {
  if (uuid.slice(4, 8) !== '2a19') return f(uuid, bytes);
  const p = bytes[0], was = parseInt($('i-bat').textContent, 10);
  if (p > 100 || (p === 0 && !(was > 0 && was <= 6))) { $('i-count').textContent = ++count; log('bateria ' + p + '%: leitura ignorada'); return; } // muito aparelho responde 0% só por não saber
  if (!live26() && !inspecting) return; f(uuid, bytes); if (live26()) anchorAt(p); }; }
{ const f = m365Data; m365Data = (c) => { const n = lastReply; f(c); if (lastReply !== n && live26()) { const p = parseInt($('i-bat').textContent, 10); if (p >= 0) anchorAt(p); } }; }
// o que a pessoa vê no painel da scooter vale mais que qualquer leitura
{ const f = $('b-save').onclick; $('b-save').onclick = () => {
  const v = +$('tr-start').value, now = readAuto(); f(); if (!touchedWas || Number.isNaN(now) || Math.abs(now - v) < 6) return;
  B.auto = false; keepB(); paintTrip(); say('Certo, vale o que você informou: ' + v + '%. Desliguei a leitura automática, que dizia ' + now + '%.'); }; }
let touchedWas = false; $('b-save').addEventListener('click', () => { touchedWas = touched; }, true);
const wipe26 = () => { $('i-bat').textContent = '—'; $('i-speed').textContent = '—'; paintTrip(); };
{ const f = lost; lost = async () => { wipe26(); return f(); }; }
{ const f = $('disconnect').onclick; $('disconnect').onclick = (e) => { f(e); wipe26(); }; }
{ const f = fail; fail = (e) => { f(e); wipe26(); }; }

// ---- conexão ----
let inspecting = false;
const drop26 = (t) => { wanted = false; stopped = true; try { device.gatt.disconnect(); } catch (e) {} wipe26(); $('connect').disabled = false; $('disconnect').disabled = true; status('Desconectado'); say(t); };
session = async () => {
  const name = device.name || 'sem nome'; status('Conectando...'); let server;
  for (let n = 1; !server; n++) {
    if (!wanted) return;
    try { server = await device.gatt.connect(); }
    catch (err) {
      if (/permita/.test(err.message)) throw err;
      if (n === 4) throw new Error('não consegui conectar. Ligue a scooter, chegue perto e feche o app do fabricante.');
      log('conexão ' + n + ': ' + err.message); status(n === 1 ? 'Conectando...' : 'Ainda conectando, chegue mais perto...'); await new Promise((r) => setTimeout(r, 700 * n));
    }
  }
  if (!wanted) { server.disconnect(); return; }
  $('disconnect').disabled = false; const brand = $('brand').value, known = read('scooters-painel-ok') === device.id;
  if (!known) status('Conferindo ' + name + '...'); keepAwake();
  inspecting = true; const r0 = lastReply;
  try { await inspect(server); if (brand === 'm365' || (brand === 'auto' && /^MIScooter/i.test(device.name || ''))) await startM365(server);
    if (!known && brand !== '') for (let i = 0; i < 12 && lastReply === r0 && Number.isNaN(parseInt($('i-bat').textContent, 10)); i++) await new Promise((r) => setTimeout(r, 250)); } finally { inspecting = false; }
  if (!wanted || !device.gatt.connected) return;
  if (!known && brand !== '') {
    const p = parseInt($('i-bat').textContent, 10);
    if (lastReply === r0 && !(p > 0)) return drop26('“' + name + '” não envia dados de scooter, então não conectei. Sua bateria continua pela conta do GPS.');
    if (lastReply === r0 && !confirm('“' + name + '” informou ' + p + '% de bateria. É isso que a sua scooter marca agora? Se for um fone ou outro aparelho, toque em Cancelar.')) return drop26('Tudo bem, não vou usar esse aparelho.');
  }
  if (brand !== '') write('scooters-painel-ok', device.id); write('scooters-panel', device.id); try { localStorage.setItem('scooters-last', device.id); } catch (e) {}
  status('Conectado: ' + name); const p = parseInt($('i-bat').textContent, 10); if (live26() && p >= 0) anchorAt(p); paintTrip();
};
{ const f = paintTrip; paintTrip = () => { f(); if (B.auto && Number.isNaN(readAuto())) $('b-auto-s').textContent = 'Sem painel conectado: vale o que você informou'; }; }

// ---- quilômetros: só conta quando está rodando de verdade ----
// parada, a posição dança e a velocidade tem ruído; isso virava km e gastava a bateria
let riding = false, hot = 0, coldAt = 0, wait26 = [], force26 = false, sat = !!read('scooters-sat');
const step26 = (v, t, moved) => {
  if (v >= 1.6 && moved) { hot++; coldAt = 0; if (hot >= 3 && !riding) { riding = true; const l = wait26.filter((x) => t - x[4] < 2e4); wait26 = []; for (const x of l) move0(x[0], x[1], x[2], x[3]); } }
  else if (v < 0.8) { hot = 0; coldAt = coldAt || t; if (riding && t - coldAt > 3e4) riding = false; if (!riding) wait26 = []; }
};
const move0 = addMove; addMove = (m, v, c, dt) => { if (!force26 && riding && coldAt) { if ((fixAt || Date.now()) > coldAt) return; m = Math.min(m, 12); } /* parou: o tremor do GPS não vira km */ if (force26 || riding) return move0(m, v, c, dt); wait26.push([m, v, null, dt, fixAt || Date.now()]); if (wait26.length > 40) wait26.shift(); };
{ const f = trackPoint; trackPoint = (now, d, dt, ms, fresh, c, draw = true) => {
  const t = fixAt || Date.now(), before2 = riding; if (!force26) step26(ms || 0, t, d > 0 || fresh);
  if (riding && !before2 && !T.pts.length) fresh = true;
  if (riding || force26) return f(now, d, dt, ms, fresh, c, draw);
  if (d > 0 && dt > 0) addMove(d, ms, c, dt); if (!bulk) paintTrip(); }; }
bridge = (now, t, from, ms, c) => { // trecho sem sinal ou com a tela apagada
  const dt = (t - from.t) / 1000, m = kmBetween(from, now) * 1000, v = m / dt, go = ms > 1.6 || from.v > 1.6;
  const real = dt > 0 && dt < 900 && v > 1.2 && v < 33 && m > Math.max(40, 2.5 * ((c && c.accuracy) || 20)) && ((riding && go) || (go && m > 80) || m > 250);
  if (real) { const run = ms > 1 && from.v > 1 && dt < 120 ? (ms + from.v) / 2 * dt : m * 1.1; force26 = true; try { move0(Math.min(Math.max(run, m), m * 1.3), v, null, dt); ref = alt = null; kv = v; trackPoint(now, 0, 0, Math.max(ms || 0, 1), true, c); } finally { force26 = false; } if (ms > 1.6) { riding = true; coldAt = 0; } }
  else { ref = alt = null; if (dt > 60) { riding = false; hot = 0; wait26 = []; } trackPoint(now, 0, 0, ms || 0, true, c); }
};
{ const f = onPos; onPos = (p) => {
  const c = p.coords; if (typeof c.speed === 'number') { if (!sat) { sat = true; write('scooters-sat', true); } return f(p); }
  if (!sat || c.accuracy > 40 || (prev && p.timestamp <= prev.t)) return f(p);
  // posição da rede ou do Wi-Fi, sem velocidade: serve para se localizar, nunca para contar km
  const had = prev, moving = speedNow > 1.6 && lastFix && p.timestamp - lastFix.t < 9e4; if (moving) return;
  if (had && !had.net && p.timestamp - had.t < 2e4) return; const keep = lastFix;
  prev = { lat: c.latitude, lng: c.longitude, t: p.timestamp, v: 0, net: 1 }; lastFix = keep; fixAt = p.timestamp; speedNow = 0; acc2 = c.accuracy; $('gps-v').textContent = '0'; $('gps-info').textContent = 'Posição aproximada';
  if (!bulk) { if (!had) drawRoute(); if (N && N.on) paintNav(); } }; }
{ const f = onPos; onPos = (p) => { if (prev && prev.net && typeof p.coords.speed === 'number') { prev = lastFix ? { ...lastFix } : null; } return f(p); }; }

// ---- arruma o que os erros antigos deixaram gravado ----
if (read('scooters-261') !== 1) {
  write('scooters-261', 1);
  // aprendizado feito com km que não existiram: fora do que uma scooter faz (12 a 130 km por carga), sai
  calib = calib.filter((c) => { const full = c.km / c.drop * 100; return full >= 12 && full <= 130; }); write('scooters-calib', calib);
  if (bat.some((x) => x.p === 0)) { bat = bat.filter((x) => x.p !== 0); saveBat(); }
  if (read('scooters-panel')) { write('scooters-panel', null); try { localStorage.removeItem('scooters-last'); localStorage.removeItem('scooters-last-name'); } catch (e) {} } // confere de novo na próxima conexão
}
{ const f = lesson; lesson = (p) => { const l = f(p); if (!l) return l; const full = l.km / l.drop * 100; return full >= 12 && full <= 130 ? l : null; }; }
if (watch !== null) { navigator.geolocation.clearWatch(watch); watch = null; startGps(); }
Object.assign(ROT, { ride26: () => riding, live26 });
paintTrip();
}
