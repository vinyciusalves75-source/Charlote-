
// ---- 6. marcações: tempo, recados, bolha no mapa e foto conferida ----
const born = (a) => +a.t0 || +a.t || Date.now(), ago27 = (a) => { const m = Math.max(0, Math.round((Date.now() - born(a)) / 6e4)), h = Math.round(m / 60), d = Math.round(h / 24); return m < 8 ? 'agora há pouco' : m < 60 ? 'há ' + Math.round(m / 5) * 5 + ' minutos' : h === 1 ? 'há 1 hora' : h < 24 ? 'há ' + h + ' horas' : d === 1 ? 'há 1 dia' : 'há ' + d + ' dias'; };
const SAY27 = {
  acidente: [['Acidente aqui {q}', 'Tenha cuidado e reduza.'], ['Aconteceu um acidente aqui {q}', 'Passe devagar.'], ['Batida marcada aqui {q}', 'Pode ter peças na pista.'], ['Teve acidente neste ponto {q}', 'Atenção redobrada.'], ['Veículos batidos {q}', 'Passe longe e sem pressa.'], ['Batida no caminho {q}', 'Olhe os dois lados.'], ['Colisão neste trecho {q}', 'Reduza e siga com calma.']],
  buraco: [['Buraco na pista', 'Marcado {q}. Reduza a velocidade.'], ['Cuidado com o buraco', 'Avisado {q}. Desvie com calma.'], ['Tem buraco aqui', 'Visto {q}. Segure firme o guidão.'], ['Pista com buraco', 'Marcado {q}. Vá devagar.'], ['Olha o buraco', 'Avisado {q}. Não freie em cima dele.'], ['Asfalto quebrado', 'Visto {q}. Passe devagar.'], ['Buraco no caminho', 'Marcado {q}. Olhe o espelho e desvie.'], ['Pista ruim aqui', 'Avisado {q}. Alivie o acelerador.']],
  agua: [['Alagou aqui {q}', 'Melhor não passar.'], ['Água na pista {q}', 'Procure outro caminho.'], ['Trecho alagado {q}', 'A água esconde buracos.'], ['Rua com água {q}', 'Não arrisque a scooter.'], ['Alagamento neste ponto {q}', 'Dê a volta por segurança.'], ['Cuidado, água na rua {q}', 'Ela pode danificar o motor.'], ['Rua alagada {q}', 'Espere a água baixar.']],
  semdef: [['Semáforo com defeito {q}', 'Pare e olhe os dois lados.'], ['Semáforo apagado {q}', 'Passe com muita atenção.'], ['Cruzamento sem semáforo {q}', 'Ninguém tem a vez: pare antes.'], ['Sinal quebrado {q}', 'Só atravesse com a rua livre.'], ['Farol com problema {q}', 'Reduza antes da esquina.'], ['Sinal sem funcionar {q}', 'Espere os carros pararem.'], ['Semáforo parado {q}', 'Atravesse com calma.']],
  fechada: [['Rua interditada {q}', 'Procure um desvio.'], ['Passagem fechada {q}', 'Siga a sinalização.'], ['Rua bloqueada {q}', 'Não dá para passar.'], ['Bloqueio na pista {q}', 'Vire antes, se puder.'], ['Pista fechada {q}', 'Use outra rua.'], ['Caminho bloqueado {q}', 'Não fure o bloqueio.'], ['Obra ou bloqueio aqui {q}', 'Respeite os cones.']],
  perigo: [['Perigo na pista {q}', 'Reduza e olhe bem.'], ['Atenção neste ponto', 'Avisado {q}. Vá devagar.'], ['Algo na pista {q}', 'Passe com cuidado.'], ['Cuidado aqui', 'Marcado {q}. Reduza a velocidade.'], ['Trecho perigoso {q}', 'Mantenha distância dos carros.'], ['Fique de olho aqui', 'Avisado {q}. Pode ter algo solto.']]
};
// o que ela fala: a distância vem sempre primeiro, e a frase muda de uma passada para outra
const VOZ27 = {
  acidente: ['Acidente em {d}, marcado {q}. Reduza a velocidade.', 'Atenção: em {d}, tem uma batida, marcada {q}. Passe devagar.', 'Em {d}, veículos batidos na pista. Vá com calma.', 'Cuidado, aconteceu um acidente a {d} daqui. Reduza e olhe bem.', 'Batida em {d}. Pode ter peças na pista.', 'Em {d}, acidente marcado {q}. Atenção redobrada.'],
  buraco: ['Buraco em {d}, marcado {q}. Reduza a velocidade.', 'Olha o buraco, em {d}. Desvie com calma.', 'Em {d}, tem buraco na pista. Segure firme o guidão.', 'Cuidado: buraco em {d}. Não freie em cima dele.', 'Pista ruim em {d}. Alivie o acelerador.', 'Atenção, asfalto quebrado em {d}. Vá devagar.', 'Em {d}, buraco avisado {q}. Olhe o espelho antes de desviar.'],
  agua: ['Alagamento em {d}, marcado {q}. Melhor não passar.', 'Tem água na pista em {d}. Procure outro caminho.', 'Em {d}, a rua está alagada. Não arrisque a scooter.', 'Cuidado: água em {d}. Ela pode esconder buracos.', 'Em {d}, trecho com água, avisado {q}. Dê a volta por segurança.'],
  semdef: ['Semáforo com defeito em {d}. Pare e olhe os dois lados.', 'Em {d}, o semáforo não está funcionando. Passe com muita atenção.', 'Sinal quebrado em {d}, avisado {q}. Reduza antes da esquina.', 'Atenção: semáforo apagado em {d}. Só atravesse com a rua livre.', 'Em {d}, cruzamento sem semáforo. Espere os carros pararem.'],
  fechada: ['Rua interditada em {d}, marcada {q}. Procure um desvio.', 'Atenção: em {d}, a pista está fechada.', 'Tem um bloqueio em {d}, avisado {q}. Não dá para passar.', 'Em {d}, a rua está bloqueada. Siga a sinalização.', 'Caminho fechado em {d}. Respeite os cones.'],
  perigo: ['Perigo na pista em {d}, marcado {q}. Reduza a velocidade.', 'Atenção: em {d}, tem algo na pista. Vá devagar.', 'Cuidado em {d}. Passe com calma e olhe bem.', 'Em {d}, trecho perigoso, avisado {q}. Reduza a velocidade.', 'Fique de olho: perigo em {d}.'],
  lom: ['Lombada à frente. Reduza a velocidade.', 'Olha a lombada. Vá devagar.', 'Lombada chegando. Alivie o acelerador.', 'Cuidado com a lombada.'],
  trem: ['Linha de trem à frente. Pare, olhe e escute.', 'Atenção: linha de trem. Olhe os dois lados.', 'Trilho à frente. Cruze reto e devagar.'],
  rad: ['Radar em {d}.', 'Atenção: radar em {d}.', 'Em {d}, tem radar.', 'Olho na velocidade: radar em {d}.']
};
const turn27 = new Map(), pick27v = (k, id) => { const l = VOZ27[k], w = k + id, o = turn27.get(w); if (o && Date.now() - o.t < 9e4) return l[o.i]; const last = turn27.get(k); let i = (hash27(w) + Math.floor(Date.now() / 36e5)) % l.length; if (last === i) i = (i + 1) % l.length; turn27.set(k, i); turn27.set(w, { i, t: Date.now() }); return l[i]; };
const hash27 = (t) => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), text27 = (a) => { const l = SAY27[a.k] || SAY27.perigo, x = l[hash27(a.id) % l.length], q = ago27(a); return x.map((y) => y.replace('{q}', q)); };
const sure27 = (a) => (a.f ? '✓ Confirmado por foto' + ((a.ok || 0) > 1 ? ' e ' + (a.ok - 1) + (a.ok === 2 ? ' pessoa' : ' pessoas') : '') : (a.ok || 0) > 1 ? '✓ ' + a.ok + ' pessoas confirmaram' : 'Ainda não confirmado');
warnText27 = (a, d) => (a.d > 28 && REPORTS.includes(a.k) ? 'Aviso perto do seu caminho, em ' + farS(d) + ': ' + KINDS[a.k][2].toLowerCase() + '.' : pick27v(a.k, a.id || a.la + ',' + a.lo).replace('{d}', farS(d)).replace('{q}', ago27(a)) + (a.k === 'rad' && a.max ? ' O limite é ' + a.max + ' por hora.' : ''));
// quanto tempo cada marcação vive: menos quando ninguém confirmou
life27 = (a) => { const full = { acidente: 6, agua: 6, perigo: 6, semdef: 18, fechada: 24, buraco: 1440 }[a.k] || 6, few = { acidente: 3, agua: 3, perigo: 3, semdef: 8, fechada: 10, buraco: 120 }[a.k] || 3; return a.f && a.k === 'buraco' ? 8760 : a.f || (a.ok || 0) > 1 ? full : few; }; // buraco com foto fica até alguém dizer que resolveu
let bub27 = null, bubKey = '', tap27 = null;
function bubbles27() {
  if (!map || !window.L_) return; const at = prev || (typeof spot26 === 'function' ? spot26() : null), z = map.getZoom(); let a = tap27 && Date.now() < tap27.till ? tap27.a : null;
  if (!a && isFull() && layers.avi && at) { const on = N && N.on && N.r && !N.done; a = on ? N.r.alerts.filter((x) => REPORTS.includes(x.k) && x.at - N.pos > -15 && x.at - N.pos < 600)[0] : people().map((x) => ({ x, d: M([x.la, x.lo], [at.lat, at.lng]) })).filter((y) => y.d < 350).sort((p, q) => p.d - q.d).map((y) => y.x)[0]; }
  if (a && window.parado27 && parado27() > 15000 && !(tap27 && Date.now() < tap27.till)) a = null;
  if (a && ((still27 && still27.id === a.id) || (N && N.mode === 'pedestrian'))) a = null;
  const key = a && isFull() && z >= 14 && !PK ? a.id + ago27(a) + sure27(a) : ''; if (key === bubKey) return; bubKey = key; if (bub27) { bub27.remove(); bub27 = null; } if (!key) return;
  const w = text27(a); bub27 = window.L_.marker([a.la, a.lo], { interactive: false, zIndexOffset: 900, icon: window.L_.divIcon({ className: '', iconSize: [0, 0], html: '<div class="av27" style="--c:' + KINDS[a.k][0] + '"><b>' + esc(w[0]) + '</b><small>' + esc(w[1]) + '</small><u class="' + (a.f || a.ok > 1 ? 'g' : '') + '">' + esc(sure27(a)) + '</u></div>' }) }).addTo(map);
}
{ const f = drawNav; drawNav = (x) => { f(x); try { bubbles27(); } catch (e) {} }; }
// tocar perto de uma marcação mostra o recado dela
$('route').addEventListener('click', (e) => { if (!map || !isFull() || PK) return; const r = $('route').getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; const l = people().map((a) => { const q = map.latLngToContainerPoint([a.la, a.lo]); return { a, d: Math.hypot(q.x - p[0], q.y - 18 - p[1]) }; }).filter((x) => x.d < 32).sort((x, y) => x.d - y.d)[0]; if (l) { tap27 = { a: l.a, till: Date.now() + 9000 }; drawNav(); setTimeout(drawNav, 9100); } });

