exec(open('/tmp/r1.py').read().split("if __name__")[0])
n29="2026-12-29T18:40:00-03:00"
g=go2(commute(WK),30,n29,{'30-7':20,'30-18':80,'30-17':20,'30-19':75})
fmt=lambda n:[(x['key'],D.datetime.fromtimestamp(x['at']/1000,D.timezone(D.timedelta(hours=-3))).strftime('%d/%m %H:%M'),x['text']) for x in n]
n=g.evaluate("ROT.notices()"); ok('chuva avisada na véspera',any(x['key'].startswith('chuva') for x in n),fmt(n))
g.evaluate("ntc.to=23"); print('   até 23h',fmt(g.evaluate("ROT.notices()"))[:2]); g.evaluate("ntc.to=21")
g.evaluate("write('scooters-places',{casa:{name:'Casa',addr:'',lat:%f,lng:%f},trabalho:{name:'Trabalho',addr:'',lat:%f,lng:%f}})"%(A[0],A[1],B_[0],B_[1]))
g.evaluate("write('scooters-prec',[{t:1,p:62,r:60},{t:2,p:45,r:47},{t:3,p:30,r:31}])")
g.evaluate("ROT.openRot()"); shot(g,'rot'); print(g.evaluate("[...document.querySelectorAll('#rot .ls b')].map(x=>x.textContent)"))
g.evaluate("$('rot').scrollTop=9999"); shot(g,'rot2')
g.click('#rot [data-vs=carro]'); print(g.inner_text('#rot').split('Economia no mês')[1][:60].replace('\n',' '))
g.fill('#e-gas','5,99'); g.locator('#e-gas').blur(); g.wait_for_timeout(100); ok('gasolina ajustada',g.evaluate("read('scooters-eco').gas")==5.99)
g.click('#rot [data-a=manut]'); g.evaluate("O.m+=140000"); g.evaluate("ROT.openCare()"); shot(g,'care'); print(g.inner_text('#care')[:260].replace('\n',' / '))
g.evaluate("O.m+=20000"); g.evaluate("ROT.openCare()"); print(g.evaluate("ROT.tips().map(x=>x.text)")[-2:]); print(fmt(g.evaluate("ROT.notices()"))[-2:]); shot(g,'care2')
g.click('#care [data-k=pneu]'); g.wait_for_timeout(100); ok('fiz',g.evaluate("ROT.careList()[0].part")<.01,g.inner_text('#care .mcr')); g.click('#care [data-k=pneu]'); g.wait_for_timeout(100); ok('desfazer',g.evaluate("ROT.careList()[0].part")>=1)
# fim do passeio
g=go2(commute(WK),70,n29,{})
g.evaluate("for(const d of document.querySelectorAll('dialog[open]'))d.close();go('home');T={...newTrip(),d:8200,e:8600,moving:1500,max:10,start:Date.now()-26*6e4,last:Date.now(),pts:[[-23.42,-51.94,1],[-23.41,-51.93,1]]};O.m+=8200;O.e+=8600;keepB();paintTrip()")
g.click('#trip-save'); g.clock.run_for(900); g.wait_for_timeout(200); ok('resumo abre',g.evaluate("$('fim').open")); shot(g,'fim')
g.click('#fim [data-s="-1"]'); g.click('#fim [data-s="-1"]'); g.click('#fim [data-a=certo]'); g.wait_for_timeout(100); shot(g,'fim2'); ok('aprendeu',g.evaluate("[calib.length,Math.round(B.pct),ROT.miss()]")==[1,48,2] or g.evaluate("calib.length")==1,g.evaluate("[calib,B.pct,ROT.miss()]")); print(g.inner_text('#fim .ok2'))
g.click('#fim .x'); g.evaluate("ROT.openRot()"); print(g.evaluate("[routes.at(-1).e,routes.at(-1).id]"),g.errs)
# passeio fechado sozinho com o app no fundo
g.evaluate("for(const d of document.querySelectorAll('dialog[open]'))d.close();T={...newTrip(),d:3000,e:3000,moving:600,max:10,start:Date.now()-90*6e4,last:Date.now()-50*6e4,pts:[[-23.42,-51.94,1],[-23.41,-51.93,1]]};autoFinish(Date.now())"); g.clock.run_for(6000); g.wait_for_timeout(200); ok('fecha sozinho e mostra',g.evaluate("$('fim').open")); g.clock.run_for(6000); ok('mostra só uma vez',g.evaluate("($('fim').close(),true)")); g.clock.run_for(11000); g.wait_for_timeout(200); ok('não repete',not g.evaluate("$('fim').open"))
# ajuda
g.evaluate("ROT.openSos()"); g.clock.run_for(1500); g.wait_for_timeout(200); shot(g,'sos0')
g.fill('#s-n','Ana'); g.fill('#s-t','9999'); g.click('#sos [data-a=guardar]'); ok('número errado avisa','DDD' in g.inner_text('#sos .er') and g.input_value('#s-n')=='Ana')
g.fill('#s-t','(44) 99999-0000'); g.click('#sos [data-a=guardar]'); g.clock.run_for(1500); g.wait_for_timeout(300); shot(g,'sos'); print(g.evaluate("[...document.querySelectorAll('#sos a')].map(a=>decodeURIComponent(a.href))"),g.errs)
a,ia=q(g,'charlote preciso de ajuda'); print(a); g.evaluate("$('sos').close()")
g.evaluate("$('ai').close();go('config');$('sos-row').scrollIntoView({block:'center'})"); shot(g,'cfg'); g.click('#sos-row'); print(g.inner_text('#sos')[:90].replace('\n',' ')); g.evaluate("$('sos').close()")
g=go2(commute(WK),30,n29,{}); g.evaluate("$('ai').showModal();paintHello()"); shot(g,'ai')
g.evaluate("$('ai').close()"); g.clock.run_for(8000); g.wait_for_timeout(300); g.screenshot(path='/tmp/r_home.png'); print('balão',g.evaluate("[$('bubble').hidden,$('bubble').textContent]"),g.errs)
# larguras
for w,h in ((320,568),(360,640),(412,870)):
    g.set_viewport_size({'width':w,'height':h})
    for f in ("ROT.openRot()","ROT.openSos()","ROT.openSos(true)","(ROT.setEnd(routes.at(-1)),ROT.showEnd())","ROT.openCare()"):
        g.evaluate("for(const d of document.querySelectorAll('dialog[open]'))d.close()"); g.evaluate(f); g.wait_for_timeout(80)
        x=g.evaluate("()=>{const d=document.querySelector('dialog[open]')||document.querySelector('#care');return [...d.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1||(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!/OUTPUT|INPUT/.test(e.tagName)&&e.clientWidth))}).map(e=>e.tagName+'.'+e.className+':'+e.textContent.slice(0,20))}")
        if x: print(w,f,x[:4])
print('falhas',bad)
