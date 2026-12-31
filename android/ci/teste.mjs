// Abre o app no emulador e confere o que importa, conversando com a página pelo depurador do WebView.
import { execSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const sh = (c) => { try { return execSync('adb ' + c, { encoding: 'utf8', timeout: 25000, maxBuffer: 5e7, stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch (e) { return 'ERRO ' + (e.stderr || e.message); } };
setInterval(() => {}, 1000);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const APP = 'br.scooterslist.app', OUT = 'saida'; mkdirSync(OUT, { recursive: true });
sh('shell settings put system screen_off_timeout 1800000');
let bad = 0; const lines = [];
const ok = (name, v, extra = '') => { if (!v) bad++; const l = (v ? 'OK    ' : 'FALHA ') + name + ' ' + extra; lines.push(l); console.log(l); writeFileSync(`${OUT}/resultado.txt`, lines.join('\n')); };
const shot = (n) => { try { writeFileSync(`${OUT}/${n}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 5e7, timeout: 25000 })); } catch (e) { console.log('sem foto', n); } };
let ws, id = 0; const pend = new Map(), errs = [];
async function attach() {
  for (let i = 0; i < 40; i++) {
    const pid = sh(`shell pidof ${APP}`).split(' ')[0];
    if (/^\d+$/.test(pid)) {
      sh(`forward tcp:9333 localabstract:webview_devtools_remote_${pid}`);
      try {
        const l = await (await fetch('http://127.0.0.1:9333/json')).json(), t = l.find((x) => /index\.html/.test(x.url));
        if (t) {
          ws = new WebSocket(t.webSocketDebuggerUrl);
          await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; });
          ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); };
          await cmd('Runtime.enable'); return;
        }
      } catch (e) {}
    }
    await wait(1000);
  }
  throw new Error('página não abriu');
}
const cmd = (method, params = {}) => new Promise((r) => { const n = ++id; pend.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const pid = () => sh(`shell pidof ${APP}`);
const js = async (e) => { const r = await Promise.race([cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true, userGesture: true }), wait(25000).then(() => ({ result: { result: { value: 'TEMPO' } } }))]); return r.result?.exceptionDetails ? 'EXC ' + JSON.stringify(r.result.exceptionDetails.exception?.description) : r.result?.result?.value; };
const geo = (la, lo) => sh(`emu geo fix ${lo.toFixed(6)} ${la.toFixed(6)} 500 10 12`);
try {
  sh('logcat -c');
  for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'POST_NOTIFICATIONS', 'RECORD_AUDIO', 'BLUETOOTH_CONNECT', 'BLUETOOTH_SCAN']) sh(`shell pm grant ${APP} android.permission.${p}`);
  geo(-23.55, -46.63);
  sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(1500); shot('0-abertura'); await attach(); await wait(20000); shot('1-inicio');
  ok('página dentro do APK', await js('!!NAT && VERSION') === '2.8.5');
  ok('banco local', await js("routeDb('readonly',o=>o.count())") >= 0);
  const a = JSON.parse(await js('NAT.audio()')); ok('lê o som', Array.isArray(a.outs) && typeof a.vol === 'number', JSON.stringify(a));
  await js('NAT.volume(40)'); await wait(400); const v = JSON.parse(await js('NAT.audio()')).vol; ok('muda o volume', Math.abs(v - 40) < 8, String(v));

  // música em outro app
  sh('shell am start -W -n br.scooterslist.player/.Main'); await wait(2500); sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(2500);
  const parado = (q) => { const l = sh('logcat -d -b events -s am_anr'); if (l.includes(APP)) { ok('sem ficar parado (' + q + ')', false, l.split('\n').filter((x) => x.includes(APP)).join(' ').slice(0, 300)); sh('root'); execSync('sleep 4'); writeFileSync(`${OUT}/anr-${q}.txt`, sh('shell "cat /data/anr/anr_*"')); sh('logcat -b events -c'); } };
  const front = () => (sh('shell dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity|ResumedActivity).*?(br\.\w+\.\w+)\//) || [])[1];
  const PL = 'br.scooterslist.player', stops = () => (log().match(/PAROU/g) || []).length;
  const log = () => sh('logcat -d -s TOCADOR:I');
  await js("NAT.media('pause','')"); await wait(1200); ok('pausa outro app sem permissão', /PAUSE/.test(log()));
  await js("NAT.media('play','')"); await wait(1200); ok('toca outro app sem permissão', /PLAY/.test(log()));
  await js("NAT.media('next','')"); await wait(1200); ok('pula música sem permissão', /NEXT/.test(log()));
  // escuta por voz ligada com música tocando: não pode pausar
  await js("NAT.media('play','')"); await wait(1500);
  const s0 = stops(); await js("voice=true;listen()"); await wait(14000); ok('música segue com a escuta ligada', stops() === s0, 'pausas ' + (stops() - s0)); shot('1b-inicio');
  await js("voice=false;if(rec)rec.abort()");
  const s1 = stops(); await js("NAT.listen('pt-BR')"); await wait(6000); console.log('INFO sem a correção, uma escuta causa pausas:', stops() - s1); shot('1c-escuta'); lines.push('INFO  uma escuta causa pausas: ' + (stops() - s1)); await js('NAT.stopListen()'); await wait(1500);
  parado('escuta');
  // tocar sem sair do app, com o tocador fechado
  lines.push('INFO  processo ' + pid());
  await js("window.pl=[];natOn('play',(d)=>pl.push(d))");
  const cold = async (no) => { sh(`shell am start -W -n ${PL}/.Main --ez recusa ${no}`); await wait(1500); sh('shell input keyevent HOME'); await wait(1000); sh(`shell am force-stop ${PL}`); await wait(800); sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(2500); await js('pl.length=0'); sh('logcat -c'); await js(`NAT.playApp('${PL}')`); await wait(14000); };
  await cold(false); let r1 = await js('JSON.stringify(pl)'); ok('toca sem abrir o outro app', /"fundo"/.test(r1) && /PLAY/.test(log()) && front() === APP, r1 + ' na frente: ' + front());
  const m0 = JSON.parse(await js('NAT.audio()')); ok('mostra a música sem permissão', /Musica/.test(m0.media?.title || ''), JSON.stringify(m0.media));
  await js("NAT.media('pause','')"); await wait(1000); ok('pausa', /PAUSE/.test(log())); await js("NAT.media('play','')"); await wait(1500);
  await cold(true); r1 = await js('JSON.stringify(pl)'); ok('app que recusa: avisa e fica no nosso app', /"ok"/.test(r1) && front() === APP, r1 + ' na frente: ' + front());
  shot('1d-recusa');
  sh(`shell am start -W -n ${PL}/.Main --ez recusa false`); await wait(2000); sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(2000);
  sh(`shell cmd notification allow_listener ${APP}/${APP}.MediaAccess`); await wait(2500);
  const m = JSON.parse(await js('NAT.audio()')); ok('mostra a música', m.access && m.media && /Musica 1/.test(m.media.title), JSON.stringify(m.media));
  await js("$('mus-open').onclick()"); await wait(9000); shot('2-musica');
  await js("$('ap-next').click()"); await wait(1800); ok('botão próxima', await js("$('ap-t').textContent") === 'Musica 2', await js("$('ap-t').textContent"));
  await js("$('mus').close()");
  const say = async (t) => js(`ask(${JSON.stringify(t)})`);
  ok('Charlote pausa', /pausada/.test(await say('pausa a música'))); await wait(1200); ok('  e pausou mesmo', !JSON.parse(await js('NAT.audio()')).media.playing);
  ok('Charlote diz a música', /Musica 2/.test(await say('que música é essa?')));
  await say('toca música'); await wait(1200); ok('Charlote toca', JSON.parse(await js('NAT.audio()')).media.playing);
  ok('Charlote volume', /30%/.test(await say('volume 30')));

  parado('musica');
  // conexões
  await js("$('connect').click()"); await wait(9000); shot('3-conexoes'); const cap = async (n) => { const r = await Promise.race([cmd('Page.captureScreenshot', { format: 'png' }), wait(15000)]); if (r?.result?.data) writeFileSync(`${OUT}/${n}.png`, Buffer.from(r.result.data, 'base64')); }; await cap('3b-conexoes'); ok('abre conexões', await js("$('con').open"), await js("$('con').innerText.replace(/\\n/g,' ').slice(0,160)"));
  sh('shell input keyevent BACK'); await wait(800); ok('botão voltar fecha', !(await js("$('con').open")));

  // tela sempre ativa ou não
  const kept = () => /KEEP_SCREEN_ON/.test(sh('shell dumpsys window windows').split('Window #').filter((x) => x.includes(APP)).join(''));
  // o depurador também segura a tela acesa: confere com ele desligado
  const scr = async (code) => { await js(code + ';String(lock)'); ws.close(); await wait(4000); const k = kept(); await attach(); return k; };
  ok('tela sempre ativa', await scr('setScr({on:true})')); ok('tela liberada para apagar', !(await scr('setScr({on:false,min:5});letSleep()'))); ok('tela ativa de novo', await scr('setScr({on:true})'));

  // GPS com o app aberto e com a tela apagada
  let la = -23.55; const move = async (n) => { for (let i = 0; i < n; i++) { la += 0.00005; geo(la, -46.63); await wait(1000); } };
  await move(12); const d1 = await js('T.d'); ok('conta km com o app aberto', d1 > 20, Math.round(d1) + ' m'); shot('4-percurso');
  ok('serviço de GPS ligado', /TrackService/.test(sh(`shell dumpsys activity services ${APP}`)));
  sh('shell input keyevent POWER'); await wait(1500); ok('tela apagada', /mWakefulness=(Asleep|Dozing)/.test(sh('shell dumpsys power')));
  await move(25); sh('shell input keyevent WAKEUP'); await wait(500); sh('shell wm dismiss-keyguard'); sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(3500);
  const d2 = await js('T.d'); ok('conta km com a tela apagada', d2 - d1 > 80, Math.round(d2 - d1) + ' m'); shot('5-depois');
  await js("setNtc({on:true,every:180,from:5,to:23,ride:false})"); await wait(800);
  { const a1 = await js('NAT.noticeAt()'); for (let i = 0; i < 3; i++) { sh('shell input keyevent HOME'); await wait(1300); sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(1500); } await js('sendNtc()'); await wait(500); const a2 = await js('NAT.noticeAt()'); ok('abrir e fechar o app não recomeça a contagem', a1 > 0 && a1 === a2, a1 + ' ' + a2); }
  lines.push('INFO  hora do aparelho ' + sh('shell date')); ok('aviso agendado no Android', sh('shell dumpsys alarm').includes('br.scooterslist.app.AVISO'));
  ok('Charlote lê o percurso de agora', /km/.test(await js("rideAnswer('quanto rodei hoje')")), await js("rideAnswer('quanto rodei hoje')"));
  // navegação com os serviços de verdade: busca, rota, avisos e voz
  await js("window.__say=[];{const f=navSay;navSay=(t,o)=>{__say.push(typeof t==='function'?t():t);return f(t,o)}};setBase(80);go('home');lastFalha=''"); 
  const near1 = JSON.parse(await js("hereNow().then(a=>findPlaces('Teatro Municipal',a)).then(l=>JSON.stringify(l.list.slice(0,3)),e=>JSON.stringify('ERRO '+e.message))")); ok('busca de lugar de verdade', Array.isArray(near1) && near1.length > 0, JSON.stringify(near1).slice(0, 300));
  const alvo = Array.isArray(near1) && near1[0] || { name: 'Destino', addr: '', lat: la + 0.012, lng: -46.64 };
  await js(`startRoute(${JSON.stringify(alvo)})`); for (let i = 0; i < 25; i++) { await wait(2000); if (await js("!!N&&(N.state==='erro'||(N.state==='pronta'&&!N.check))")) break; } shot('5b-rota'); const est = JSON.parse(await js("JSON.stringify({s:N&&N.state,e:N&&N.err,m:N&&N.r&&Math.round(N.r.m),man:N&&N.r&&N.r.man.map(x=>x.pt),n:N&&N.list.length,a:N&&N.r&&N.r.alerts.length})")); ok('rota de verdade', est.s === 'pronta' && est.m > 200 && est.man.length > 0, JSON.stringify(est).slice(0, 700));
  { const o = await js("JSON.stringify(N?{seguro:!!N.safe,cego:!!N.blind,l:N.list.map(r=>[tag27(N,r)[1],tag27(N,r)[2],r.cost,Math.round(r.m),r.hw|0,r.sf&&Math.round(r.sf.fast)])}:null)"), d = JSON.parse(o); ok('o mais seguro vem primeiro', !!d && d.seguro && /Mais seguro/.test(d.l[0][0]) && !d.l[0][4], o); }
  if (est.s === 'pronta') {
    const path = JSON.parse(await js("JSON.stringify((()=>{const r=N.r,o=[];for(let d=0;d<r.m;d+=9){let i=r.cum.findIndex(c=>c>d)-1;if(i<0)break;const f=(d-r.cum[i])/((r.cum[i+1]-r.cum[i])||1);o.push([r.shape[i][0]+f*(r.shape[i+1][0]-r.shape[i][0]),r.shape[i][1]+f*(r.shape[i+1][1]-r.shape[i][1])])}return o})())"));
    await js("$('nv').querySelector('[data-a=iniciar]').click()"); await wait(1500);
    let k = 0; const ride = async (n) => { for (let i = 0; i < n && k < path.length; i++, k++) { geo(path[k][0], path[k][1]); await wait(1000); } };
    await ride(45); shot('5c-navegando'); const f1 = JSON.parse(await js('JSON.stringify(__say)')); ok('Charlote guia por voz', f1.length >= 2 && f1.some((t) => /vire|siga|mantenha|rotat|saída|curva/i.test(t)), JSON.stringify(f1).slice(0, 600));
    const p1 = await js('Math.round(N?N.pos:-1)'); sh('shell input keyevent HOME'); await wait(1500); await ride(15); const p2 = await js('Math.round(N?N.pos:-1)'); ok('continua guiando atrás de outro app', p2 > p1 + 40, p1 + ' → ' + p2); sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(3000);
    if (path.length < 260) { await ride(260); await wait(1500); ok('chegada', await js('!!(N&&N.done)'), JSON.stringify(await js("__say.at(-1)"))); shot('5d-chegada'); const lm = await js('N&&N.r?Math.round(N.r.m):0'); await wait(14000); const nc = await js('ROT.paths().length'); ok('chegada guarda o caminho', lm < 350 || nc === 1, lm + ' m, ' + nc + ' caminho(s), bolha ' + await js("document.querySelector('.cgb').innerText")); }
    ok('nenhuma contramão no caminho certo', !/contram/i.test(await js('JSON.stringify(__say)'))); lines.push('INFO  ruas conhecidas ' + (await js('ROADS.size')) + ', mão única ' + (await js('[...ROADS.values()].filter(w=>w.ow).length')) + ', com limite ' + (await js('[...ROADS.values()].filter(w=>w.max).length')) + ', limite agora ' + (await js('limit')));
    lines.push('INFO  falas ' + (await js('JSON.stringify(__say)'))); la = path[Math.min(k, path.length) - 1][0];
    await js('endNav();fullMap(false)');
  }
  const of1 = await js("hereNow().then(repairs).then(l=>JSON.stringify(l.slice(0,3).map(x=>[x.name,x.km.toFixed(1)])),e=>'ERRO '+e.message)"); ok('oficinas de verdade', /^\[\[/.test(of1), of1); const of2 = await js("(()=>{const k=SVC.pontos;SVC.pontos='https://overpass-api.de/nada';return hereNow().then(repairs).then(l=>'reserva '+l.length,e=>'ERRO '+e.message).finally(()=>{SVC.pontos=k})})()"); lines.push('INFO  servidor reserva: ' + of2);
  // região do usuário, com os serviços de verdade (centros das cidades): rotas entre cidades, busca e oficinas
  const T4 = (c) => js(c), CI = { Marialva: '{lat:-23.4853,lng:-51.7918}', Sarandi: '{lat:-23.4441,lng:-51.8739}', Maringa: '{lat:-23.4205,lng:-51.9333}' };
  for (const [a, b] of [['Marialva', 'Sarandi'], ['Marialva', 'Maringa'], ['Sarandi', 'Maringa']]) { const t = await T4(`getRoutes(${CI[a]},${CI[b]}).then(l=>JSON.stringify(l.map(x=>[x.cost,(x.m/1000).toFixed(1)+' km',Math.round(x.s/60)+' min',x.hw|0])),e=>'ERRO '+e.message)`); ok('rota ' + a + ' → ' + b + ' sem rodovia primeiro', /^\[\[/.test(t) && JSON.parse(t)[0][3] === 0, t); }
  for (const q of ['oficina de scooter em Curitiba', 'onde conserta scooter em Recife', 'loja de scooter em Manaus', 'oficina em São Paulo']) { const t = await T4(`Promise.resolve(shopAsk(flat(${JSON.stringify(q)}))).then(a=>a+' | '+([...$('ai-msgs').children].map(x=>x.textContent).filter(x=>/^Achei|^Não/.test(x)).at(-1)||'').slice(0,160).replace(/\\n/g,' '))`); ok(q, /Achei \d+ locais em/.test(t), t); }
  for (const [a, at] of Object.entries(CI)) {
    const h = await T4(`(async()=>{const at=${at},c=CATS[0];c.w='pronto socorro';const l=await byKind(at,c,'');return JSON.stringify([l.length,Math.round(Math.max(...l.map(x=>x.km))),l.slice(0,4).map(x=>x.name+' '+x.km.toFixed(1)+' km')])})().catch(e=>'ERRO '+e.message)`); ok('pronto socorro em ' + a, /^\[[1-9]/.test(h) && JSON.parse(h)[1] <= 40, h);
    const o = await T4(`repairs(${at}).then(l=>JSON.stringify([l.length,l.filter(x=>x.k==='e').length,Math.round(Math.max(...l.map(x=>x.km))),l.slice(0,4).map(x=>x.name+' '+x.km.toFixed(1)+' km')]),e=>'ERRO '+e.message)`); ok('oficinas em ' + a, /^\[/.test(o) && JSON.parse(o)[0] > 40 && JSON.parse(o)[1] >= 8 && JSON.parse(o)[2] <= 41, o);
    for (const q of ['Free Way Honda', 'rodoviária', 'Avenida Londrina, 850', 'evjapones', 'farmacia', 'mercado']) { const f = await T4(`(async()=>{const at=${at},q=${JSON.stringify(q)},c=CATS.find(x=>x[0].test(flat(q)));if(c)c.w=flat(q);let l=c?await byKind(at,c,''):[];if(!l.length)l=(await findPlaces(q,at)).list;return JSON.stringify([l.length,Math.round(Math.max(0,...l.map(x=>x.km))),l.slice(0,3).map(x=>x.name+', '+x.addr+' '+x.km.toFixed(1)+' km')])})().catch(e=>'ERRO '+e.message)`); ok('busca “' + q + '” em ' + a, /^\[[1-9]/.test(f) && JSON.parse(f)[1] <= 60, f); }
  }
  for (const [q, la1, lo1, a] of [['Avenida Cristóvão Colombo, 1099', -23.487294, -51.795189, 'Marialva'], ['r. honorata tereza da rocha 443', -23.476513, -51.792618, 'Marialva'], ['Av. Cristovao Colonbo 1099 marialva', -23.487294, -51.795189, 'Sarandi'], ['Rua XV de Novembro, 200, Curitiba', -25.4297, -49.2677, 'Marialva'], ['Avenida Paulista, 1578, São Paulo', -23.5615, -46.6559, 'Marialva'], ['Avenida Boa Viagem, 1000, Recife', -8.0999, -34.8836, 'Marialva'], ['Avenida Eduardo Ribeiro, 500, Manaus', -3.1318, -60.0236, 'Marialva']]) {
    const t = await T4(`findPlaces(${JSON.stringify(q)},${CI[a]}).then(f=>{const x=f.list[0];return x?JSON.stringify([Math.round(M([x.lat,x.lng],[${la1},${lo1}])),x.name,x.addr,f.list.length]):'nada'},e=>'ERRO '+e.message)`); ok('endereço “' + q + '”', /^\[/.test(t) && JSON.parse(t)[0] < (la1 > -10 || a === 'Marialva' && /,.*,/.test(q) ? 900 : 90), t);
  }
  for (const q of ['restaurante', 'padaria', 'banco', 'posto de gasolina']) { const t = await T4(`(async()=>{const c=CATS.find(x=>x[0].test(${JSON.stringify(q)}));c.w=${JSON.stringify(q)};const t0=Date.now(),l=await byKind(${CI.Marialva},c,'');return JSON.stringify([l.length,Math.round(Math.max(...l.map(x=>x.km))),Date.now()-t0,l.slice(0,3).map(x=>x.name+', '+x.addr+' '+x.km.toFixed(1)+' km')])})().catch(e=>'ERRO '+e.message)`); ok('atalho ' + q, /^\[[1-9]/.test(t) && JSON.parse(t)[1] <= 40, t); }
  { const Q = async (q) => { await js("$('ai').open||$('ai').showModal()"); return js(`ask(${JSON.stringify(q)}).then(a=>a+' | '+$('ai-msgs').querySelectorAll('.gp').length)`); };
    await js("window.__p=prev;prev=lastFix={lat:-23.4853,lng:-51.7918,t:Date.now(),v:0};ROT.learnCity()"); await wait(3000);
    for (const [q, re] of [['tô com fome', /tipo de comida/], ['pizza', /Achei .*pizza.*\| [1-9]/], ['oficina de scooter perto de mim', /Achei .*locais.*\| [1-9]/], ['tem farmácia aqui perto?', /farmácia.*\| [1-9]/], ['meu nome é Vinicius', /Prazer, Vinicius/], ['lembra que eu gosto de sushi', /você gosta de sushi/], ['onde eu estou?', /perto de .+(São Paulo|Marialva)/], ['mano tô na larica', /tipo de comida/], ['cadê um borracheiro por aqui', /Achei .*locais/], ["where can i fix my scooter", /found \d+ places/], ['eu caí da scooter', /Se machucou/], ['me machuquei', /192/]]) { await js("prev.t=Date.now()"); const t = await Q(q); ok('conversa: ' + q, re.test(t), t.slice(0, 260)); if (/pizza|machuquei/.test(q)) { await wait(600); shot(q === 'pizza' ? '5h-pizza' : '5i-queda'); } }
    await js("$('ai-msgs').replaceChildren();prev.t=Date.now()"); const t = await Q('me leva na rua da consolacao 1200 sao paulo'); let on = ''; for (let i = 0; i < 20; i++) { await wait(1500); await js("if(prev)prev.t=Date.now()"); on = await js("JSON.stringify([N&&N.to.name,N&&N.on,N&&N.state,$('ai').open])"); if (/true,"pronta"/.test(on)) break; } ok('endereço falado já sai guiando', /true,"pronta",false/.test(on), t.slice(0, 160) + ' ' + on); shot('5j-guiando');
    await js("endNav();fullMap(false);prev=lastFix=window.__p;$('ai').open&&$('ai').close()"); await wait(500); }
  // conferência do caminho rua por rua, com mapa de verdade (o teste pesado de contramão roda fora do celular)
  await js("window.__p=prev;prev=lastFix={lat:-23.4853,lng:-51.7918,t:Date.now(),v:0};startRoute({name:'Sarandi',addr:'Centro',lat:-23.4441,lng:-51.8739})"); let aud = null; for (let i = 0; i < 30; i++) { await wait(2000); await js("if(prev)prev.t=Date.now()"); aud = JSON.parse(await js("JSON.stringify(N?{s:N.state,check:!!N.check,k:N.k,l:N.list.map(r=>[r.cost,Math.round(r.m),r.hw|0,r.contra,r.off,r.dirt,!!r.unsure])}:null)")); if (aud && aud.s === 'pronta' && !aud.check) break; }
  ok('caminho sem trilha e sem contramão', !!aud && aud.l && !aud.l[aud.k][2] && aud.l[aud.k][3] === 0 && aud.l[aud.k][4] !== null && aud.l[aud.k][4] < 120 && aud.k === 0 && !aud.l[aud.k][6], JSON.stringify(aud)); await wait(1500); shot('5g-conferido');
  // na próxima vez, o caminho da pessoa volta refeito pelo serviço de verdade
  await js("ROT.setPaths([]);N.track=(N.list.filter(r=>!r.hw).at(-1)||N.r).shape;N.t0=Date.now()-15*6e4;ROT.savePath(N);endNav();prev=lastFix={lat:-23.4853,lng:-51.7918,t:Date.now(),v:0};startRoute({name:'Sarandi',addr:'Centro',lat:-23.4441,lng:-51.8739})"); let mi = null; for (let i = 0; i < 30; i++) { await wait(2000); await js("if(prev)prev.t=Date.now()"); mi = JSON.parse(await js("JSON.stringify(N?{s:N.state,p:ROT.paths().map(p=>[p.m,p.n,p.cost]),l:N.list.map(r=>[!!r.mine,r.cost,Math.round(r.m),r.hw|0,r.contra,Math.round(ROT.alike(r.shape,ROT.paths()[0].shape)*100)]),t:document.querySelector('#nv').innerText.slice(0,500)}:null)")); if (mi && mi.s === 'pronta' && mi.l.length && !(await js('!!N.check'))) break; }
  ok('caminho aprendido volta na lista', !!mi && mi.l.some((x) => x[0] && !x[3] && x[5] > 80) && !mi.l[0][3] && /(Seu|seu) caminho/.test(mi.t), JSON.stringify(mi)); await wait(1500); shot('5h-aprendido'); await js("ROT.setPaths([]);endNav();fullMap(false);prev=lastFix=window.__p"); await wait(500);
  await T4("window.__p=prev;prev=lastFix={lat:-23.4853,lng:-51.7918,t:Date.now(),v:0};go('home');openDest()"); await wait(1500); shot('5e-atalhos'); await T4("openDest('avenida cristovao colombo 1099')"); await wait(3500); shot('5e-endereco'); await T4("$('dest').close();prev=lastFix={lat:-23.4853,lng:-51.7918,t:Date.now(),v:0};startRoute({name:'Free Way Honda',addr:'Avenida Londrina, 761 · Sarandi',lat:-23.4441,lng:-51.8739,phone:'4430000000'})"); await wait(14000); shot('5f-entre-cidades'); ok('botões do mapa', await T4("document.querySelectorAll('#nv .ey').length") === 2); await T4("$('nv').querySelector('[data-a=eu]').click()"); await wait(1500); const z1 = await T4('map.getZoom()'); await T4("$('nv').querySelector('[data-a=rota]').click()"); await wait(1500); const z2 = await T4('map.getZoom()'); ok('mira e rota inteira', z1 === 17 && z2 < 16, z1 + ' → ' + z2); await T4("endNav();fullMap(false);prev=lastFix=window.__p;drawRoute()"); await wait(500);
  // arrastar a Charlote com toque de verdade, direto do mapa pequeno
  {
  for (let i = 0; i < 4; i++) { sh('emu geo fix -46.638402 -23.545487 500 10 0'); await wait(1100); } await wait(6500); lines.push('INFO  parado: ' + await js('speedNow'));
  ok('rostinho no marcador', await js("(async()=>{const i=new Image();i.src='charlote-rosto.webp';await i.decode();return i.naturalWidth})()") === 1160);
  await js("endNav();fullMap(false);go('home');$('map-box').scrollIntoView({block:'center'});drawRoute()"); await wait(1500); shot('5i-inicio');
  const dens = await js('devicePixelRatio'), at0 = JSON.parse(await js("JSON.stringify((()=>{const r=$('route').getBoundingClientRect();return [r.left+34,r.top+r.height*.5]})())"));
  await js("window.__tp=null;addEventListener('pointerdown',e=>{window.__tp=[e.clientX,e.clientY]},{once:true,capture:true})"); sh(`shell input tap ${Math.round(at0[0] * dens)} ${Math.round(at0[1] * dens)}`); await wait(1200);
  const tp = JSON.parse(await js('JSON.stringify(__tp)')), offY = tp ? Math.round(at0[1] * dens) - tp[1] * dens : 0, hb = JSON.parse(await js("JSON.stringify((()=>{const e=document.querySelector('.her b');if(!e)return null;const r=e.getBoundingClientRect(),l=pin.getLatLng();return [r.left+r.width/2,r.top+r.height/2,l.lat,l.lng,isFull()]})())"));
  ok('Charlote no mapa pequeno', !!hb && !hb[4], JSON.stringify([tp, offY, hb]));
  if (hb) {
    const X = Math.round(hb[0] * dens), Y = Math.round(hb[1] * dens + offY); await js("window.__pk=0;window.__pc=0;addEventListener('pointermove',()=>{if(ROT.pk()&&ROT.pk().drag)window.__pk++});addEventListener('pointercancel',()=>window.__pc++)"); sh(`shell input swipe ${X} ${Y} ${X + Math.round(80 * dens)} ${Y + Math.round(90 * dens)} 1500`); await wait(500); shot('5j-soltou'); await wait(14000);
    const dr = JSON.parse(await js("JSON.stringify([__pk,__pc,isFull(),!!ROT.pk(),N&&N.state,N&&N.to.name,N&&N.to.addr,N&&N.to.lat,N&&N.to.lng,N&&N.r&&Math.round(N.r.m)])")); shot('5k-rota-arrastada');
    ok('arrastar a Charlote vira rota', dr[0] > 5 && dr[1] === 0 && dr[2] && !dr[3] && dr[4] === 'pronta' && Math.hypot(dr[7] - hb[2], dr[8] - hb[3]) > 0.0002 && !!dr[5], JSON.stringify(dr));
  }
  await js("endNav();fullMap(false)"); await wait(500);
  }
  parado('navegar');
  // bateria: parada não gasta, 0% de aparelho estranho não vale
  { const o0 = await js('O.m'), b0 = await js('Math.round(charge().left)'); for (let i = 0; i < 12; i++) { sh(`emu geo fix ${(-46.638402 + (i % 3) * 0.0004).toFixed(6)} -23.545487 500 6 0.4`); await wait(1000); } const o1 = await js('O.m'); ok('parada não conta km nem gasta bateria', o1 - o0 < 1 && (await js('Math.round(charge().left)')) === b0, (o1 - o0) + ' m, ' + b0 + '%');
    ok('0% de aparelho estranho não vale', await js("info('00002a19-0000-1000-8000-00805f9b34fb',new Uint8Array([0])),$('i-bat').textContent!=='0%'&&charge().mode!=='auto'")); }
  await js("finishTrip()"); await wait(500); await js("openRoutes('day')"); await wait(2500); shot('6-historico'); ok('salva a rota', await js('routes.length') >= 1); await js("$('rts').close()");

  parado('gps');
  // vozes medidas e áudio em texto
  for (let i = 0; i < 12; i++) { if (!(await js("NAT.recOk()==='' && !speechSynthesis.getVoices().some(v=>v.hz>0)"))) break; await js("NAT.measureVoices('pt-BR')"); await wait(6000); }
  await js("NAT.measureVoices('en-US')"); await wait(20000);
  await wait(15000); const vs = await js("JSON.stringify(speechSynthesis.getVoices().map(v=>[v.name,v.hz,v.off?'fora':'']))"); lines.push('INFO  vozes ' + vs);
  ok('acha voz feminina', await js("!!pickVoice() && (pickVoice().hz>=165 || speechSynthesis.getVoices().some(v=>speaker(v.name)===speaker(pickVoice().name)&&v.hz>=165))"), await js("pickVoice()&&pickVoice().name")); lines.push('INFO  áudio em texto neste aparelho: ' + await js('NAT.recOk()'));
  await js("$('ai').showModal();window.gr=[];natOn('rec',d=>gr.push([d.ms,d.wav.length]));NAT.recStart()"); await wait(3000); await js('NAT.recStop(true)'); await wait(1500); const gr = await js('JSON.stringify(gr)'); ok('grava áudio', JSON.parse(gr)[0]?.[0] > 1500, gr);
  await js("$('ai-rec').click()"); await wait(4000); shot('9a-gravando'); await js("$('rec-no').click()"); await wait(1500); ok('apaga a gravação', !(await js("$('ai-form').hidden")));
  await js("$('ai-talk').click()"); await wait(6000); shot('9b-conversa'); ok('conversa na mesma página', await js("$('live').offsetHeight<innerHeight*.45&&getComputedStyle($('ai-form')).display==='none'")); ok('conversa aberta', !(await js("$('live').hidden")), await js("$('lv-s').textContent")); await js("$('lv-end').click()"); await wait(1200); ok('conversa encerra', await js("$('live').hidden")); await js("$('ai').close()");
  parado('conversa');
  // 2.7: ouvir separando voz de barulho, volume que sobe e volta, câmera e telas novas
  await js("window.__ot=null;natOn('ouvTeste',d=>{__ot=d});NAT.ouvirTeste()"); for (let i = 0; i < 40 && !(await js('!!__ot')); i++) await wait(1500);
  { const o = await js('JSON.stringify(__ot)'), d = JSON.parse(o) || {}; ok('separa voz de barulho', !!d.voz && d.voz[1] >= 1 && d.barulho[1] === 0 && d.junto[1] >= 1, o); }
  { await js("window.__oa=null;window.__op=[];natOn('ouvAo',d=>{__oa=d});natOn('ouvAoParte',t=>{__op.push(t)});NAT.ouvirAoVivo()"); for (let i = 0; i < 25 && !(await js('!!__oa')); i++) await wait(1000); const o = await js('JSON.stringify([__oa,__op.length,__op.slice(0,3)])'), d = JSON.parse(o);
    if (await js('NAT.recOk()') && !(d[0] && !d[0].ok && /erro (9|11|12|13|14)/.test(d[0].why))) ok('entende enquanto a pessoa fala', !!d[0] && d[0].ok && d[0].ms < 3500, o); else lines.push('INFO  entende enquanto fala (sem reconhecedor aqui): ' + o); }
  { const o = await js("(async()=>{const z=(n)=>new Promise(r=>setTimeout(r,n));const v0=voice;voice=true;$('ai').close();listen();await z(3500);const a=NAT.ouvindo();await z(5000);const b=NAT.ouvindo();voice=false;await z(1800);const c=NAT.ouvindo();voice=v0;return JSON.stringify([a,b,c,NAT.recOk(),NAT.has('mic'),$('gate').hidden,!!LV,!!R])})()"), d = JSON.parse(o); ok('escuta contínua fica ligada e desliga', d[0] && d[1] && !d[2], o); }

  { await js("NAT.volume(40);window.__vv=[];window.__vi=setInterval(()=>__vv.push(NAT.somAgora()),150);void speak('Em duzentos metros, vire à direita na Avenida Brasil.')"); await wait(9000); const o = await js("(clearInterval(__vi),JSON.stringify([Math.min(...__vv),Math.max(...__vv),NAT.somAgora()]))"), d = JSON.parse(o); ok('a fala não mexe no volume da pessoa', d[0] === d[1] && d[2] === d[0] && d[0] > 30, o); }
  // quanto o aplicativo usa do processador, com e sem a economia de bateria
  { const cpu = async (s) => { const o = sh(`shell top -b -q -n 2 -d ${s} -m 60 -o PID,%CPU,ARGS`).split('\n'), k = o.findIndex((l, i) => i > 5 && l.trim().split(/\s+/)[0] === o[0].trim().split(/\s+/)[0]); const l = o.slice(Math.floor(o.length / 2)); const sum = (re) => l.filter((x) => re.test(x)).reduce((a, x) => a + (+x.trim().split(/\s+/)[1] || 0), 0); return [Math.round(sum(/scooterslist/)), Math.round(sum(/sandboxed|webview/)), Math.round(sum(/surfaceflinger|composer|allocator/))]; };
    await js("$('ai').close();go('inicio')"); const r = {}; for (const [n, q] of [['sem', true], ['com', false]]) { await js(`window.__semPoupar=${q}`); await wait(q ? 3000 : 24000); r[n] = await cpu(8); } { await js("NAT.media('pause','')"); await js(`window.__c0=[prev&&prev.lat||-23.5455,prev&&prev.lng||-46.6384];window.__k=0;window.__semPoupar=false;window.__pi=setInterval(()=>{__k++;onPos({coords:{latitude:__c0[0]+__k*7/111195,longitude:__c0[1],accuracy:5,speed:7},timestamp:Date.now()})},1000);fullMap(true)`); await wait(3000); r.andando = await cpu(10); await js('window.__semPoupar=true'); await wait(2500); r.andando_antes = await cpu(10); await js('window.__semPoupar=false;clearInterval(__pi);fullMap(false)'); await wait(1500); }
    lines.push('INFO  processador parado na tela inicial [app, página, tela] ' + JSON.stringify(r) + ' ' + await js("document.body.className")); }
  { await js("localStorage.setItem('scooters-voz-pt','__fish');void nina27.start()"); for (let i = 0; i < 60 && (await js('nina27.st()')) !== 'pronta' && (await js('nina27.st()')) !== 'nao'; i++) await wait(2000); ok('voz da Charlote no celular', await js("nina27.st()") === 'pronta', await js('JSON.stringify(nina27.info())'));
    const o = await js("(async()=>{const t=Date.now();const u=await nina27.say('Em 300 metros, vire à direita, na Avenida Brasil.',true);const b=await (await fetch(u)).blob();return JSON.stringify([b.size,Date.now()-t])})()"); ok('voz da Charlote fala', (JSON.parse(o)[0] || 0) > 150000, o); try { const h = await js("(async()=>{const u=await nina27.say('Oi! Eu sou a Charlote. Em 300 metros, vire à direita, na Avenida dos Cardeais.',true);const b=new Uint8Array(await (await fetch(u)).arrayBuffer());let t='';for(let i=0;i<b.length;i+=32768)t+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(t)})()"); writeFileSync(`${OUT}/nina.wav`, Buffer.from(h, 'base64')); } catch (e) {} }
  { const o = await js("(async()=>{const a=NAT.claras(),t=Date.now();await phoneSpeak('Em trezentos metros, vire à direita na Avenida Brasil.');const b=Date.now()-t;const p=phoneSpeak('Esta frase vai ser interrompida no meio, para conferir.');await new Promise(r=>setTimeout(r,900));speechSynthesis.cancel();const q=Date.now();await p;return JSON.stringify([NAT.claras()-a,b,Date.now()-q])})()"), d = JSON.parse(o); ok('voz do celular nítida', d[0] >= 1 && d[1] > 1800 && d[1] < 15000, o); ok('para quando mandam parar', d[2] < 1500, o); }
  { // rota começando parado, perto da curva, com o som zerado e o "Não perturbe" ligado
    sh('shell cmd notification set_dnd priority'); await js("window.__p9=prev;prev=lastFix={lat:-23.4853,lng:-51.7918,t:Date.now(),v:0};speedNow=0;fullMap(true);window.__say=[];{const f=phoneSpeak;window.__ps=f;phoneSpeak=async(t)=>{const a=Date.now();await f(t);__say.push([t,Date.now()-a])}};startRoute({name:'Sarandi',addr:'Centro',lat:-23.4441,lng:-51.8739})");
    for (let i = 0; i < 25; i++) { await wait(2000); await js("if(prev)prev.t=Date.now()"); if (await js("!!N&&N.state==='pronta'&&!N.check")) break; }
    await js("N.r.man.unshift({at:50,ic:'right',pt:'vire à direita na Rua Teste',st:'Rua Teste'})"); await wait(9000); { const m = JSON.parse(await js('NAT.audio()')).media; if (m && m.playing) { await js("NAT.media('pause','')"); await wait(2500); } } await js("ROT.log27.length=0;NAT.volume(50);window.__vv=[];window.__vi=setInterval(()=>__vv.push(NAT.somAgora()),150);window.__t0=Date.now();window.__t1=0;{const A=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!__t1)__t1=Date.now();return A.call(this)}};beginNav()"); await wait(1500); shot('12-inicio'); for (let i = 0; i < 25 && !(await js('ROT.log27.length')); i++) await wait(1000);
    const o = await js("(clearInterval(__vi),JSON.stringify([ROT.log27.slice(0,2).map(l=>[l[1],l[2],l[3],l[4]]),Math.max(...__vv),NAT.somEstado(),__t1?__t1-__t0:-1,__say.length,nina27.info(),musicOn(),fishOk,wantsFish(),JSON.stringify(au.media||''),navigator.onLine]))"), d = JSON.parse(o); ok('fala a primeira curva parado', !!d[0][0] && d[0][0][1] && /^Vamos l/.test(d[0][0][2]) && /Rua Teste/.test(d[0][0][2]), o); ok('guia sem mexer no volume', Math.abs(d[1] - 50) < 8, String(d[1])); ok('voz da Charlote começa logo', d[3] >= 0 && d[3] < 2500, 'ms ' + d[3]);
    sh('shell cmd notification set_dnd none'); await wait(1500); await js('som27(false)'); await wait(600); ok('avisa que o celular está calado', await js("!!document.querySelector('.som27.no')"), await js('NAT.somEstado()')); sh('shell cmd notification set_dnd off'); await js("phoneSpeak=__ps;endNav();NAT.volume(60);prev=__p9"); await wait(1500); }
  for (const [k, f] of [['mapas', 'openMaps'], ['ouvir', 'openEar'], ['aulas', 'openLearn'], ['leis', 'openLaw']]) { await js(`go('config');ROT.${f}()`); await wait(1200); shot('12-' + k); ok('tela ' + k, await js("(()=>{const d=[...document.querySelectorAll('dialog[open]')].at(-1);return !!d&&d.scrollWidth<=d.clientWidth+1})()")); await js("[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close())"); }
  await js("ROT.openLesson('retrovisor')"); await wait(1000); shot('12-espelho'); await js("[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close())");
  sh(`shell pm grant ${APP} android.permission.CAMERA`); await js("fullMap(true)"); await wait(1500);
  { const o = await js("(async()=>{try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});const n=s.getVideoTracks().length;s.getTracks().forEach(t=>t.stop());return 'video '+n}catch(e){return e.name}})()"); ok('câmera abre no app', o === 'video 1', o); }
  await js("sheet='avisar';paintNav()"); await wait(900); shot('12-marcar'); { const o = await js("(()=>{const b=document.querySelector('#nv [data-cm=manual]');b.click();const m=read('scooters-marcar');document.querySelector('#nv [data-cm=cam]').click();return JSON.stringify([m,read('scooters-marcar')])})()"); ok('câmera ou manual', o === '["manual","cam"]', o); } await js("sheet='';paintNav()");
  await js("ROT.openCam('buraco')"); await wait(5000); shot('12-camera'); { const o = await js("(()=>{const c=document.querySelector('.cv27'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let a=0,z=0;for(let i=3;i<d.length;i+=4096){z++;a+=d[i]>250}return JSON.stringify([c.width,c.height,a/z])})()"); ok('imagem da câmera na tela', JSON.parse(o)[2] > 0.95, o); } await js("[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close());fullMap(false);go('home')");
  { await js("$('ai').open&&$('ai').close();window.__p2=prev;prev=lastFix={lat:-23.4853,lng:-51.7918,t:Date.now(),v:0};regionNow=async()=>({lat:-23.4853,lng:-51.7918});openDest()"); await js("$('dest-q').value='Supermercado Camilo';void search()"); for (let i = 0; i < 20; i++) { await wait(1500); if (await js("!!document.querySelector('.add27')")) break; } shot('13-camilo'); const o = await js("$('dest-l').innerText.slice(0,260)"); lines.push('INFO  busca Camilo: ' + o.replace(/\n/g, ' | ')); ok('acha o Camilo de Marialva', /Massuo/.test(o), o.slice(0, 160)); ok('dá para ensinar um lugar', await js("!!document.querySelector('.add27')")); await js("$('dest').close();prev=lastFix=window.__p2"); }
  { await js("window.__p3=prev;track.park={q:'-23.546200,-46.637000',acc:5,when:'30/12/2026, 09:37:00'};keep();renderTrack();$('park-open').onclick()"); for (let i = 0; i < 20; i++) { await wait(1500); if (await js("!!N&&N.state==='pronta'")) break; } await wait(1200); shot('14-estacionar'); const o = await js("JSON.stringify(N?[isFull(),N.state,N.mode,!!(N.r&&N.r.foot),N.r&&Math.round(N.r.m),!!(N.r&&N.r.straight),document.querySelectorAll('#route path.fl27a').length]:null)"), d = JSON.parse(o); ok('estacionar abre no nosso mapa', !!d && d[0] && d[1] === 'pronta' && d[3] && d[6] > 0, o); await js("endNav();fullMap(false);track.park=null;keep();renderTrack()"); }
  parado('novidades 2.7');
  // buraco confirmado continua no mapa em todos os caminhos
  { await js("window.__p5=prev;prev=lastFix={lat:-23.4853,lng:-51.7918,t:Date.now(),v:0};fullMap(true);startRoute({name:'Teste',addr:'',lat:-23.4990,lng:-51.7810})"); for (let i = 0; i < 25; i++) { await wait(2000); await js("if(prev)prev.t=Date.now()"); if (await js("!!N&&N.state==='pronta'&&!N.check")) break; }
    const o = await js("(async()=>{if(!N||!N.r)return 'sem rota';const old=read('scooters-avisos'),s=N.r.shape[N.r.shape.length>>1];write('scooters-avisos',[{id:'ci1',k:'buraco',la:s[0],lo:s[1],t:Date.now()-864e6,f:1}]);const c=[];for(const r of N.list){N.r=r;putAlertsLocal();markKey='';drawNav(true);await nap(500);c.push([...document.querySelectorAll('.mk b')].filter(e=>e.style.background==='rgb(146, 64, 14)').length)}write('scooters-avisos',old);return JSON.stringify(c)})()"); shot('13-buraco'); ok('buraco em todos os caminhos', o === 'sem rota' || JSON.parse(o).every((x) => x === 1), o); await js("endNav();prev=window.__p5;markKey='';drawNav()"); }
  // clima medido na estação do aeroporto e os cartões
  { const o = JSON.parse(await js("(async()=>{const p=natOnce('clima',20000);NAT.clima(-23.5,-51.8);const l=await p,e=l&&ROT.estacao27(l,{lat:-23.4853,lng:-51.7918});return JSON.stringify([l&&l.length,e&&[e.nome,e.km,e.temp,Math.round((Date.now()-e.t)/6e4)],(l||[]).slice(0,3).map(x=>x.rawOb)])})()")); ok('clima medido no aeroporto', o[0] > 0, JSON.stringify(o));
    await js("$('ai').open||$('ai').showModal();weather=null;ask('como está o clima?')"); for (let i = 0; i < 20; i++) { await wait(1000); if (await js("!!document.querySelector('.k27 .ceu')")) break; } await wait(1500); shot('13-clima'); ok('cartão do clima', await js("!!document.querySelector('.k27 .ceu')&&JSON.stringify(ROT.clima27())") !== false, await js("JSON.stringify(ROT.clima27())"));
    await js("ask('posso sair agora?')"); await wait(3500); shot('13-posso-sair'); ok('cartão posso sair', await js("!!document.querySelector('.k27 .po')")); await js("ask('previsão da semana')"); await wait(3500); shot('13-semana'); ok('cartão da semana', await js("document.querySelectorAll('.k27 .di').length>4")); await js("hush();$('ai').close()"); }
  // bloqueio, voz, cópia
  ok('fala termina', await js("Promise.race([phoneSpeak('Oi').then(()=>true),new Promise(r=>setTimeout(()=>r(false),15000))])"), 'vozes ' + await js('speechSynthesis.getVoices().length'));
  ok('voz com reforço de volume', await js('NAT.boosted()||NAT.claras()>0') === true);
  await js("write('scooters-lock',null);(async()=>{const s=rand(16);write('scooters-lock',{salt:b64(s),hash:await hashPin('1234',s),len:4,bio:null,face:null})})()"); await wait(1200);
  sh(`shell am force-stop ${APP}`); sh(`shell am start -W -n ${APP}/.MainActivity`); await attach(); await wait(20000); shot('7-bloqueio');
  ok('abre bloqueado', !(await js("$('gate').hidden"))); await js("for(const k of '1234')$('pad').querySelector('[data-k=\"'+k+'\"]').click()"); await wait(1500); ok('senha abre', await js("$('gate').hidden"));
  ok('dados ficam salvos', await js('routes.length') >= 1);
  await js("go('config')"); await wait(1200); await js("scrollTo(0,$('voice-list').getBoundingClientRect().top+scrollY-150)"); await wait(1500); shot('8-ajustes');
  await js("go('home');$('ai').showModal();ask('minha moto perdeu força')"); await wait(1500); shot('9-charlote'); await js("$('ai').close()");
  // avisos
  const nts = () => sh('shell cmd notification list').split('\n').filter((x) => { const m = x.match(/\|br\.scooterslist\.app\|(\d+)\|/); return m && +m[1] >= 7 && +m[1] <= 60; });
  // fones de ouvido: sem fone aqui, confere os caminhos do botão e do comando de voz
  await js("go('home');endTalk();$('ai').close();window.__calls=0;natOn('call',()=>{__calls++});mp.pause();NAT.media('pause','')"); for (let i = 0; i < 12 && await js('NAT.audio().includes("\\"active\\":true")'); i++) await wait(1000); lines.push('INFO  som antes do fone: ' + (await js('NAT.audio()')).slice(0, 200));
  sh('shell input keyevent 79'); await wait(2500); const c1 = JSON.parse(await js("JSON.stringify([__calls,!!LV,$('ai').open,NAT.fone(),NAT.foneMic()])")); ok('botão do fone chama a Charlote', c1[0] === 1 && c1[2], JSON.stringify(c1)); shot('8c-fone'); await js("endTalk();$('ai').close()"); await wait(800);
  sh('shell input keyevent HOME'); await wait(1200); sh(`shell am start -W -a android.intent.action.VOICE_COMMAND -n ${APP}/.MainActivity`); await wait(3000); const c2 = JSON.parse(await js("JSON.stringify([__calls,$('ai').open])")); ok('comando de voz do fone abre a Charlote', c2[0] === 2 && c2[1], JSON.stringify(c2)); lines.push('INFO  quem atende o comando de voz: ' + sh('shell cmd package query-activities --brief -a android.intent.action.VOICE_COMMAND').replace(/\s+/g, ' ').slice(0, 300)); await js("endTalk();$('ai').close()"); await wait(600);
  await js("go('config');scrollTo(0,1e6)"); await wait(1200); shot('8b-empresa'); ok('nome da empresa no fim', /Charlote Tecnology Corporation©[\s\S]*2\.8/.test(await js("$('corp').innerText"))); await js("go('config');$('ntc-test').click()"); await wait(2500); ok('exemplo de aviso', nts().length === 1); { const f = []; for (let i = 0; i < 5; i++) { await js("$('ntc-test').click()"); await wait(900); f.push([await js("$('ntc-note').textContent"), nts().length, (sh('shell dumpsys notification --noredact').match(/android\.title=String \(([^)]*)/g) || []).join()]); } ok('cada exemplo traz outra frase', new Set(f.map((x) => x[0])).size === 5 && new Set(f.map((x) => x[2])).size >= 4 && f.every((x) => x[1] === 1), JSON.stringify(f).slice(0, 500)); } sh('shell cmd statusbar expand-notifications'); await wait(3000); shot('10-aviso'); sh('shell cmd statusbar collapse'); await wait(800);
  sh('root'); await wait(5000); sh('shell service call notification 1'); sh('shell input keyevent HOME'); await wait(2500);
  const fire = () => sh(`shell am broadcast -n ${APP}/.Avisos -a br.scooterslist.app.AVISO`);
  sh(`shell am broadcast -n ${APP}/.Avisos -a br.scooterslist.app.FECHAR`); await wait(1500); ok('"Agora não" fecha', nts().length === 0);
  sh('shell settings put global auto_time 0'); sh('shell date 122915302026.00'); await wait(1500); fire(); await wait(2500); ok('aviso com o app fechado', nts().length === 1, sh('shell date')); sh('shell cmd statusbar expand-notifications'); await wait(2500); shot('11-aviso-fora'); sh('shell cmd statusbar collapse');
  // app encerrado de vez: o alarme do Android tem que acordar um processo novo e mostrar o aviso
  sh(`shell am broadcast -n ${APP}/.Avisos -a br.scooterslist.app.FECHAR`); await wait(800); const at = () => +(sh(`shell cat /data/data/${APP}/shared_prefs/avisos.xml`).match(/name="at" value="(\d+)"/) || [])[1];
  const t1 = at(), pid1 = sh(`shell pidof ${APP}`); sh(`shell kill -9 ${pid1}`); await wait(1500); const dead = sh(`shell pidof ${APP}`); sh(`shell date @${Math.round(t1 / 1000) + 3700}`); for (let i = 0; i < 20 && !nts().length; i++) await wait(1500);
  ok('alarme chega com o app encerrado', t1 > 0 && nts().length === 1, `${pid1} → ${dead || 'morto'} → ${sh(`shell pidof ${APP}`)} | ${sh('shell date')}`); ok('já marcou o próximo', at() > t1 + 60000, String(at() - t1));
  sh(`shell am broadcast -n ${APP}/.Avisos -a br.scooterslist.app.FECHAR`); await wait(800); sh('shell date 122903302026.00'); await wait(1000); fire(); await wait(2000); ok('silêncio de madrugada', nts().length === 0); sh('shell date 122915302026.00');
  { const now = +sh('shell date +%s') * 1000; sh(`shell am broadcast -n ${APP}/.Avisos -a br.scooterslist.app.FECHAR`); await wait(500);
    sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(5000); ws = null; await attach(); if (!(await js("$('gate').hidden"))) await js("for(const k of '1234')$('pad').querySelector('[data-k=\"'+k+'\"]').click()"); await wait(1500);
    await js(`ROT.hold=true;NAT.smart(JSON.stringify([{key:'t1',at:${now + 3600000},until:${now + 7200000},title:'🔌 Carregue hoje à noite',text:'Teste do aviso',screen:'rotina'}]))`); await wait(600); const sa = await js('NAT.smartAt()'); sh('shell input keyevent HOME'); await wait(1500);
    const keep = sh(`shell cat /data/data/${APP}/shared_prefs/avisos.xml`); sh(`shell date @${Math.round(now / 1000) + 3660}`); let n2 = ''; for (let i = 0; i < 25; i++) { await wait(1500); n2 = sh('shell dumpsys notification --noredact'); if (/Carregue hoje/.test(n2)) break; }
    ok('aviso com hora certa chega com o app fechado', sa > 0 && /Carregue hoje/.test(n2), sa + ' ' + /t1/.test(keep) + ' ' + sh('shell date')); sh('shell cmd statusbar expand-notifications'); await wait(2000); shot('11b-aviso-certo'); sh('shell cmd statusbar collapse'); sh('shell date 122915302026.00'); }
  sh(`shell am start -W -n ${APP}/.MainActivity --es aviso checklist`); await wait(6000); ws = null; await attach(); if (!(await js("$('gate').hidden"))) { await js("for(const k of '1234')$('pad').querySelector('[data-k=\"'+k+'\"]').click()"); } await wait(2500); ok('toque no aviso abre a parte certa', await js("document.querySelector('section.active').id") === 't-check');
  sh('shell service call notification 1'); await wait(800); const sobra = nts().length; await js('setNtc({ride:true})'); await move(8); sh('shell input keyevent HOME'); await wait(1500); fire(); await wait(2000); ok('silêncio durante o passeio', nts().length === 0, 'antes ' + sobra + ', depois ' + nts().join(' ; ').slice(0, 300));
  // perguntas de verdade para a IA publicada, com rotas de exemplo (gasta créditos: só em um dos aparelhos)
  if (process.env.IA && sh('shell getprop ro.build.version.sdk') === '33') {
    await js(`(async()=>{for(const r of [...routes])await routeDb('readwrite',o=>o.delete(r.id));routes=[];const n=new Date(),at=(d,h)=>+new Date(n.getFullYear(),n.getMonth(),n.getDate()-d,h);for(const [d,h,min,m,mv,mx,sp] of [[0,8,14,4300,790,9.4,7],[1,17,21,6200,1150,10.1,10],[5,9,12,3100,640,9,5],[9,9,30,11800,1700,12.2,19],[44,10,30,8900,1650,9,14],[57,7,8,1500,420,6.5,3]]){const r={start:at(d,h),end:at(d,h)+min*6e4,m,moving:mv,max:mx,spent:sp,pts:[]};r.id=await routeDb('readwrite',o=>o.add(r));routes.push(r)}setBase(63);check.marks={0:'ok',1:'bad'};weather=null;turns.length=0})()`);
    const IA = [];
    for (const p of ['compare meus passeios deste mês com o mês passado e diga em qual gastei mais bateria por km', 'com essa bateria eu consigo repetir a minha maior rota e voltar para casa?', 'por que gastei mais bateria no dia da maior rota?', 'amanhã é melhor sair de manhã ou à tarde, olhando a chuva e o calor?', 'faz um resumo da minha moto hoje: bateria, checklist, passeios e clima', 'os meus pneus estão ok no checklist? já conferi os freios, então marca como ok', 'pode abaixar um pouquinho o som para vinte e cinco por cento?', 'me leva naquela parte onde ficam os gráficos da bateria, por favor, charlote', 'qual é o CEP da minha casa?', 'how many kilometers did I ride yesterday, and what was my top speed?', 'explica em poucas palavras o que é um BMS de bateria de scooter']) {
      IA.push('? ' + p + '\n> ' + await say(p) + '\n  [' + await js("[document.querySelector('section.active').id,JSON.stringify(check.marks),turns.length].join(' ')") + ']'); await wait(4200); writeFileSync(`${OUT}/ia.txt`, IA.join('\n\n'));
    }
    writeFileSync(`${OUT}/ia-dados.json`, await js('JSON.stringify(aiContext())')); ok('IA respondeu', IA.every((x) => !/não consegui falar|não sei responder/i.test(x)));
  }
} catch (e) { ok('roteiro', false, e.stack); }
ok('sem erros na página', !errs.length, errs.slice(0, 5).join(' | '));
const crash = sh('logcat -d -b crash'); ok('sem travamento', !crash.includes(APP), crash.slice(0, 1500));
sh('root'); await wait(4000); const anr = sh('shell "cat /data/anr/anr_* 2>/dev/null"'); if (/Cmd line: br.scooterslist.app/.test(anr)) { ok('sem ficar parado', false); writeFileSync(`${OUT}/anr.txt`, anr); }
writeFileSync(`${OUT}/resultado.txt`, lines.join('\n')); writeFileSync(`${OUT}/log.txt`, sh('logcat -d -t 4000'));
process.exit(bad ? 1 : 0);
