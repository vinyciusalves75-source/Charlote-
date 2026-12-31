
// ---- 3. ouvir o tempo todo: o Android separa voz de barulho e só a voz vira texto ----
const NAME27 = /\b(?:oi|ola|ei|e ai|o|hey|hi|ok)?\s*(?:ch|x|sh|j)?(?:[xs]?h?arl[oe]t+[aei]?|carlot+[aei]|chalot[ei]|charlo|charlie|sharlot+[aei]?)\b[\s,.!?:]*/;
const ear = { on: false, till: 0, heard: 0, busy: false, last: '' }, earOk = () => !!(NAT && NAT.ouvir && NAT.recOk() === 'sim');
const earWant = () => earOk() && $('gate').hidden && !R && (LV ? !!live27.cb && !LV.muted : voice) && (!document.hidden || !!(N && N.on && !N.done));
function earSync() { if (!NAT || !NAT.ouvir) return; const w = earWant(); ear.on = NAT.ouvindo(); if (w !== ear.on) { ear.on = w ? NAT.ouvir(true) : (NAT.ouvir(false), false); paintEar(); } }
{ const f = listen; listen = () => { if (earOk()) { if (rec) { try { rec.abort(); } catch (e) {} } earSync(); return; } return f(); }; }
const paintEar = () => { $('ai-open').classList.toggle('listening', voice); };
setInterval(() => { if (NAT && NAT.ouvir) { earSync(); if (ear.on && (other27 || cur27)) NAT.ouvirMudo(1600); } }, 700);
let lifts = 0, toldMute = 0; const lift27 = (on) => { if (!NAT) return; lifts = Math.max(0, lifts + (on ? 1 : -1)); if (on) { if (N && N.on && window.som27) setTimeout(() => som27(false), 500); if (N && N.on && NAT.somAgora && NAT.somAgora() === 0 && Date.now() - toldMute > 12e4) { toldMute = Date.now(); bubbleSay('O som do celular está no mudo. Aumente para me ouvir.'); } } };
// enquanto ela fala, não escuta a própria voz
{ const f = out27; out27 = async (x, t) => { if (NAT && NAT.ouvirMudo) NAT.ouvirMudo(60000); lift27(1); try { return await f(x, t); } finally { if (NAT && NAT.ouvirMudo) NAT.ouvirMudo(260); lift27(0); } }; }
{ const f = speakNow; speakNow = async (t) => { if (NAT && NAT.ouvirMudo) NAT.ouvirMudo(60000); lift27(1); try { return await f(t); } finally { if (NAT && NAT.ouvirMudo) NAT.ouvirMudo(260); lift27(0); } }; }
// frases curtas dela, já prontas para sair na hora
const SHORT27 = { oi: ['Oi! Pode falar.', 'Oi! Estou aqui.', 'Oi! Me diga.'], pensa: ['Deixa eu ver.', 'Só um instante.', 'Já vou te dizer.'] }; let sh27 = 0; const short27 = (k) => SHORT27[k][sh27++ % SHORT27[k].length];
const warm27 = () => { if (nina27.st() === 'pronta') for (const k in SHORT27) for (const t of SHORT27[k]) { nina27.later(clean(t)); clipOf(t); } };
// responde; se a resposta demorar, avisa que ouviu, para a pessoa não achar que ela está muda
async function reply27(q) {
  let filler = null; const t = setTimeout(() => { if (!(N && N.on && !N.done && dueIn() < 6)) filler = speak(short27('pensa')).catch(() => {}); }, 1500);
  let a = ''; window.falada27 = true; try { a = await ask(q); } finally { window.falada27 = false; clearTimeout(t); } if (filler) await filler; return a;
}
window.aquece27 = warm27; window.reply27 = reply27; let calls27 = 0;
async function heard27(text) {
  text = String(text || '').trim(); if (!text || ear.busy || !$('gate').hidden || R || LV) return false;
  const n = flat(text), m = n.match(NAME27), open = Date.now() < ear.till; ear.last = text; paintEarPage();
  if (!m && C27.nome && !open) return false; if (!m && !C27.nome && !open && n.split(' ').length < 2) return false;
  const q = m ? text.slice(0, m.index) + ' ' + text.slice(m.index + m[0].length) : text, clean27 = q.replace(/^[\s,.!?:]+/, '').trim(); ear.heard = Date.now(); const me = ++calls27;
  if (!clean27) { // só o nome: toquinho na hora e continua ouvindo; se a pessoa não emendar o pedido, ela pergunta
    ear.till = Date.now() + 10000; ear.voz = 0; dingAt = 0; mineAt = 0; ding27(); if (navigator.vibrate) navigator.vibrate(40); paintNav();
    setTimeout(async () => { if (me !== calls27 || ear.busy || LV || R || ear.voz) return; ear.busy = true; try { await speak(short27('oi')); } finally { ear.busy = false; ear.till = Date.now() + 10000; paintNav(); } }, 1100); return true;
  }
  ear.busy = true; paintNav();
  try {
    const riding2 = N && N.on && !N.done && isFull(); if (!riding2 && !$('ai').open && !document.hidden) $('ai').showModal();
    const a = await reply27(clean27); if (a) await speak(a); ear.till = Date.now() + (/\?\s*$/.test(a || '') ? 10000 : 6000); return true;
  } finally { ear.busy = false; paintNav(); }
}
// na conversa pelo botão, o mesmo ouvido: com ganho automático e o texto saindo enquanto a pessoa fala
const live27 = { cb: null, part: null };
if (NAT && NAT.ouvir) { natOn('ouv', (d) => { if (d) ear.ms = d.ms; if (live27.cb) { if (d && d.text) live27.cb(d.text); return; } if (d && d.text) heard27(d.text); });
  natOn('ouvParte', (t) => { ear.heard = Date.now(); if (live27.part) return live27.part(t); if (!ear.busy && Date.now() > (ear.saw || 0) && NAME27.test(flat(t))) { ear.saw = Date.now() + 4000; if (navigator.vibrate) navigator.vibrate(30); paintNav(); setTimeout(paintNav, 2600); } });
  natOn('ouvVoz', () => { ear.voz = Date.now(); ear.heard = Date.now(); if (N && N.on) { paintNav(); setTimeout(paintNav, 2600); } }); natOn('ouvFim', () => { ear.on = false; }); natOn('ouvLvl', (d) => { if (live27.cb) return level2(Math.min(100, d.v * 1.4)); earLvl(d); }); }
