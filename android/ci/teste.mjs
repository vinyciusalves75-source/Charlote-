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
const js = async (e) => { const r = await Promise.race([cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true, userGesture: true }), wait(25000).then(() => ({ result: { result: { value: 'TEMPO' } } }))]); return r.result?.exceptionDetails ? 'EXC ' + JSON.stringify(r.result.exceptionDetails.exception?.description) : r.result?.result?.value; };
const geo = (la, lo) => sh(`emu geo fix ${lo.toFixed(6)} ${la.toFixed(6)} 500 10 12`);
try {
  sh('logcat -c');
  for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'POST_NOTIFICATIONS', 'RECORD_AUDIO', 'BLUETOOTH_CONNECT', 'BLUETOOTH_SCAN']) sh(`shell pm grant ${APP} android.permission.${p}`);
  geo(-23.55, -46.63);
  sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(1500); shot('0-abertura'); await attach(); await wait(20000); shot('1-inicio');
  ok('página dentro do APK', await js('!!NAT && VERSION') === '2.0');
  ok('banco local', await js("routeDb('readonly',o=>o.count())") >= 0);
  const a = JSON.parse(await js('NAT.audio()')); ok('lê o som', Array.isArray(a.outs) && typeof a.vol === 'number', JSON.stringify(a));
  await js('NAT.volume(40)'); await wait(400); const v = JSON.parse(await js('NAT.audio()')).vol; ok('muda o volume', Math.abs(v - 40) < 8, String(v));

  // música em outro app
  sh('shell am start -W -n br.scooterslist.player/.Main'); await wait(2500); sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(2500);
  const log = () => sh('logcat -d -s TOCADOR:I');
  await js("NAT.media('pause','')"); await wait(1200); ok('pausa outro app sem permissão', /PAUSE/.test(log()));
  await js("NAT.media('play','')"); await wait(1200); ok('toca outro app sem permissão', /PLAY/.test(log()));
  await js("NAT.media('next','')"); await wait(1200); ok('pula música sem permissão', /NEXT/.test(log()));
  sh(`shell cmd notification allow_listener ${APP}/${APP}.MediaAccess`); await wait(2500);
  const m = JSON.parse(await js('NAT.audio()')); ok('mostra a música', m.access && m.media && /Musica 2/.test(m.media.title), JSON.stringify(m.media));
  await js("$('mus-open').onclick()"); await wait(9000); shot('2-musica');
  await js("$('ap-next').click()"); await wait(1800); ok('botão próxima', await js("$('ap-t').textContent") === 'Musica 3', await js("$('ap-t').textContent"));
  await js("$('mus').close()");
  const say = async (t) => js(`ask(${JSON.stringify(t)})`);
  ok('Charlote pausa', /pausada/.test(await say('pausa a música'))); await wait(1200); ok('  e pausou mesmo', !JSON.parse(await js('NAT.audio()')).media.playing);
  ok('Charlote diz a música', /Musica 3/.test(await say('que música é essa?')));
  await say('toca música'); await wait(1200); ok('Charlote toca', JSON.parse(await js('NAT.audio()')).media.playing);
  ok('Charlote volume', /30%/.test(await say('volume 30')));

  // conexões
  await js("$('connect').click()"); await wait(9000); shot('3-conexoes'); const cap = async (n) => { const r = await Promise.race([cmd('Page.captureScreenshot', { format: 'png' }), wait(15000)]); if (r?.result?.data) writeFileSync(`${OUT}/${n}.png`, Buffer.from(r.result.data, 'base64')); }; await cap('3b-conexoes'); ok('abre conexões', await js("$('con').open"), await js("$('con').innerText.replace(/\\n/g,' ').slice(0,160)"));
  sh('shell input keyevent BACK'); await wait(800); ok('botão voltar fecha', !(await js("$('con').open")));

  // GPS com o app aberto e com a tela apagada
  let la = -23.55; const move = async (n) => { for (let i = 0; i < n; i++) { la += 0.00005; geo(la, -46.63); await wait(1000); } };
  await move(12); const d1 = await js('T.d'); ok('conta km com o app aberto', d1 > 20, Math.round(d1) + ' m'); shot('4-percurso');
  ok('serviço de GPS ligado', /TrackService/.test(sh(`shell dumpsys activity services ${APP}`)));
  sh('shell input keyevent POWER'); await wait(1500); ok('tela apagada', /mWakefulness=(Asleep|Dozing)/.test(sh('shell dumpsys power')));
  await move(25); sh('shell input keyevent WAKEUP'); await wait(500); sh('shell wm dismiss-keyguard'); sh(`shell am start -W -n ${APP}/.MainActivity`); await wait(3500);
  const d2 = await js('T.d'); ok('conta km com a tela apagada', d2 - d1 > 80, Math.round(d2 - d1) + ' m'); shot('5-depois');
  await js("finishTrip()"); await wait(500); await js("openRoutes('day')"); await wait(2500); shot('6-historico'); ok('salva a rota', await js('routes.length') >= 1); await js("$('rts').close()");

  // bloqueio, voz, cópia
  ok('fala termina', await js("Promise.race([phoneSpeak('Oi').then(()=>true),new Promise(r=>setTimeout(()=>r(false),15000))])"), 'vozes ' + await js('speechSynthesis.getVoices().length'));
  await js("write('scooters-lock',null);(async()=>{const s=rand(16);write('scooters-lock',{salt:b64(s),hash:await hashPin('1234',s),len:4,bio:null,face:null})})()"); await wait(1200);
  sh(`shell am force-stop ${APP}`); sh(`shell am start -W -n ${APP}/.MainActivity`); await attach(); await wait(20000); shot('7-bloqueio');
  ok('abre bloqueado', !(await js("$('gate').hidden"))); await js("for(const k of '1234')$('pad').querySelector('[data-k=\"'+k+'\"]').click()"); await wait(1500); ok('senha abre', await js("$('gate').hidden"));
  ok('dados ficam salvos', await js('routes.length') >= 1);
  await js("go('config')"); await wait(1200); shot('8-ajustes');
  await js("go('home');$('ai').showModal();ask('minha moto perdeu força')"); await wait(1500); shot('9-charlote');
} catch (e) { ok('roteiro', false, e.stack); }
ok('sem erros na página', !errs.length, errs.slice(0, 5).join(' | '));
const crash = sh('logcat -d -b crash'); ok('sem travamento', !crash.includes(APP), crash.slice(0, 1500));
writeFileSync(`${OUT}/resultado.txt`, lines.join('\n')); writeFileSync(`${OUT}/log.txt`, sh('logcat -d -t 4000'));
process.exit(bad ? 1 : 0);
