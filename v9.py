import re
s=open('/tmp/v4/index.html').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
# curvas
i=s.index("  const v = Math.max(3, ms || 0), m = nextMan(N.pos);"); j=s.index("  for (const a of r.alerts) {",i)
s=s[:i]+"  const v = Math.max(3, ms || 0), m = nextMan(N.pos);\n  if (window.passCue) passCue(r); if (m) turnCue(m, v, r);\n"+s[j:]
rep("    if (wrong) break; // contramão vem antes de tudo\n","")
rep("if (a.k === 'fechada') offerDetour(a); else navSay(warnText(a, d));","if (a.k === 'fechada') offerDetour(a); else navSay(() => warnText(a, Math.max(20, a.at - N.pos)), { p: 2, key: 'av' + a.id, ttl: 9000, ok: () => N && N.r === r && a.at - N.pos > 12, hot: () => REPORTS.includes(a.k) && a.at - N.pos < 60 });")
rep("async function navSay(t) {","var navSay = async function (t) {"); 
i=s.index("var navSay = async function (t) {"); j=s.index("\n}\n",i); s=s[:j]+"\n};\n"+s[j+3:]
rep("const warnText = (a, d) => { const K = KINDS[a.k];","let warnText27 = null, life27 = null; const warnText = (a, d) => { if (warnText27 && REPORTS.includes(a.k)) return warnText27(a, d); const K = KINDS[a.k];")
rep("filter((a) => Date.now() - a.t < ALIVE[a.k] * 36e5);","filter((a) => Date.now() - a.t < (life27 ? life27(a) : ALIVE[a.k]) * 36e5);")
rep("const LAYER_OF = (k) => (k === 'sem' ?","const LAYER_OF = (k) => (k === 'lom' || k === 'trem' ? 'lom' : k === 'sem' ?")
rep("let layers = { sem: true, rad: true, avi: true,","let layers = { sem: true, rad: true, avi: true, lom: true,")
rep("if (b.dataset.r) return report(b.dataset.r);","if (b.dataset.r) return (window.foto27 || report)(b.dataset.r);")
# recalcular: depressa, sem repetir a curva e seguindo em frente
rep("if (gap < Math.min(40000, 9000 + (N.tries || 0) * 8000)) return;","if (gap < Math.min(20000, 5000 + (N.tries || 0) * 4000)) return;")
rep("Date.now() - (N.redoSaid || 0) > 60000) { N.redoSaid = Date.now(); navSay('Recalculando o caminho.'); }","Date.now() - (N.redoSaid || 0) > 120000) { if (Date.now() - (N.redoSaid || 0) > 40000) navSay('Recalculando o caminho.', { p: 3, ttl: 4000 }); N.redoSaid = Date.now(); }")
rep("l = await getRoutes({ lat: prev.lat, lng: prev.lng }, me.to, { mode: me.mode, one: me.r.cost !== 'bicycle', cost: me.r.cost, hw: !!me.r.hw, avoid: me.avoid, ...(h === undefined ? {} : { heading: h }) });","o2 = { mode: me.mode, one: me.r.cost !== 'bicycle', cost: me.r.cost, hw: !!me.r.hw, avoid: me.avoid, ...(h === undefined ? {} : { heading: h }) }, l = window.ahead27 ? await ahead27(me, { lat: prev.lat, lng: prev.lng }, o2) : await getRoutes({ lat: prev.lat, lng: prev.lng }, me.to, o2);")
rep("if (f && f.at < 330) { me.said.add(f.at + ':m'); navSay(cue(f, f.at < 50 ? null : f.at)); } preCue(f); drawNav(); }","if (f) preCue(f); drawNav(); if (prev) navStep(speedNow); }")
rep("if (me.r.contra >= 45) navSay('Atenção às placas: uma rua deste caminho pode ser contramão.'); else if (me.r.off >= 120) navSay('Atenção: este caminho tem um trecho de trilha ou ciclovia. Veja se dá para passar.');","if (me.r.contra >= 45 && !me.toldC) { me.toldC = true; navSay('Uma rua deste caminho pode ser contramão. Siga as placas.', { p: 3 }); } else if (me.r.off >= 120 && !me.toldT) { me.toldT = true; navSay('Este caminho tem um trecho de trilha ou ciclovia. Veja se dá para passar.', { p: 3 }); }")
# contramão opcional, uma vez por rua, sem esconder a curva
rep("  wrongT = now;\n  rightN = 0; wrongN++;","  wrongT = now; if (window.against27) against27(best.w, v, now, head);\n  rightN = 0; wrongN++;")
rep("  if (wrong) wrong.t = now; else if (wrongN >= 4 && wrongM >= 24)","  if (!cfg27.mao) { wrong = null; return; }\n  if (wrong) wrong.t = now; else if (wrongN >= 4 && wrongM >= 24)")
rep("  if (wrong && now - wrongSaid > 18000) {\n    wrongSaid = now; const t = 'Atenção! Parece contramão. Confira a placa e pare em um lugar seguro.';","  if (wrong && maoSay(best.w, now)) {\n    wrongSaid = now; const t = 'Atenção: confira a mão desta rua. Pode ser contramão.';")
rep("    const mute = navMute; navMute = false; navSay(t); navMute = mute; // aviso de segurança sai mesmo com a voz da rota desligada","    navSay(t, { p: 2, ttl: 8000, force: true, ok: () => !!wrong }); // aviso de segurança sai mesmo com a voz da rota desligada")
rep("  if (overN >= 5 && now - overSaid > 60000","  if (cfg27.lim && overN >= 5 && now - overSaid > 60000")
i=s.index("  if (wrong && !sheet) h = '<div class=\"top cm\""); j=s.index("\n",i)
s=s[:i]+"  { const c27 = (wrong && Date.now() - wrongSaid < 14000 ? '<div class=\"mao27\" role=\"alert\">⛔ Confira a mão desta rua</div>' : '') + (window.earPill ? earPill() : ''); if (c27 && !sheet && N && N.on && !N.done) h += c27; }"+s[j:]
rep("let readAuto = () =>","let readAuto = () =>")
rep("  // limite: só mostra depois de 3 leituras na mesma rua\n","  if (window.onBR) onBR(L, best, v, now);\n  // limite: só mostra depois de 3 leituras na mesma rua\n")
rep("'são nela') + '. Confira se a sua scooter pode circular.'","'são nela') + '. ' + brTxt()")
rep("' km pela rodovia. Confira se a sua scooter pode circular.</span>","' km pela rodovia. ' + brTxt() + '</span>")
rep("(N.r.hw ? 'Atenção: este caminho passa por rodovia. ' : '')","(N.r.hw ? 'Atenção: este caminho passa por rodovia. ' + brTxt() + ' ' : '')")
rep("navSay('Só achei caminho pela rodovia. Veja na tela, e só vá por ela se for mesmo preciso.')","navSay('Só achei caminho pela rodovia. ' + brTxt() + ' Veja na tela.')")
rep("JSON.stringify({ id: a.id, la: a.la, lo: a.lo, ok })","JSON.stringify({ id: a.id, la: a.la, lo: a.lo, ok, ...((read('scooters-avisos') || []).some((x) => x.id === a.id) ? { meu: 1 } : {}) })")
i=s.index("    const c = actx.createDynamicsCompressor(), g = actx.createGain(); c.threshold.value = -26;"); j=s.index("    actx.createMediaElementSource(el)",i); k=s.index("\n",j)
s=s[:i]+"    voiceChain(actx, actx.createMediaElementSource(el), actx.destination, Math.round(Math.min(2, cfg27.alto)));"+s[k:]
rep("const louder = async (el) => {",open('/tmp/lou.js').read()+"const louder = async (el) => {")
rep("const showEl = (e) =>","let late27p = null; let showEl = (e) =>")
rep("const host = () => (LV ? lvb : $('ai-msgs')), clearLive","let host = () => (LV ? lvb : $('ai-msgs')); const clearLive")
rep("$('live').className = k; }","$('live').className = k; if (k === 'hear' && !/^“/.test($('lv-c').textContent)) $('lv-c').textContent = window.pick27 && pick27() ? L('Diga o número ou toque em um lugar.', 'Say the number or tap a place.') : L('Pode falar normalmente.', 'Go ahead, just talk.'); if (k === 'talk') $('lv-c').textContent = L('Toque nela para parar.', 'Tap her to stop.'); }")
rep("$('lv-c').textContent = answer;","$('lv-c').textContent = L('Toque nela para parar.', 'Tap her to stop.');")
rep("const late2 = (p) => { p.then((r) => { if (!r) return; aiMsg(r.text); talk.pick = !!r.pick; if (r.el) showEl(r.el); }, () => aiMsg('Não consegui consultar o mapa agora. Tente de novo em instantes.')); };","const late2 = (p) => { late27p = p.then((r) => { if (!r) return ''; aiMsg(r.text); talk.pick = !!r.pick; if (r.el) showEl(r.el); return r.text; }, () => { const t = 'Não consegui consultar o mapa agora. Tente de novo em instantes.'; aiMsg(t); return t; }); };")
rep("const live = !!LV; if (live) endTalk(); ask(say2 || t)","if (window.say27 && say27(say2 || t)) return; const live = !!LV; if (live) endTalk(); ask(say2 || t)")
rep("if (!text || me.muted) { await nap(250); continue; }","if (!text || me.muted) { await nap(Date.now() - (me.h0 || 0) > 1500 ? 40 : 250); continue; } // volta a ouvir na hora, sem perder o começo da frase")
rep("const text = await hear(me, (p) =>","me.h0 = Date.now(); const text = await hear(me, (p) =>")
rep("use_primary: 0.25 })","use_primary: 0 })")
rep("if (COSTS[cost]) body.costing_options = { [cost]: COSTS[cost]() };\n  if (o.avoid","if (COSTS[cost]) body.costing_options = { [cost]: { ...COSTS[cost](), ...(o.calm ? { use_roads: 0.3, avoid_bad_surfaces: 0.95 } : {}) } };\n  if (o.avoid")
rep("if (me.mode || me.rev || !me.list.some((r) => r.mine)) return '';","if (me.mode || me.rev || (me.list.length < 2 && !me.safe) || (window.innerHeight < 500)) return '';")
rep("const t = tagOf(me, x), mn","const t = tag27(me, x), mn")
rep("+ (r.contra >= 45 ? '<div class=\"wa\">⚠️ <span>Uma rua daqui pode","+ (me.blind && !me.check ? '<div class=\"wa\">⚠️ <span>Não consegui conferir a segurança das ruas agora. Vá com calma e siga as placas.</span></div>' : '') + (r.contra >= 45 ? '<div class=\"wa\">⚠️ <span>Uma rua daqui pode")
rep("act(() => nv.querySelector('[data-a=\"outra\"]')?.click(), 'Mostrando outro caminho.')","act(() => (nv.querySelector('[data-a=\"outra\"]') || nv.querySelector('[data-pk=\"' + (N.k + 1) % N.list.length + '\"]'))?.click(), 'Mostrando outro caminho.')")
rep("  navSay(t + (N.r.hw ?","  navSay((N.safe && N.r === N.safe ? 'Escolhi o caminho mais seguro. ' : N.blind ? 'Não consegui conferir todas as ruas. Vá com calma e siga as placas. ' : '') + t + (N.r.hw ?")
rep("k: 0, rev: true }); } catch (x) {} me.state = 'pronta'; }","k: 0, rev: true }); } catch (x) {} me.state = 'pronta'; if (me.rev) auditNow(me); }")
rep("const trace = (r, cost, attrs)","let trace = (r, cost, attrs)")
rep("(f === 'casa' ? 'a sua casa?' : 'o seu trabalho?') : 'Para onde eu vou?')","(f === 'casa' ? 'a sua casa?' : f === 'novo' ? 'esse lugar?' : 'o seu trabalho?') : 'Para onde eu vou?')")
rep("if (k === 'x') { endPick(); if (me.why) openDest('', me.why); return; }","if (k === 'x') { endPick(); if (me.why) openDest('', me.why === 'novo' ? null : me.why); return; }")
rep("  if (me.why) { destFor = me.why;","  if (me.why === 'novo') return added27(to);\n  if (me.why) { destFor = me.why;")
rep("endereços do IBGE (CNEFE, Censo 2022) e locais da","endereços e nomes de lugares do IBGE (CNEFE, Censo 2022), empresas abertas da Receita Federal e locais da")
rep("    if (!N.done) { L2.polyline(cut2, { color: '#fff', weight: 13","    if (!N.done && r.foot && window.listra27) listra27(L2, cut2, navLines); else if (!N.done) { L2.polyline(cut2, { color: '#fff', weight: 13")
rep("farS(N.r.m) + ' até ' + N.to.name + '. '","farS(N.r.m) + ' até ' + N.to.name.replace(/^Sua scooter$/, 'a sua scooter') + '. '")
rep("'Vamos até ' + N.to.name + '. '","'Vamos até ' + N.to.name.replace(/^Sua scooter$/, 'a sua scooter') + '. '")
rep("'até ' + N.to.name) + '</spa","'até ' + N.to.name.replace(/^Sua scooter$/, 'a sua scooter')) + '</spa")
rep("me.ida = [me.list, me.r, me.k];","me.ida = [me.list, me.r, me.k, me.safe, me.blind]; me.check = false; me.safe = null; me.blind = false;")
rep("Object.assign(me, { list: me.ida[0], r: me.ida[1], k: me.ida[2], rev: false });","Object.assign(me, { list: me.ida[0], r: me.ida[1], k: me.ida[2], safe: me.ida[3], blind: me.ida[4], rev: false, check: false }); if (!me.rkI) auditNow(me);")
rep("Você chegou!</b><span>' + esc(N.to.name)","' + (N.to.name === 'Sua scooter' ? 'Achamos!' : 'Você chegou!') + '</b><span>' + esc(N.to.name)")
rep("Toque uma vez, de preferência parado","📸 Parado, a câmera abre para confirmar")
rep("Marca o lugar onde você está. Sem confirmação, o aviso some sozinho.","Se estiver andando, só marco o lugar. Com foto, o aviso vale mais e dura mais.")
rep("<div><b>O que você viu?</b><small>📸 Parado, a câmera abre para confirmar</small></div><button type=\"button\" class=\"btn g\" style=\"flex:none;width:52px\" data-a=\"fecha\"","' + head27() + '<button type=\"button\" class=\"btn g\" style=\"flex:none;width:52px\" data-a=\"fecha\"")
rep("<span>Se estiver andando, só marco o lugar. Com foto, o aviso vale mais e dura mais.</span>","<span>' + foot27() + '</span>")

