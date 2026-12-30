exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); from PIL import Image
g=new(); g.evaluate("fullMap(true)"); drive(g,[(0,0),(0,60)],v=8); g.evaluate(FIX,[*P(0,60),0]); g.w(8)
n=0
for st in 'ABC':
    for m in ('cam','manual'):
        g.evaluate("([s,m])=>{window.__cs=s;write('scooters-marcar',m);sheet='avisar';paintNav()}",[st,m]); g.wait_for_timeout(250); g.screenshot(path=f'/tmp/k_{st}{m[0]}.png')
g.evaluate("()=>{window.__cs='A';write('scooters-marcar','cam');paintNav();window.__o=0;ROT.openCam}"); g.click('#nv [data-cm]'); ok('troca para manual',g.evaluate("read('scooters-marcar')")=='manual'); g.click('#nv [data-r=buraco]'); g.w(3); ok('manual marca sem câmera',g.evaluate("people().some(a=>a.k==='buraco')&&!document.querySelector('#cam27').open")); print(g.errs,'falhas',bad)
for w in (320,360): g.set_viewport_size({'width':w,'height':640}); [ (g.evaluate("s=>{window.__cs=s;sheet='avisar';paintNav()}",s), g.wait_for_timeout(120), print(w,s,g.evaluate("(()=>{const e=document.querySelector('#nv .sh');return e.scrollWidth<=e.clientWidth})()"))) for s in 'ABC']
exec(open('/tmp/comp27.py').read().split("comp([('/tmp/u_1")[0])
for st in 'ABC':
    a=Image.open(f'/tmp/k_{st}c.png').convert('RGB'); b=Image.open(f'/tmp/k_{st}m.png').convert('RGB'); H=a.height; k=a.width/412; cut=int(H-415*k); o=Image.new('RGB',(a.width,2*(H-cut)+int(24*k)),'#0b1020'); o.paste(a.crop((0,cut,a.width,H)),(0,0)); o.paste(b.crop((0,cut,b.width,H)),(0,H-cut+int(24*k))); o.save(f'/tmp/kk_{st}.png')
comp([('/tmp/kk_A.png','Um botão: liga e desliga'),('/tmp/kk_B.png','Dois botões: câmera ou mão'),('/tmp/kk_C.png','Botão com o nome escrito')],'/home/claude/opcoes-camera-ou-manual.png')