// quem já deu o microfone passa a ser ouvido sempre; a escolha continua nas configurações
if (read('scooters-27ouvir') !== 1) { write('scooters-27ouvir', 1); if (NAT && NAT.ouvir && NAT.has('mic') && !voice) setTimeout(() => { voice = true; voiceLabel(); try { localStorage.setItem('scooters-voice', '1'); } catch (e) {} earSync(); }, 2500); }

window.earPill = () => (ear.on && (ear.busy || Date.now() - ear.heard < 2500) ? '<div class="ear27"><i></i>' + (ear.busy ? 'Entendi, um instante' : 'Ouvindo você') + '</div>' : '');

// ---- 4. o que ela entende por voz ----
const nextTurn = () => { if (!N || !N.on || N.done || !N.r) return 'Agora não estou guiando nenhuma rota.'; const m = nextMan(N.pos), x = m && N.r.man.find((y) => y.at > m.at + 4); return m ? cue(m, m.at - N.pos) + (x ? ' Depois, ' + x.pt + '.' : ' Depois, é só chegar.') : 'Não tem mais curva. Faltam ' + farS(N.r.m - N.pos) + ' para chegar.'; };
{ const f = control; control = (n) => {
  if (n.split(' ').length <= 9 && /\bmao dupla\b/.test(n) && !/\?|\bse\b|como|qual|o que/.test(n)) { if (!prev) return 'Preciso do GPS para saber em que rua você está.'; const k = learnTwo(); return k < 0 ? 'Aqui o mapa mostra rodovia ou pista duplicada: cada lado tem um sentido só. Por segurança, isso eu não mudo. Siga as placas.' : k ? 'Aprendi: aqui é mão dupla. Não aviso mais contramão neste trecho, só no seu celular.' : 'Não achei uma rua de mão única aqui no mapa. Pode seguir pelas placas.'; }
  if (/\b(proxima|qual( e)?( a)?) (curva|rua|entrada|esquina)|onde (eu )?(viro|entro)|(viro|entro) onde|proximo passo|pra onde (eu )?(viro|vou agora)\b/.test(n) && N && N.on) return nextTurn();
  if (/^\W*(repet\w+|(fala|diz|fale) de novo|nao (ouvi|entendi)|o que (voce|vc) (disse|falou)|como e)\W*$/.test(n) && lastCue && N && N.on) return nextTurn();
  if (/\b(fal[ae]|voz|volume da voz|rota)\b.*\bmais (alto|alta|forte)\b|^\W*mais alto\W*$/.test(n) && !/musica|som\b/.test(n)) { C27.alto = Math.min(2, C27.alto + 1); save27(); setGain(); return C27.alto === 2 ? 'Pronto, agora na força máxima da minha voz. Se quiser mais, aumente o volume do celular.' : 'Pronto, falando mais alto.'; }
  if (/\b(fal[ae]|voz)\b.*\bmais (baixo|baixa)\b/.test(n)) { C27.alto = Math.max(0, C27.alto - 1); save27(); setGain(); return 'Tudo bem, falando mais baixo.'; }
  if (/\b(deslig|desativ|tir|par)\w*\b.*\bcontra ?mao\b/.test(n)) { C27.mao = false; save27(); wrong = null; paintNav(); return 'Aviso de contramão desligado. Siga sempre as placas.'; }
  if (/\b(lig|ativ)\w*\b.*\bcontra ?mao\b/.test(n)) { soon(() => { if (LV) endTalk(); if ($('ai').open) $('ai').close(); openMaps(); askMao(); }); return 'Abri a opção. Leia o aviso antes de ativar.'; }
  if (still27 && /\b(ainda (esta|ta|tem|continua)|continua (la|ai|aqui)|esta sim|ta sim|^sim)\b/.test(n)) { answer27(true); return 'Obrigada! Vou manter o aviso.'; }
  if (still27 && /\b(ja (resolveu|resolveram|foi|arrumaram|tiraram|saiu|liberou|liberaram)|resolvid\w+|nao (esta|ta|tem) mais|sumiu|^nao)\b/.test(n)) { answer27(false); return 'Obrigada! Vou avisar que resolveu.'; }
  const L1 = n.split(' ').length <= 12 && (/\b(aprender|ensin\w+|aula|curso|primeira vez|iniciante|nunca (andei|pilotei|dirigi))\b/.test(n) && /pilot|andar|scooter|dirig|acelerador|frei|retrovisor/.test(n) ? 'lista' : /\bcomo\b.*\b(us[ao]\w*|funciona|frei[ao]\w*|aceler\w*|ajust\w*|regul\w*|olh\w*)\b/.test(n) && !/bateria|app|mapa/.test(n) ? (/retrovisor|espelho/.test(n) ? 'retrovisor' : /frei/.test(n) ? 'freio' : /aceler/.test(n) ? 'acelerador' : '') : '');
  if (L1) { soon(() => { if (LV) endTalk(); if ($('ai').open) $('ai').close(); L1 === 'lista' ? openLearn() : openLesson(L1); }); return L1 === 'lista' ? 'Vamos aprender juntas! Abri as aulas. Faça parado, num lugar seguro.' : tipOf(L1); }
  if (n.split(' ').length <= 8 && /\b(leis?|regras?|documentos?)\b/.test(n) && /scooter|transito|eletric|autopropelid|ciclomotor/.test(n) && !/\b(multa|quanto|posso|preciso|qual)\b/.test(n)) { soon(() => { if (LV) endTalk(); if ($('ai').open) $('ai').close(); openLaw(); }); return 'Abri as leis e os documentos da scooter.'; }
  return f(n); }; }
{ const f = aiContext; aiContext = () => { const d = f(); const at = prev || lastFix; if (at) { const l = people().map((a) => ({ a, d: M([a.la, a.lo], [at.lat, at.lng]) })).filter((x) => x.d < 8000).sort((x, y) => x.d - y.d).slice(0, 8); d.avisos_de_perigo_perto = l.map((x) => ({ tipo: KINDS[x.a.k][2], a: farT(x.d), ha: ago27(x.a), por_foto: !!x.a.f })); } d.voz_da_rota = ['normal', 'alta', 'máxima'][C27.alto]; d.aviso_de_contramao = C27.mao ? 'ligado (pode errar)' : 'desligado'; return d; }; }

