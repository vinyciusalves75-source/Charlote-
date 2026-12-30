import re,json,shutil,subprocess
subprocess.run(['python3','/tmp/v5.py'],check=True,stdout=subprocess.DEVNULL)
s=open('/tmp/v4/index.html').read()
def rep(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:110],s.count(a)); s=s.replace(a,b)
i=s.index('</style>'); s=s[:i]+open('/tmp/nav.css').read()+s[i:]
i=s.rindex('</body>'); s=s[:i]+'<script>\n'+open('/tmp/navi.js').read()+'</script>\n'+s[i:]
rep("'1.30'","'1.33'")
i=s.index("const NOTES = ["); j=s.index("];",i)
NT=['Busca mostra os lugares da sua cidade e região','Muito mais oficinas, com telefone e filtro de elétricas','Rota sem rodovia ou pela rodovia, você escolhe','Navegação com a Charlote guiando por voz','Cálculo da bateria antes e durante o caminho','Semáforos, radares e interdições no mapa']
s=s[:i]+"const NOTES = ["+', '.join("'%s'"%x for x in NT)+s[j:]
open('/tmp/v4/index.html','w').write(s)
open('/tmp/v4/versao.json','w').write(json.dumps({"name":"Scooters List","version":"1.33","notes":NT},ensure_ascii=False,indent=1)+"\n")
w=open('/tmp/v4/sw.js').read(); open('/tmp/v4/sw.js','w').write(w.replace('v130','v133'))
for k,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)): open(f'/tmp/js{k}.js','w').write(b)
f='/tmp/v4/netlify/functions/charlote.mjs'; t=open(f).read()
def r2(a,b):
    global t
    assert t.count(a)==1,(a[:80],t.count(a)); t=t.replace(a,b)
r2("  tool('finalizar_percurso'","  tool('navegar', 'Procura um destino e traça o caminho no mapa do app, com a Charlote guiando por voz. Use quando a pessoa disser para onde quer ir.', { destino: { type: 'string', description: 'Endereço ou nome do lugar como a pessoa falou; ou casa, trabalho, recarga' } }),\n  tool('finalizar_percurso'")
r2("Estacionar: salva o local e mostra a distância.","Navegação: em \"Para onde vamos?\", no mapa, a pessoa digita o destino; o app traça o caminho, calcula a bateria e você guia por voz. No mapa aparecem semáforos, radares e avisos de outros pilotos (interdição, acidente, buraco, alagamento). Estacionar: salva o local e mostra a distância.")
open(f,'w').write(t)
# botão da Charlote: volta a motinha com os movimentos, com mais brilho
s=open('/tmp/v4/index.html').read()
i=s.index("#ai-open .face{display:none}"); j=s.index("\n",i)
s=s[:i]+"#ai-open .pal{filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 0 6px #ff2d8acc) drop-shadow(0 4px 5px #0009) saturate(1.28) contrast(1.1) brightness(1.07)!important}"+s[j:]
rep('<img class="face" src="charlote-pin.png" alt="">','')
rep("  if (riding || document.body.classList.contains('riding') || calm.matches","  if (riding || calm.matches")
rep("  document.body.classList.toggle('riding', T.d >= 50);\n","")
rep("  riderSvg = t.innerHTML; }","  riderSvg = t.innerHTML;\n  // o botão usa o mesmo rosto nítido do mapa, com os movimentos dele\n  const me = $('ai-open'); me.querySelector('.eyes').innerHTML = q('.eyes').innerHTML; me.querySelector('.visor').setAttribute('style', q('.visor').getAttribute('style')); }")
rep("fab.style.opacity = riding ? '0.4' : '';","fab.style.opacity = '';")
open('/tmp/v4/index.html','w').write(s)
for k,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)): open(f'/tmp/js{k}.js','w').write(b)
# a animação do ponto de gravação tinha o mesmo nome da piscada e apagava os olhos dela
s=open('/tmp/v4/index.html').read()
rep("animation:blink 1.2s infinite}@keyframes blink{50%{opacity:.3}}","animation:recdot 1.2s infinite}@keyframes recdot{50%{opacity:.3}}")
open('/tmp/v4/index.html','w').write(s)
# assinatura da empresa no fim das configurações
s=open('/tmp/v4/index.html').read()
rep('<p class="note" id="inst-info" role="status"></p>\n</section>','<p class="note" id="inst-info" role="status"></p>\n<footer id="corp"><span aria-hidden="true"></span><img src="icon-192.png" alt=""><b>Charlote Tecnology Corporation©</b><small>Scooters List · <span id="corp-v"></span></small></footer>\n</section>')
rep("$('ver-row').textContent = 'Versão ' + VERSION;","$('ver-row').textContent = $('corp-v').textContent = 'Versão ' + VERSION;")
i=s.index('</style>'); s=s[:i]+"""#corp{display:grid;justify-items:center;gap:6px;text-align:center;padding:26px 8px 34px}#corp>span{width:120px;height:2px;border-radius:2px;margin-bottom:14px;background:linear-gradient(90deg,transparent,#ff4fa3,#7c3aed,#3b82f6,transparent)}#corp img{width:46px;height:46px;border-radius:14px;box-shadow:0 0 0 1px #ffffff2e,0 0 22px #7c3aed88}#corp b{margin-top:6px;font-size:clamp(15.5px,4.6vw,18px);font-weight:750;letter-spacing:.01em;background:linear-gradient(90deg,#ff7ab8,#c4a5ff 50%,#7dc4ff);-webkit-background-clip:text;background-clip:text;color:transparent}#corp small{color:#94a3b8;font-size:12.5px}
"""+s[i:]
open('/tmp/v4/index.html','w').write(s)
for k,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)): open(f'/tmp/js{k}.js','w').write(b)