// quem passa por uma marcação responde se ela continua lá
let still27 = null; const ask27 = document.createElement('div'); ask27.id = 'st27'; ask27.hidden = true; $('map-box').append(ask27); const seenQ = new Set(), nearQ = new Map();
const NAMES27 = { acidente: 'O acidente ainda está aí?', buraco: 'O buraco ainda está aí?', agua: 'Ainda está alagado?', semdef: 'O semáforo continua com defeito?', fechada: 'A rua continua fechada?', perigo: 'O perigo ainda está na pista?' };
function askStill(a) {
  if (still27 || seenQ.has(a.id) || !isFull()) return; seenQ.add(a.id); still27 = a; ask27.hidden = false; ask27.innerHTML = '<b>' + NAMES27[a.k] + '</b><small>' + (ear.on ? 'Toque ou responda falando: “ainda está” ou “já resolveu”.' : 'Só responda se for seguro.') + '</small><div class="b27"><button type="button" class="or" data-q="1">Ainda está</button><button type="button" class="gr" data-q="0">✓ Já resolveu</button></div>';
  navSay(NAMES27[a.k], { p: INFO, ttl: 6000, done: () => { ear.till = Date.now() + 9000; } }); setTimeout(() => { if (still27 === a) { still27 = null; ask27.hidden = true; } }, 16000);
}
function answer27(ok) { const a = still27; if (!a) return; still27 = null; ask27.hidden = true; vote(a, ok); }
ask27.onclick = (e) => { const q = e.target.closest('[data-q]'); if (q) { e.stopPropagation(); answer27(q.dataset.q === '1'); } };
function passing27() { const p = prev; if (!p || !isFull()) return; const m = new Set(mine().filter((a) => !a.gone && a.id).map((a) => a.id)); for (const a of people()) { if (seenQ.has(a.id) || (m.has(a.id) && Date.now() - a.t < 36e5)) continue; const d = M([a.la, a.lo], [p.lat, p.lng]), o = nearQ.get(a.id); if (d < 32) nearQ.set(a.id, d); else if (o !== undefined && d > 45 && d < 160) { nearQ.delete(a.id); askStill(a); } else if (d > 200) nearQ.delete(a.id); } }
{ const f = navStep; navStep = (ms) => { f(ms); passing27(); bubbles27(); }; }

