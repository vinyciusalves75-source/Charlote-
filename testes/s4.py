exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import base64
exec("import re")
g=new(); IM=base64.b64encode(open('/tmp/buraco.jpg','rb').read()).decode(); BL=base64.b64encode(open('/tmp/borrada.jpg','rb').read()).decode(); foto=[]; ver={'r':{'veredito':'sim','texto':'Buraco grande que ocupa boa parte da faixa, com água dentro.'}}
def api(r):
    if r.request.method=='OPTIONS': return r.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'})
    foto.append(json.loads(r.request.post_data)); 
    if ver['r'] is None: return r.abort()
    r.fulfill(status=200,body=json.dumps(ver['r']),content_type='application/json',headers={'access-control-allow-origin':'*'})
g.route('**/api/foto',api)
g.evaluate("""im=>{window.__im=new Image();__im.src='data:image/jpeg;base64,'+im;navigator.mediaDevices.getUserMedia=async()=>{const c=document.createElement('canvas');c.width=824;c.height=1100;const x=c.getContext('2d');const d=()=>x.drawImage(__im,0,0);d();const s=c.captureStream(10);window.__d=setInterval(d,100);return s}}""",IM)
g.evaluate("fullMap(true)"); drive(g,[(0,0),(0,60)],v=8); stayed=g.evaluate(FIX,[*P(0,60),0]); g.w(12)
print('  NAT',g.evaluate("!!NAT"),g.evaluate("clean('x')"))
g.evaluate("sheet='avisar';paintNav()"); g.wait_for_timeout(150); g.click('#nv [data-r=buraco]'); g.wait_for_timeout(700); g.clock.run_for(1200); g.wait_for_timeout(400); g.clock.run_for(800); g.wait_for_timeout(200)
print('  camera',g.evaluate("[document.querySelector('#cam27').open,document.querySelector('.q27')?.textContent,JSON.stringify(ROT.clear27(document.querySelector('#cam27 video'),824,1100))]")); g.screenshot(path='/tmp/x_1.png')
bl=g.evaluate("async b=>{const i=new Image();i.src='data:image/jpeg;base64,'+b;await i.decode();return ROT.clear27(i,i.width,i.height)}",BL); ok('distingue tremida',bl['v']<45,bl)
g.evaluate("document.querySelector('#cam27 .sh27').click()"); g.wait_for_timeout(500); g.screenshot(path='/tmp/x_2.png'); g.w(3); g.wait_for_timeout(300); ok('confirmado','confirmado pela foto' in g.inner_text('#foto27'),g.inner_text('#foto27')[:200].replace('\n',' | ')); g.screenshot(path='/tmp/x_3.png')
ok('enviou a foto certa',len(foto)==1 and len(foto[0]['img'])>20000 and foto[0]['k']=='buraco',(len(foto[0]['img']),{k:v for k,v in foto[0].items() if k!='img'}) if foto else '')
ok('marcou como confirmada',g.evaluate("people().some(a=>a.k==='buraco'&&a.f)")); g.click('#foto27 .b27 [data-f=x]'); ok('câmera desligada',g.evaluate("!document.querySelector('#cam27').open"))
ver['r']={'veredito':'nao','texto':'A pista parece inteira. Tente chegar mais perto.'}; g.evaluate("ROT.openCam('buraco')"); g.wait_for_timeout(500); g.clock.run_for(800); g.evaluate("document.querySelector('#cam27 .sh27').click()"); g.w(4); g.wait_for_timeout(300); ok('não confirmou','Não vi' in g.inner_text('#foto27'),g.inner_text('#foto27')[:160].replace('\n',' | ')); g.screenshot(path='/tmp/x_4.png'); g.click('#foto27 [data-f=fica]')
ver['r']=None; g.evaluate("ROT.openCam('agua')"); g.wait_for_timeout(500); g.clock.run_for(800); g.evaluate("document.querySelector('#cam27 .sh27').click()"); g.w(4); g.wait_for_timeout(300); ok('sem servidor, guarda',"Guardei" in g.inner_text('#foto27') and g.evaluate("(read('scooters-fotos')||[]).length")==1); g.click('#foto27 [data-f=x]')
ver['r']={'veredito':'sim','texto':'Água cobrindo a pista.'}; print('  ',g.evaluate("[navigator.onLine,Date.now()-read('scooters-fotos')[0].t,read('scooters-fotos')[0].id,JSON.stringify(read('scooters-fotos')).length]")); g.evaluate('ROT.late27()'); g.wait_for_timeout(500); ok('manda depois',g.evaluate("(read('scooters-fotos')||[]).length")==0,len(foto))
g.evaluate("sheet='avisar';paintNav()"); g.click('#nv [data-r=acidente]'); g.wait_for_timeout(200); ok('acidente: ajuda antes','ferido' in g.inner_text('#foto27')); g.screenshot(path='/tmp/x_5.png'); g.click('#foto27 [data-f="sem:acidente"]'); g.w(2)
g.evaluate(FIX,[*P(0,70),6]); g.w(1); r=g.evaluate("window.foto27('perigo')"); ok('andando, só marca',r is not None and not g.evaluate("document.querySelector('#cam27').open"))
# bolha e "ainda está aí?"
g.evaluate("write('scooters-avisos',[]);shared.list=[{id:'zz',k:'acidente',la:%f,lo:%f,t:Date.now()-72e5,t0:Date.now()-72e5,ok:3,no:0,f:1}];shared.when=Date.now()+1e9;loadShared=async()=>{};around.pts=[];fullMap(true)"%P(0,250)); g.w(1); drive(g,[(0,60),(0,200)],v=6); g.w(1); g.wait_for_timeout(200); print('  bolha',g.evaluate("document.querySelector('.av27')?.innerText")); ok('bolha','há 2 horas' in (g.evaluate("document.querySelector('.av27')?.innerText") or '')); g.screenshot(path='/tmp/x_6.png')
drive(g,[(0,200),(0,320)],v=6); g.wait_for_timeout(200); ok('pergunta se continua',g.evaluate("!document.querySelector('#st27').hidden"),g.inner_text('#st27')[:90].replace('\n',' | ')); g.screenshot(path='/tmp/x_7.png'); print('  ',qq(g,'já resolveu')); ok('respondeu por voz',g.evaluate("document.querySelector('#st27').hidden") and g.evaluate("!people().some(a=>a.id==='zz')"),votes[-1:] if votes else '')
ok('tempos',g.evaluate("[ROT.life27({k:'acidente',f:1}),ROT.life27({k:'acidente'}),ROT.life27({k:'buraco',f:1}),ROT.life27({k:'semdef',ok:2}),ROT.life27({k:'fechada',f:1})]")==[6,3,1440,18,24])
g.evaluate("fullMap(false);go('config')"); g.wait_for_timeout(200); g.screenshot(path='/tmp/y_1.png')
for k,f in (('maps','openMaps'),('ear','openEar'),('learn','openLearn'),('law','openLaw')):
    g.evaluate(f"ROT.{f}()"); g.wait_for_timeout(200); g.screenshot(path=f'/tmp/y_{k}.png'); print('  ',k,g.evaluate("(()=>{const d=[...document.querySelectorAll('dialog[open]')].at(-1);return [d.scrollWidth<=d.clientWidth,d.scrollHeight,d.clientHeight]})()")); g.evaluate("[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close())")
for k in ('acelerador','freio','retrovisor','curva'): g.evaluate(f"ROT.openLesson('{k}')"); g.wait_for_timeout(120); g.screenshot(path=f'/tmp/y_{k}.png')
g.evaluate("[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close())")
for q in ('quero aprender a pilotar scooter','como uso o freio?','como ajusto o retrovisor','leis da scooter elétrica','como usar o acelerador','fala mais alto','desliga o aviso de contramão','qual a próxima curva?'): print('  ',q,'→',qq(g,q)[0][:110]); g.w(2); g.evaluate("[...document.querySelectorAll('dialog[open]')].forEach(d=>d.close())")
print(g.errs,'falhas',bad)