# fones de ouvido: conversa rápida chamada pelo botão do fone
s=open('/tmp/v4/index.html').read()
rep("const me = LV = { at: Date.now(), lv: [], muted: false, state: '' };","const me = LV = { at: Date.now(), lv: [], muted: false, state: '', ...quickTalk }; quickTalk = null;")
rep("let held = '', R = null, LV = null;","let held = '', R = null, LV = null, quickTalk = null;")
rep("    if (!text || me.muted) { await nap(250); continue; }","    if (me.quick && !text && !me.muted && !document.hidden) { endTalk(); if (me.shut) $('ai').close(); return; }\n    if (!text || me.muted) { await nap(250); continue; }")
open('/tmp/v4/index.html','w').write(s)
for k,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)): open(f'/tmp/js{k}.js','w').write(b)

# avisos: mostra a frase enviada e, em marcas que bloqueiam, pede o início automático uma vez
s=open('/tmp/v4/index.html').read()
rep("NAT.noticeTest(); $('ntc-note').textContent = 'Enviei um exemplo. Puxe a barra de cima do celular para ver.'; };","const t = NAT.noticeTest(); $('ntc-note').textContent = t ? 'Enviei: “' + t + '” Puxe a barra de cima do celular para ver.' : 'Enviei um exemplo. Puxe a barra de cima do celular para ver.'; };")
rep("setTimeout(() => { sendNtc(); if (NAT) {","""// Xiaomi, Oppo, Vivo e Huawei só entregam avisos com o app fechado se o início automático estiver ligado
function askAutoStart(again) {
  const b = NAT && NAT.autoStart ? NAT.autoStart() : ''; if (!b || !ntc.on || !NAT.has('notif') || (!again && read('scooters-autostart'))) return false;
  if (!$('gate').hidden || document.querySelector('dialog[open]') || speedNow > 1) { setTimeout(askAutoStart, 20000); return false; }
  write('scooters-autostart', true);
  if (confirm('Para os avisos da Charlote chegarem com o app fechado, ' + (b === 'Xiaomi' ? 'o Xiaomi' : b) + ' pede que o Início automático esteja ligado. Abrir essa tela agora? Procure Scooters List e ligue.')) NAT.openAutoStart();
  return true;
}
setTimeout(askAutoStart, 25000);
setTimeout(() => { sendNtc(); if (NAT) {""")
rep("const on = !ntc.on; if (on && !await mayNotify()) return; setNtc({ on }); };","const on = !ntc.on; if (on && !await mayNotify()) return; setNtc({ on }); if (on) askAutoStart(true); };")
open('/tmp/v4/index.html','w').write(s)
for k,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)): open(f'/tmp/js{k}.js','w').write(b)