// ---- 5. páginas ----
const pg27 = (id, title) => { const d = mk(id, title, 'p27'); return d; };
const sw27 = (id, ic, t, s, on, tag = '') => '<button type="button" class="row sw" role="switch" aria-checked="' + !!on + '" data-s="' + id + '"><em>' + ic + '</em><span class="grow"><b>' + t + tag + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</span><i></i></button>';
const maps = pg27('maps27', 'Mapas');
function openMaps() { paintMaps(); if (!maps.open) maps.showModal(); }
function paintMaps() {
  maps.querySelector('.bd').innerHTML = '<h3 class="st">Voz no caminho</h3><div class="set">' + sw27('voz', '🗣️', 'Falar todo o caminho', 'Avisa cada curva antes e na hora', !navMute) + '<div class="row"><em>🔊</em><span class="grow"><b>Força da voz</b><small>O volume é sempre o que você escolher nos botões do celular</small></span></div><div class="seg27" role="radiogroup" aria-label="Força da voz">' + ['Normal', 'Alto', 'Máximo'].map((x, i) => '<button type="button" role="radio" aria-checked="' + (C27.alto === i) + '" data-v="' + i + '">' + x + '</button>').join('') + '</div></div>'
    + '<h3 class="st">Avisos no caminho</h3><div class="set">' + sw27('sem', '🚦', 'Semáforos', 'Quando estiverem no mapa', layers.sem) + sw27('rad', '📷', 'Radares', 'Com o limite, quando informado', layers.rad) + sw27('lom', '〰️', 'Lombadas e linha de trem', 'Quando estiverem no mapa', layers.lom !== false) + sw27('avi', '🚧', 'Interdições e perigos', 'Buraco, obra, acidente e alagamento', layers.avi) + sw27('lim', '⏱️', 'Limite de velocidade', 'Avisa se você passar', C27.lim) + sw27('mao', '⛔', 'Contramão', 'Pode errar: depende do mapa', C27.mao, ' <u class="tg27">EM TESTE</u>') + '</div>'
    + (Object.values(twoC).some((x) => x.n >= 3) ? '<div class="set" style="margin-top:12px"><button type="button" class="row" data-z="1"><em>↔️</em><span class="grow"><b>Ruas de mão dupla que aprendi</b><small>' + Object.values(twoC).filter((x) => x.n >= 3).length + ' trechos, só neste celular</small></span><span>Esquecer</span></button></div>' : '') + '<p class="note" style="margin-top:12px">A placa da rua vale sempre mais que o mapa.</p>';
}
maps.addEventListener('click', (e) => {
  const v = e.target.closest('[data-v]'), s = e.target.closest('[data-s]')?.dataset.s; if (e.target.closest('[data-z]')) { twoC = {}; write(TWO, {}); ROADS.clear(); covers = []; paintMaps(); return; }
  if (v) { C27.alto = +v.dataset.v; save27(); setGain(); paintMaps(); (window.tryVoice || speak)('Em 200 metros, vire à direita.'); return; } if (!s) return;
  if (s === 'voz') { navMute = !navMute; write('scooters-navmute', navMute); if (navMute) hush(); } else if (s === 'mao') { if (C27.mao) { C27.mao = false; wrong = null; save27(); } else return askMao(); } else if (s === 'lim') { C27.lim = !C27.lim; save27(); }
  else { layers[s] = layers[s] === false; write('scooters-layers', layers); markKey = ''; if (layers[s]) aroundStep(true); drawNav(); } paintMaps(); paintNav();
});
const warn27 = mk('mao27', 'Antes de ativar', 'p27');
warn27.querySelector('.bd').innerHTML = '<div class="big27">⚠️</div><p>O aviso de contramão <b>pode errar</b> e não é 100% preciso. Ele depende do GPS e do mapa, que pode estar desatualizado.</p><p>Ela pode avisar quando você está certo, ou <b>não avisar quando você está errado</b>.</p><p>A placa da rua vale sempre mais que o aplicativo.</p><div class="b27"><button type="button" data-k="n">Cancelar</button><button type="button" data-k="y" class="or">Entendi, ativar</button></div>';
warn27.addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; if (k === 'y') { C27.mao = true; save27(); } warn27.close(); paintMaps(); });
const askMao = () => { if (!warn27.open) warn27.showModal(); };