# 2.7.1: a voz começa na hora
_a=s.index("navSay((N.safe && N.r === N.safe"); _b=s.index("preCue(f); paintNav(); drawNav(true);",_a)
s=s[:_a]+"start27(f, (N.safe && N.r === N.safe ? 'Escolhi o caminho mais seguro. ' : N.blind ? 'Não consegui conferir todas as ruas. Vá com calma e siga as placas. ' : '') + t);\n  "+s[_b:]
rep("layers[LAYER_OF(a.k)]), big = al &&","layers[LAYER_OF(a.k)]), still0 = m && (speedNow || 0) < 1, big = al && !still0 &&")
rep(": al && (al.k === 'sem' || al.k === 'lom') ? '<span>'",": al && (al.k === 'sem' || al.k === 'lom' || still0) ? '<span>'")
rep("+ (window.earPill ? earPill() : '');","+ (window.earPill ? earPill() : '') + (window.somPill ? somPill() : '');")
rep("if (warnText27 && REPORTS.includes(a.k)) return warnText27(a, d);","if (warnText27 && (REPORTS.includes(a.k) || a.k === 'lom' || a.k === 'trem' || a.k === 'rad')) return warnText27(a, d);")
rep("const clean = (t) => spell(t).replace(","const clean = (t) => spell(window.dizer27 ? dizer27(t) : t).replace(")
rep("actx.destination, Math.round(Math.min(2, cfg27.alto)));","actx.destination, Math.round(Math.min(2, cfg27.alto)), !!(au && au.outs && au.outs.length));")
rep("async function voiceOf(text) {","async function voiceOf(text, rota) {")
rep("body: JSON.stringify({ text }), signal: AbortSignal.timeout(12000)","body: JSON.stringify(rota ? { text, rota: 1 } : { text }), signal: AbortSignal.timeout(12000)")
rep("voiceOf = (t) => { const w = warm.get(t); if (w) { warm.delete(t); return w; } return real(t); };","voiceOf = (t, a) => { const w = warm.get(t); if (w) { warm.delete(t); return w; } return real(t, a); };")
# a voz indicada é a natural
rep("fish, '', !fishOk),","fish, fishOk ? L('INDICADA', 'BEST') : '', !fishOk),")
rep("!fish && cur === v, i || !v.sure ? '' : L('INDICADA', 'BEST'))","!fish && cur === v, i || !v.sure || fishOk ? '' : L('INDICADA', 'BEST'))")
rep("async function voiceOf(text, rota) {","async function voiceOf(text, rota) {\n  if (window.nina27 && nina27.on() && lang !== 'en') try { return await nina27.say(text, rota); } catch (e) { if (nina27.st() === 'pronta' || !navigator.onLine) throw e; }")
rep("  try { if (!navigator.onLine || musicOn()) {","  try { if ((!navigator.onLine && !nina27.on()) || musicOn()) {")
rep("fishOk = !!(d && d.ready); fillVoices();\n    if (fishOk)","fishOk = !!(d && d.ready) || (window.nina27 && nina27.st() === 'pronta'); fillVoices();\n    if (fishOk && !(window.nina27 && nina27.on()))")
rep("L('Charlote natural', 'Natural Charlote'), fishOk ? L('Voz própria, usa internet', 'Own voice, uses internet') : L('Falta ativar no site', 'Not activated yet')","L('Voz da Charlote', 'Charlote voice'), window.nina27 && nina27.on() && lang !== 'en' ? (nina27.st() === 'pronta' ? 'Mora no celular, funciona sem internet' : 'Preparando a voz...') : fishOk ? L('Voz própria, usa internet', 'Own voice, uses internet') : L('Falta ativar no site', 'Not activated yet')")
rep("if (window.ScootersNative) setTimeout(() => ScootersNative.measureVoices(L('pt-BR', 'en-US')), 5000);","""// espera a voz da Charlote carregar: com o celular ocupado, a conferência das vozes e do ouvido pode falhar
if (window.ScootersNative) { const t0 = Date.now(), f = () => { if (window.nina27 && nina27.st() === 'vindo' && Date.now() - t0 < 45000) return setTimeout(f, 1500); ScootersNative.measureVoices(L('pt-BR', 'en-US')); setTimeout(() => { let n = 0; try { n = +localStorage.getItem('scooters-ouvtent') || 0; if (NAT.recDeNovo && NAT.recOk() === 'nao' && NAT.has('mic') && n < 4) { localStorage.setItem('scooters-ouvtent', n + 1); NAT.recDeNovo(); } } catch (e) {} }, 60000); }; setTimeout(f, 6000); }""")
rep("if (!out.length && one.length > 110) { const k = one.slice(0, 110).search(","const mx = window.nina27 && nina27.on() ? 64 : 110; if (!out.length && one.length > mx) { const k = one.slice(0, mx).search(")
rep("    const answer = await ask(text);\n    if (LV !== me) return;","    const answer = await (window.reply27 || ask)(text);\n    if (LV !== me) return;")
rep("write('scooters-sos', { name, tel }); renderSos(); if (edit) sos.close(); else openSos(); }", "if (telErr(tel)) { sosErr = telErr(tel); paintSos(); $('s-n').value = name; $('s-t').value = tel; $('s-t').focus(); return; } write('scooters-sos', { name, tel: telShow(tel) }); renderSos(); openSos(); sosOk = Date.now(); paintSos(); toast2('Contato salvo'); }")
rep("let at2 = null, edit = false, sosErr = '';", """let at2 = null, edit = false, sosErr = '', sosOk = 0;
// celular do Brasil: DDD + 9 números. Diz exatamente o que falta, para não guardar um número que o WhatsApp não acha
const telErr = (t) => { let d = String(t).replace(/\\D/g, '').replace(/^0+/, ''); if (/^\\s*\\+/.test(t) && !d.startsWith('55')) return d.length >= 8 ? '' : 'Confira o número com o código do país.'; if (d.length > 11 && d.startsWith('55')) d = d.slice(2); if (d.length === 11 && d[2] === '9') return ''; if (d.length === 10 && /[2-5]/.test(d[2])) return ''; if (d.length === 8 || d.length === 9) return 'Faltou o DDD. Exemplo: 44 99999-0000.'; if (d.length < 11) return 'Está faltando ' + (11 - d.length === 1 ? '1 número' : 11 - d.length + ' números') + '. É o DDD mais 9 números do celular.'; return 'Tem número sobrando. É o DDD mais 9 números do celular.'; };
const telShow = (t) => { const d = String(t).replace(/\\D/g, '').replace(/^0+/, '').replace(/^55(?=\\d{10,11}$)/, ''); return d.length === 11 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7) : d.length === 10 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6) : String(t).trim(); };
const toast2 = (t) => { if (navigator.vibrate) navigator.vibrate(30); const n = $('sos-sub'); if (n) n.textContent = '✓ ' + t; setTimeout(renderSos, 2500); };""")
rep("+ (c && !edit ? '<h3>Avisar ' + esc(c.name) + '</h3><div class=\"cd\">", "+ (c && !edit ? '<h3>Avisar ' + esc(c.name) + '</h3>' + (Date.now() - sosOk < 8000 ? '<p class=\"okm\" role=\"status\">✓ Contato salvo neste celular</p>' : '') + (telErr(c.tel) ? '<p class=\"er\" role=\"alert\">⚠️ ' + telErr(c.tel) + ' Toque em Trocar contato para corrigir.</p>' : '') + '<div class=\"cd\"><small class=\"to2\">Para ' + esc(telShow(c.tel)) + '</small>")
rep("$('sos-row').onclick = () => openSos(true);", "$('sos-row').onclick = () => openSos(!contact());")
rep("$('sos-sub').textContent = c ? c.name + ' · ' + c.tel :", "$('sos-sub').textContent = c ? (telErr(c.tel) ? '⚠️ ' + c.name + ': confira o número' : c.name + ' · ' + telShow(c.tel)) :")
rep("hot: () => REPORTS.includes(a.k) && a.at - N.pos < 60","hot: () => !!N && N.r === r && REPORTS.includes(a.k) && a.at - N.pos < 60")
js=''.join(open(f'/tmp/n27{k}.js').read() for k in 'ajbicdefgh')
i=s.index('Object.assign(ROT, { pk: () => PK'); i=s.index('\n',i)+1; s=s[:i]+js+s[i:]
i=s.index('</style>'); s=s[:i]+open('/tmp/n27.css').read()+s[i:]
open('/tmp/v4/index.html','w').write(s)
for k,x in enumerate(re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>',s,re.S)[:3]): open(f'/tmp/js{k}.js','w').write(x)