# conversa ao vivo: Charlote inteira, na motinha dela
s=open('/tmp/v4/index.html').read()
i=s.index("{ const face = $('ai-face').querySelector('svg').cloneNode(true); face.innerHTML = face.innerHTML.replace"); j=s.index("\n",i); assert "$('lv-orb').append(face)" in s[i:j]
s=s[:i]+r"""{ const inner = riderSvg.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<g class="(trail|sparks)"[^]*?<\/g>/g, '').replace(/id="(\w+)"/g, 'id="lv$1"').replace(/url\(#(\w+)\)/g, 'url(#lv$1)').replace(/<path d="M134 66l25-6v22l-25-11z"[^>]*>(<\/path>)?/, '<path class="beam" d="M132 66L178 52V92L132 70z" fill="url(#lvbeam)"/><circle cx="131" cy="68" r="9" fill="#fff3b0" opacity=".55" filter="url(#lvsoft)"/>');
  const w = document.createElement('span'); w.className = 'who';
  w.innerHTML = '<svg viewBox="-24 -14 208 178" aria-hidden="true"><defs><linearGradient id="lvbeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6c8" stop-opacity=".85"/><stop offset=".45" stop-color="#ffe9a0" stop-opacity=".28"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></linearGradient><radialGradient id="lvfloor"><stop offset="0" stop-color="#22d3ee" stop-opacity=".6"/><stop offset=".55" stop-color="#d946ef" stop-opacity=".3"/><stop offset="1" stop-color="#d946ef" stop-opacity="0"/></radialGradient><linearGradient id="lvfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="lvmask"><rect x="-24" y="128" width="208" height="130" fill="url(#lvfade)"/></mask><filter id="lvsoft" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4"/></filter></defs>'
    + '<ellipse cx="80" cy="130" rx="92" ry="11" fill="url(#lvfloor)"/><g mask="url(#lvmask)"><use href="#lvrider" transform="translate(0 257) scale(1 -1)"/></g><path class="air" d="M-22 62h22M-14 86h16M-24 104h14" stroke="#8bf6ff" stroke-width="2" stroke-linecap="round" opacity=".7"/><g class="ride"><g id="lvrider">' + inner + '</g></g></svg>';
  $('lv-orb').append(w); }"""+s[j:]
i=s.index('</style>')
s=s[:i]+"""#live .orb .who{position:absolute;inset:0;display:grid;place-items:center;z-index:2}#live .orb .who svg{width:82%;height:auto;overflow:visible;filter:drop-shadow(0 7px 14px #0008) drop-shadow(0 0 9px #ff4fa366)}#live .orb .who .trail,#live .orb .who .sparks{display:none}#live .orb u:nth-child(3){inset:15%;opacity:.8}
@media(prefers-reduced-motion:no-preference){#live .who .wheel{animation:lvspin 1.1s linear infinite}#live .who .ride{animation:lvbob 1.5s ease-in-out infinite}#live .who .air{animation:lvair 1s linear infinite}#live.talk .who .ride{animation-duration:.8s}#live.mute .who *{animation-play-state:paused}}@keyframes lvspin{to{transform:rotate(360deg)}}@keyframes lvbob{50%{transform:translateY(-1.6px)}}@keyframes lvair{from{transform:translateX(12px);opacity:0}40%{opacity:.7}to{transform:translateX(-14px);opacity:0}}
"""+s[i:]
open('/tmp/v4/index.html','w').write(s)
for k,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)): open(f'/tmp/js{k}.js','w').write(b)