// ---- foto ----
const cam = document.createElement('dialog'); cam.id = 'cam27'; cam.setAttribute('aria-label', 'Foto do local'); document.body.append(cam);
const fz = pg27('foto27', 'Foto do local'), FQ = 'scooters-fotos'; let camS = null, camT = 0, camK = '', shot27 = null, sharp27 = { ok: false, v: 0, l: 0 };
const WHAT = { fechada: ['da interdição', 'a interdição'], acidente: ['do acidente', 'os veículos batidos'], semdef: ['do semáforo', 'o semáforo'], buraco: ['do buraco', 'o buraco'], agua: ['do alagamento', 'a água na pista'], perigo: ['do perigo', 'o perigo'] };
const stopCam = () => { clearInterval(camT); if (camS) for (const t of camS.getTracks()) t.stop(); camS = null; };
cam.addEventListener('close', stopCam);
// dois jeitos de marcar: com a câmera ou manual, sem foto. A pessoa escolhe e fica guardado
const CAMI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1.6 1.6 0 011.6 1.6v8.8A1.6 1.6 0 0120 20H4a1.6 1.6 0 01-1.6-1.6V9.6A1.6 1.6 0 014 8z"/><circle cx="12" cy="13.6" r="3.7"/>', camOn = () => read('scooters-marcar') !== 'manual', look27 = () => window.__cs || 'B';
window.head27 = () => {
  const c = camOn(), t = '<div class="hd27t"><b>O que você viu?</b><small>' + (c ? 'Com câmera: toque e tire a foto' : 'Manual: toque e eu marco, sem foto') + '</small></div>', s = look27();
  if (s === 'B') return t + '<div class="sg27" role="radiogroup" aria-label="Jeito de marcar"><button type="button" role="radio" aria-checked="' + c + '" data-cm="cam" aria-label="Com câmera">' + CAMI + '</svg></button><button type="button" role="radio" aria-checked="' + !c + '" data-cm="manual" aria-label="Manual"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.5a1.6 1.6 0 013.200 0V11m0-1.200a1.600 1.600 0 013.200 0V12m0-1a1.600 1.600 0 013.200 0v4.500a6 6 0 01-6 6h-1.200a6 6 0 01-4.600-2.200L4 15.200a1.500 1.500 0 012.300-1.900L9 15.500V9"/></svg></button></div>';
  if (s === 'C') return t + '<button type="button" class="cb27 w' + (c ? ' on' : '') + '" data-cm="' + (c ? 'manual' : 'cam') + '" aria-pressed="' + c + '">' + CAMI + '</svg><span>' + (c ? 'Câmera' : 'Manual') + '</span></button>';
  return t + '<button type="button" class="cb27' + (c ? ' on' : '') + '" data-cm="' + (c ? 'manual' : 'cam') + '" aria-pressed="' + c + '" aria-label="' + (c ? 'Câmera ligada' : 'Câmera desligada, marcação manual') + '">' + CAMI + (c ? '' : '<path d="M4 3l16 18"/>') + '</svg></button>';
};
window.foot27 = () => (camOn() ? 'A câmera abre com a scooter parada. Com foto, o aviso vale mais e dura mais.' : 'Marca o lugar onde você está. Sem foto, o aviso aparece como “não confirmado”.');
nv.addEventListener('click', (e) => { const b = e.target.closest('[data-cm]'); if (!b) return; e.stopPropagation(); write('scooters-marcar', b.dataset.cm); paintNav(); }, true);
window.foto27 = async (k) => {
  if (!camOn()) { sheet = ''; paintNav(); return report(k); }
  sheet = ''; paintNav(); if ((speedNow || 0) > 2) { const y = await report(k); navSay(y ? 'Marquei e avisei os outros pilotos. Se quiser confirmar com foto, pare em um lugar seguro.' : 'Marquei no seu mapa.', { p: INFO }); return y; }
  if (k === 'acidente') return help27(); return openCam(k);
};
function help27() {
  fz.querySelector('h2').textContent = 'Acidente'; fz.querySelector('.bd').innerHTML = '<div class="ok27 r"><em>🚑</em><span><b>Tem alguém ferido?</b><small>Primeiro peça ajuda. A foto fica para depois.</small></span></div><div class="b27"><a class="rd" href="tel:192">📞 192 SAMU</a><a class="rd" href="tel:193">📞 193 Bombeiros</a></div><div class="set" style="margin-top:14px"><div class="row"><em>🛑</em><span class="grow"><b>Pare em lugar seguro</b><small>Longe dos carros</small></span></div><div class="row"><em>🚗</em><span class="grow"><b>Mostre os veículos batidos</b><small>Eu só olho os veículos, nunca as pessoas</small></span></div><div class="row"><em>⚠️</em><span class="grow"><b>Não fique no meio da rua</b></span></div></div><div class="b27"><button type="button" data-f="sem:acidente">Marcar sem foto</button><button type="button" class="bl" data-f="cam:acidente">📸 Tirar foto</button></div>';
  if (!fz.open) fz.showModal();
}
async function openCam(k) {
  camK = k; shot27 = null; if (fz.open) fz.close(); if (NAT && !await natAsk('cam')) return noCam(k);
  cam.innerHTML = '<video playsinline muted autoplay></video><canvas class="cv27"></canvas><div class="hd27"><button type="button" data-f="x" aria-label="Voltar">←</button><b>Foto ' + WHAT[k][0] + '</b></div><p class="q27" role="status">Abrindo a câmera...</p><button type="button" class="sh27" data-f="foto" aria-label="Tirar foto" disabled></button><footer>Só com a scooter parada, em lugar seguro<button type="button" data-f="sem:' + k + '">Marcar sem foto</button></footer>';
  if (!cam.open) cam.showModal(); const v = cam.querySelector('video');
  try { camS = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); if (!cam.open) return stopCam(); v.srcObject = camS; await v.play(); } catch (e) { if (cam.open) cam.close(); return noCam(k); }
  const q = cam.querySelector('.q27'), b = cam.querySelector('.sh27'); b.disabled = false; let last = 0;
  // o que a câmera vê é desenhado aqui: em alguns celulares o vídeo direto fica transparente
  { const c = cam.querySelector('.cv27'), g = c.getContext('2d'), s = Math.min(2, devicePixelRatio || 1); let t0 = 0; const paint = (t) => { if (!cam.open || !v.isConnected) return; requestAnimationFrame(paint); if (t - t0 < 38 || !v.videoWidth) return; t0 = t; const w = Math.round(innerWidth * s), h = Math.round(innerHeight * s); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const z = Math.max(w / v.videoWidth, h / v.videoHeight), a = v.videoWidth * z, b2 = v.videoHeight * z; g.drawImage(v, (w - a) / 2, (h - b2) / 2, a, b2); }; requestAnimationFrame(paint); }
  camT = setInterval(() => { sharp27 = clear27(v, v.videoWidth, v.videoHeight); const dark = sharp27.l < 28, still = sharp27.v > 45 && Math.abs(sharp27.v - last) < sharp27.v * 0.6; last = sharp27.v; sharp27.ok = !dark && sharp27.v > 45; q.className = 'q27 ' + (dark ? 'd' : still ? 'g' : ''); q.textContent = dark ? 'Muito escuro. Procure mais luz.' : still ? '● Nítida, pode tirar' : 'Segure firme...'; }, 350);
}
function noCam(k) { fz.querySelector('h2').textContent = 'Sem câmera'; fz.querySelector('.bd').innerHTML = '<div class="ok27 r"><em>📷</em><span><b>Não consegui abrir a câmera</b><small>Permita a câmera nas configurações do app, ou marque sem foto.</small></span></div><div class="b27"><button type="button" data-f="sem:' + k + '">Marcar sem foto</button>' + (NAT ? '<button type="button" class="bl" data-f="cfg">Abrir configurações</button>' : '<button type="button" class="bl" data-f="cam:' + k + '">Tentar de novo</button>') + '</div>'; if (!fz.open) fz.showModal(); return false; }
// nitidez: força das bordas no meio da imagem; e quanta luz tem
function clear27(src, w, h) {
  if (!w || !h) return { v: 0, l: 0, ok: false }; const n = 200, c = clear27.c || (clear27.c = document.createElement('canvas')); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), s = Math.min(w, h) * 0.8; g.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n).data, y = new Float32Array(n * n); let l = 0; for (let i = 0; i < n * n; i++) { y[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; l += y[i]; }
  let a = 0, b = 0, m = 0; for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const p = j * n + i, z = y[p - 1] + y[p + 1] + y[p - n] + y[p + n] - 4 * y[p]; a += z; b += z * z; m++; } return { v: b / m - (a / m) ** 2, l: l / (n * n) };
}
function snap27(src, w, h) { const k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); let q = 0.84, u = c.toDataURL('image/jpeg', q); while (u.length > 900000 && q > 0.4) { q -= 0.12; u = c.toDataURL('image/jpeg', q); } return u; }
const stepRow = (b, s, st) => '<div class="ck27 ' + st + '"><i>' + (st === 'w' ? '' : st === 'n' ? '!' : '✓') + '</i><span>' + b + (s ? '<small>' + s + '</small>' : '') + '</span></div>';
async function send27(k, img, sharp) {
  if (cam.open) cam.close(); const at = await hereNow().catch(() => null); if (!at) { bubbleSay('Preciso do GPS para marcar o lugar.'); paintNav(); return; }
  const me = shot27 = { k, img, t: Date.now(), la: +at.lat.toFixed(5), lo: +at.lng.toFixed(5) }; fz.querySelector('h2').textContent = 'Analisando a foto';
  const draw = (sent, wait) => { if (shot27 !== me) return; fz.querySelector('.bd').innerHTML = '<div class="ph27"><img alt="Sua foto" src="' + img + '"></div>' + stepRow(sharp ? 'Foto nítida' : 'A foto ficou um pouco tremida', sharp ? '' : 'Vou tentar mesmo assim', sharp ? '' : 'n') + stepRow('Lugar e hora conferidos', 'Tirada agora, pela câmera do app', '') + stepRow('Só para a análise', 'Ninguém vê a foto, e ela é apagada depois', '') + stepRow(k === 'acidente' ? 'Procurando os veículos batidos…' : 'Conferindo o que aparece…', wait, 'w') + '<div class="ok27 b"><em>📍</em><span><b>' + (sent ? 'O aviso já está no mapa' : 'Marcando no mapa…') + '</b><small>Como “não confirmado”, até eu terminar.</small></span></div>'; };
  draw(false, 'Leva alguns segundos'); if (!fz.open) fz.showModal();
  const sent = await report(k), mineA = (read('scooters-avisos') || []).at(-1); me.id = mineA && mineA.k === k ? mineA.id : ''; draw(sent, 'Leva alguns segundos');
  if (!sent || !navigator.onLine) { keep27(me); return result27(me, { off: true }); }
  const r = await judge27(me); if (!r) { keep27(me); return result27(me, { off: true }); } result27(me, r);
}
async function judge27(me) {
  try {
    const r = await fetch(API + 'api/foto', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: me.id, k: me.k, la: me.la, lo: me.lo, t: me.t, img: me.img.split(',')[1] }), signal: AbortSignal.timeout(28000) }); if (!r.ok) return null; const d = await r.json(); if (!['sim', 'nao', 'duvida'].includes(d.veredito)) return null;
    const l = (read('scooters-avisos') || []).map((a) => (a.id === me.id && d.veredito === 'sim' ? { ...a, f: Date.now(), d: d.texto } : a)); write('scooters-avisos', l); if (shared) for (const a of shared.list) if (a.id === me.id && d.veredito === 'sim') { a.f = Date.now(); a.d = d.texto; } if (N && N.r) putAlertsLocal(); markKey = ''; drawNav(); return d;
  } catch (e) { return null; }
}
function result27(me, r) {
  if (shot27 !== me || !fz.open) { if (r.veredito === 'sim') bubbleSay('A foto confirmou: ' + KINDS[me.k][2].toLowerCase() + '.'); return; } const h = fz.querySelector('h2'), ph = '<div class="ph27"><img alt="Sua foto" src="' + me.img + '"></div>', life = me.k === 'buraco' ? 'Até ser resolvido' : life27({ k: me.k, f: 1 }) + ' horas';
  if (r.off) { h.textContent = 'Guardei a foto'; fz.querySelector('.bd').innerHTML = ph + '<div class="ok27 b"><em>📶</em><span><b>Analiso quando der</b><small>Sem conexão com o servidor agora. O aviso já está no seu mapa, e eu confiro a foto assim que voltar.</small></span></div><div class="b27"><button type="button" class="bl" data-f="x">Voltar ao mapa</button></div>'; return; }
  if (r.veredito === 'sim') { h.textContent = 'Confirmado'; fz.querySelector('.bd').innerHTML = ph + '<div class="ok27"><em>✅</em><span><b>' + KINDS[me.k][2] + ' confirmado pela foto</b><small>' + (me.k === 'acidente' && r.veiculos ? '🚗 ' + esc(r.veiculos) + '. ' : '') + esc(r.texto || '') + ' Quem passar por aqui vai ser avisado.</small></span></div><div class="set" style="margin-top:12px"><div class="row"><em>⏱️</em><span class="grow"><b>Fica no mapa</b></span><span>' + life + '</span></div><div class="row"><em>👥</em><span class="grow"><b>Quem passar confirma</b></span><span>Ainda está aí?</span></div></div><div class="b27"><button type="button" data-f="apaga">Apagar</button><button type="button" class="bl" data-f="x">Voltar ao mapa</button></div>'.replace('confirmado pela', /^(Interditada)$/.test(KINDS[me.k][2]) ? 'confirmada pela' : 'confirmado pela'); navSay('Obrigada! A foto confirmou.', { p: INFO }); return; }
  h.textContent = 'Não confirmei'; fz.querySelector('.bd').innerHTML = ph + '<div class="ok27 r"><em>🔍</em><span><b>' + (r.veredito === 'nao' ? 'Não vi ' + WHAT[me.k][1].replace(/^a /, 'a ').replace(/^o /, 'o ') + ' nesta foto' : 'Fiquei em dúvida') + '</b><small>' + esc(r.texto || '') + '</small></span></div>' + (r.visto && r.visto !== me.k && WHAT[r.visto] ? '<div class="b27"><button type="button" class="bl" data-f="vira:' + r.visto + '">Parece ' + KINDS[r.visto][2].toLowerCase() + '. Marcar assim</button></div>' : '') + '<div class="b27"><button type="button" data-f="fica">Manter sem foto</button><button type="button" class="bl" data-f="cam:' + me.k + '">Tirar outra</button></div><p class="note" style="margin-top:12px">Sem a foto, o aviso aparece como “não confirmado” e some mais rápido.</p>';
}
const keep27 = (me) => { try { write(FQ, [...(read(FQ) || []).filter((x) => Date.now() - x.t < 6 * 36e5), me].slice(-2)); } catch (e) {} };
async function late27() { const l = read(FQ); if (!l || !l.length || !navigator.onLine) return; const x = l[0]; if (Date.now() - x.t > 6 * 36e5) { write(FQ, l.slice(1)); return; } if (!x.id || /^m\d/.test(x.id)) { try { const r = await fetch(API + 'api/avisos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ k: x.k, la: x.la, lo: x.lo }), signal: AbortSignal.timeout(8000) }); if (!r.ok) return; const d = await r.json(), old = x.id; x.id = d.id; write('scooters-avisos', (read('scooters-avisos') || []).map((a) => (a.id === old ? { ...a, id: d.id } : a))); write(FQ, l); } catch (e) { return; } } const r = await judge27(x); if (r) { write(FQ, l.slice(1)); if (r.veredito === 'sim') bubbleSay('Conferi a sua foto: ' + KINDS[x.k][2].toLowerCase() + ' confirmado.'); } }
addEventListener('online', () => setTimeout(late27, 2500)); setInterval(late27, 90000);
const onFoto = async (e) => {
  const f = e.target.closest('[data-f]')?.dataset.f; if (!f) return; e.stopPropagation(); const [a, k] = f.split(':');
  if (a === 'x') { shot27 = null; if (cam.open) cam.close(); if (fz.open) fz.close(); } else if (a === 'sem') { if (cam.open) cam.close(); if (fz.open) fz.close(); report(k); } else if (a === 'cam') openCam(k); else if (a === 'fica') { if (fz.open) fz.close(); } else if (a === 'cfg') { NAT.openAppInfo(); fz.close(); }
  else if (a === 'vira') { const me = shot27; if (!me) return; if (me.id) vote({ id: me.id, k: me.k, la: me.la, lo: me.lo }, false); send27(k, me.img, true); }
  else if (a === 'apaga') { const me = shot27; fz.close(); if (me) vote({ id: me.id, k: me.k, la: me.la, lo: me.lo }, false); }
  else if (a === 'foto') { const v = cam.querySelector('video'); if (!v || !v.videoWidth) return; const s = clear27(v, v.videoWidth, v.videoHeight), img = snap27(v, v.videoWidth, v.videoHeight); send27(camK, img, s.v > 45 && s.l > 28); }
};
cam.addEventListener('click', onFoto); fz.addEventListener('click', onFoto);