const earP = pg27('ear27', 'Ouvir a sua voz'); let lvV = [], lvN = [], lvAt = 0;
const barsH = (l, c) => '<div class="wv27 ' + c + '">' + Array.from({ length: 40 }, (_, i) => '<i style="height:' + Math.max(8, Math.min(100, l[l.length - 40 + i] || 0)) + '%"></i>').join('') + '</div>';
function openEar() { paintEarPage(true); if (!earP.open) earP.showModal(); if (NAT && NAT.ouvirMedir) { NAT.ouvirMedir(true); earSync(); } }
earP.addEventListener('close', () => { if (NAT && NAT.ouvirMedir) NAT.ouvirMedir(false); });
function paintEarPage(force) {
  if (!earP.open && !force) return; const no = !NAT ? 'No navegador, ela só ouve com a página aberta.' : !NAT.ouvir || NAT.recOk() === 'nao' ? 'O reconhecimento de voz deste celular não aceita a escuta contínua. Ela continua ouvindo com o app na tela.' : NAT.recOk() === '' ? 'Ainda estou conferindo o reconhecimento de voz deste celular. Leva um instante na primeira vez.' : '';
  earP.querySelector('.bd').innerHTML = '<h3 class="st">Microfone</h3><div class="set">' + sw27('on', '👂', 'Escutar o tempo todo', 'Com o app aberto e durante a rota', voice) + sw27('nome', '💬', 'Só responder quando eu chamar', 'Diga “Charlote” e fale normalmente', C27.nome) + sw27('sco', '🎧', 'Usar o microfone do fone', 'Ajuda no vento, mas o som fica com qualidade de ligação', C27.sco) + '</div>' + (no ? '<p class="note" style="margin-top:10px">' + no + '</p>' : '')
    + (earOk() && voice ? '<h3 class="st">O que ela está ouvindo agora</h3><div class="hb27"><div><b>🧑 Voz humana</b><span class="' + (Date.now() - ear.heard < 2500 ? 'g' : '') + '">' + (Date.now() - ear.heard < 2500 ? 'Atendendo' : 'Esperando') + '</span></div>' + barsH(lvV, '') + (ear.last ? '<small>“' + esc(ear.last.slice(0, 90)) + '”</small>' : '<small>Fale alguma coisa para testar.</small>') + '</div><div class="hb27"><div><b>🚗 Carro, moto e vento</b><span>Ignorando</span></div>' + barsH(lvN, 'n') + '</div>' : '')
    + '<p class="note" style="margin-top:12px">A separação entre voz e barulho é feita no próprio celular. Só o trecho com voz vai para o reconhecimento de voz do Android, e nada fica gravado. Escutar o tempo todo gasta um pouco mais de bateria do celular.</p>';
}
function earLvl(d) { const v = d.p > 50; lvV.push(v ? 20 + d.v * 0.8 : 4); lvN.push(v ? 8 : 12 + d.v * 0.8); if (v) ear.heard = Date.now(); if (lvV.length > 60) { lvV.shift(); lvN.shift(); } if (Date.now() - lvAt > 250) { lvAt = Date.now(); paintEarPage(); } }
earP.addEventListener('click', async (e) => { const s = e.target.closest('[data-s]')?.dataset.s; if (!s) return; if (s === 'on') { $('ai-voice').onclick(); await nap(300); } else { C27[s] = !C27[s]; save27(); if (s === 'sco' && !C27.sco) foneOff(); } earSync(); paintEarPage(true); });
// o microfone do fone só entra na escuta contínua se a pessoa quiser: ele piora o som da voz dela
setInterval(() => { if (ear.on && C27.sco && foneMic() && !foneLive && !foneTry && !busy && !cur27 && !other27 && !musicOn()) foneOn(); }, 4000);
