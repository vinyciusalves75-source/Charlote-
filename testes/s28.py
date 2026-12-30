exec(open('/tmp/s2.py').read().split("def go(")[0]); import mimetypes,os,time as tm
g=new(); H={'access-control-allow-origin':'*'}; ped=[]
def voz(r):
    n=r.request.url.split('/voz/')[-1]; p='/tmp/tts/nina/'+n; ped.append(n); r.fulfill(status=200,body=open(p,'rb').read(),headers=H) if os.path.exists(p) else r.fulfill(status=404)
g.route('**/voz/*',voz); g.evaluate("()=>{window.__cel=[];const f=phoneSpeak;phoneSpeak=t=>{__cel.push(t);return f(t)};localStorage.removeItem('scooters-27nina');localStorage.setItem('scooters-voz-pt','pt-br-x-afs')}")
print('números',g.evaluate("['Faltam 1,2 quilômetros. A bateria está em 58%.','Chega às 15:04, em 21 minutos.','Custa R$ 1.250,50.','Tem 2 oficinas e 1 farmácia a 300 metros.','Ligue 44 99999-1234.','Rua 7 de Setembro, 1016','São 100 km e 101 curvas, e 2.000 pessoas.'].map(nina27.words)"))
g.evaluate("nina27.start()"); g.clock.resume(); t=tm.time()
for _ in range(110):
    g.wait_for_timeout(500)
    if g.evaluate("nina27.st()")!='vindo': break
print('carregou',g.evaluate("nina27.info()"),'%.1f s'%(tm.time()-t),g.evaluate("[fishOk,wantsFish()]"))
g.evaluate("()=>{localStorage.removeItem('scooters-voz-pt');fillVoices();Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});window.__long=0;let a=performance.now();const f=()=>{const b=performance.now();__long=Math.max(__long,b-a);a=b;requestAnimationFrame(f)};f()}")
print('escolhida',g.evaluate("[wantsFish(),document.querySelector('#voice-list').innerText.slice(0,90)]"))
g.evaluate("t=>{getRoutes=async()=>[plan(t,'motor_scooter')]}",trip(ZZ,NM)); g.evaluate("ROT.log27.length=0"); g.evaluate("startRoute({name:'Fim',addr:'x',lat:%f,lng:%f},{auto:true})"%P(1200,1600)); g.wait_for_timeout(9000)
if not g.evaluate("!!(N&&N.on)"): g.evaluate("beginNav()")
g.wait_for_timeout(16000); print('falou',g.evaluate("[ROT.log27.map(l=>[l[1],l[2],l[3].slice(0,70)]),__cel,nina27.info(),Math.round(__long)]"))
g.wait_for_timeout(14000); print('guardadas',g.evaluate("caches.open('scooters-fala3').then(c=>c.keys()).then(k=>k.map(x=>decodeURIComponent(x.url.split('/').pop())))"),g.evaluate("nina27.info()"),g.errs)
g.evaluate("go('config')"); g.evaluate("document.querySelector('#voice-list').scrollIntoView({block:'center'})"); g.wait_for_timeout(500); g.screenshot(path='/tmp/m.png')