# página inicial da Charlote: a mesma motinha
s=open('/tmp/v4/index.html').read()
rep("{ const inner = riderSvg","for (const [id, px] of [['lv-orb', 'lv'], ['ai-face', 'hi']]) { const inner = riderSvg")
i=s.index("for (const [id, px] of [['lv-orb'"); j=s.index("$('lv-orb').append(w); }",i)
b=s[i:j].replace("'id=\"lv$1\"'","'id=\"' + px + '$1\"'").replace("'url(#lv$1)'","'url(#' + px + '$1)'")
# os textos fixos: troca o prefixo na montagem
k=b.index("w.innerHTML = '"); head,tail=b[:k],b[k:]
tail=tail.rstrip(); assert tail.endswith("</svg>';"); tail=tail[:-1].replace("w.innerHTML = '","w.innerHTML = ('",1)+").replace(/(id=\"|url\\(#|href=\"#)lv(beam|floor|fade|mask|soft|rider)/g, '$1' + px + '$2');\n  "
s=s[:i]+head+tail+"if (id === 'ai-face') $(id).textContent = ''; $(id).append(w); }"+s[j+len("$('lv-orb').append(w); }"):]
i=s.index('</style>')
s=s[:i]+"""#ai #ai-face{width:176px;height:150px;transform:none;margin:0 auto 2px}#ai-face .who{display:grid;place-items:center;width:100%;height:100%}#ai-face .who svg{width:100%;height:auto;overflow:visible;filter:drop-shadow(0 6px 12px #0007) drop-shadow(0 0 10px #ff4fa355)}#ai-face .who .trail,#ai-face .who .sparks{display:none}@media(prefers-reduced-motion:no-preference){#ai-face .wheel{animation:lvspin 1.6s linear infinite}#ai-face .ride{animation:lvbob 1.8s ease-in-out infinite}#ai-face .air{animation:lvair 1.3s linear infinite}}@media(max-height:700px){#ai #ai-face{width:120px;height:98px}}
"""+s[i:]
open('/tmp/v4/index.html','w').write(s)
for k,b in enumerate(re.findall(r'<script>(.*?)</script>',s,re.S)): open(f'/tmp/js{k}.js','w').write(b)
# contramão e placa de limite
s=open('/tmp/v4/index.html').read(); i=s.index('</style>')
s=s[:i]+"""#nv .top.cm{background:linear-gradient(135deg,#991b1bfa,#ef4444fa)!important;z-index:9;border:2px solid #fff}#nv .top.cm b{font-size:23px;white-space:nowrap}#nv .top.cm span{font-size:15px}#nv .top.cm .ic{background:none;width:52px;height:52px}#nv .top.cm .ic svg{width:50px;height:50px}#nv .mid .sp{position:relative;overflow:visible}#nv .mid .sp.ov{border-color:#ef4444!important;background:#7f1d1df5}#nv .mid .sp em{position:absolute;right:-13px;top:-13px;width:30px;height:30px;box-sizing:border-box;border-radius:50%;background:#fff;border:3.5px solid #dc2626;color:#111;font:800 12.5px/23px system-ui,sans-serif;text-align:center;letter-spacing:-.4px;box-shadow:0 2px 6px #0006}
"""+s[i:]
open('/tmp/v4/index.html','w').write(s)
# velocímetro maior e alerta menor, com a mesma altura total da coluna da direita
s=open('/tmp/v4/index.html').read(); i=s.index('</style>')
s=s[:i]+"""#nv .top.cm~.chips{display:none}body:has(#nv .top.cm) #map-tools{visibility:hidden}#nv .lt{gap:8px!important;justify-items:center}#nv .mid .lt .al{width:46px!important;height:46px!important;min-height:46px!important}#nv .mid .lt .al svg{width:24px;height:24px}#nv .mid .lt .sp{width:66px!important;height:66px!important;min-height:66px!important}#nv .mid .lt .sp b{font-size:26px}#nv .mid .lt .sp small{font-size:10.5px;margin-top:2px}#nv .mid .lt .sp em{right:-10px;top:-9px;width:31px;height:31px;line-height:24px;font-size:13px}@media(max-height:700px){#nv .mid .lt .al{width:42px!important;height:42px!important;min-height:42px!important}#nv .mid .lt .sp{width:62px!important;height:62px!important;min-height:62px!important}#nv .mid .lt .sp b{font-size:24px}}
"""+s[i:]
open('/tmp/v4/index.html','w').write(s)
