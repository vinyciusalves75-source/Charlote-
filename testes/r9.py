exec(open('/tmp/r4.py').read().split("if __name__")[0]); import re
exec(open('/tmp/junta.py').read().split("junta([('/tmp/f_1")[0].replace("F=lambda","FF=lambda").replace("font=F(","font=FF("))
D="{name:'Pizza 2Take',addr:'Avenida João Paulino, 795',lat:%f,lng:%f}"%P(1200,1500); bad=0
def ok(n,c,x=''):
    global bad; bad+=not c; print(('ok   ' if c else 'FALHA')+' '+n,str(x)[:300],flush=True)
bub=lambda:g.evaluate("(()=>{const e=document.querySelector('.cgb');return e.hidden?'':e.innerText.replace(/\\n+/g,' | ')})()")
def stay(xy,secs,step=2,sp=0):
    la,lo=P(*xy)
    for _ in range(int(secs/step)): g.evaluate("([a,b,s])=>{__nat&&0;const f=window.__fix;onPos({coords:{latitude:a,longitude:b,accuracy:6,speed:s,altitude:500,altitudeAccuracy:4,heading:null},timestamp:Date.now()})}",[la,lo,sp]); g.clock.run_for(step*1000); g.wait_for_timeout(8)
def start():
    g.evaluate("startRoute(%s,{auto:true})"%D); g.w(34); assert g.evaluate("!!(N&&N.on)"),g.evaluate("N&&[N.state,N.on,N.check]")
g=new(); start(); drive(g,A,stop=2700); g.w(2); ok('chega sozinha',g.evaluate("N.done"),bub()); g.wait_for_timeout(200); g.screenshot(path='/tmp/h_1.png')
g.w(34); ok('guardou o caminho',g.evaluate("ROT.paths().length")==1 and not bub(),g.evaluate("ROT.paths().map(p=>[p.to.name,p.m,p.n,p.shape.length,p.pref])"))
g.evaluate("endNav()")
# segunda vez: aparece como seu caminho
stay((0,0),6); g.evaluate("startRoute(%s)"%D); g.w(40); print('  ',g.inner_text('#nv').replace('\n',' | ')[:420]); ok('lista com o seu caminho','Seu caminho' in g.inner_text('#nv'),g.evaluate("N.list.map(r=>[r.mine&&r.mine.n,Math.round(r.m),r.cost,r.hw])")); g.wait_for_timeout(200); g.screenshot(path='/tmp/h_4.png')
g.click('#nv [data-pk="1"]'); g.w(); ok('escolhe outro',g.evaluate("N.k")==1); g.click('#nv [data-pk="0"]'); g.w()
# desvia: outro trajeto até o mesmo lugar
g.click('[data-a=iniciar]'); g.w(2); B9=[(0,0),(900,0),(900,1500),(1200,1500)]; drive(g,B9,stop=2700); g.w(3); print('  ',g.evaluate("[N.done,N.track.length,ROT.changed(N)]"),bub())
g.w(34); ok('pergunta do caminho novo','mudou o caminho' in bub(),bub()); g.wait_for_timeout(200); g.screenshot(path='/tmp/h_3.png'); g.click('.cgb [data-b=este]'); g.w(); ok('virou o preferido',g.evaluate("ROT.paths().filter(p=>p.pref).length")==1,g.evaluate("ROT.paths().map(p=>[p.m,p.n,p.pref])")); g.evaluate("endNav()")
stay((0,0),6); del reqs[:]; g.evaluate("startRoute(%s)"%D); g.w(40); ok('começa pelo preferido',g.evaluate("!!(N.list[0].mine&&N.list[0].mine.pref)"),g.evaluate("N.list.map(r=>[r.mine,Math.round(r.m)])")); print('  ',g.inner_text('#nv').replace('\n',' | ')[:300], g.evaluate("N.r.man.length")); g.evaluate("endNav()")
# escolheu “O antigo”: o novo vai para o fim da lista
g.evaluate("window.__p=ROT.paths();ROT.setPaths(ROT.paths().map(p=>({...p,pref:false,low:p.pref})))"); g.evaluate("startRoute(%s)"%D); g.w(40); ok('o antigo vem primeiro',g.evaluate("[N.list[0].mine&&!N.list[0].mine.low,!!(N.list.at(-1).mine&&N.list.at(-1).mine.low)]")==[True,True],g.evaluate("N.list.map(r=>r.mine)")); g.evaluate("endNav();ROT.setPaths(window.__p)")
# caminho que cai na contramão ou em rodovia não volta
del reqs[:]
# dúvida: para perto e não em cima
stay((0,0),6); start(); drive(g,A,stop=2590); stay((1080,1500),16); ok('ainda não pergunta',not bub() and not g.evaluate("N.done")); stay((1080,1500),12); ok('na dúvida pergunta','Você chegou?' in bub(),bub()); g.wait_for_timeout(200); g.screenshot(path='/tmp/h_2.png')
g.click('.cgb [data-b=nao]'); stay((1080,1500),40); ok('não insiste',not bub()); g.evaluate("N.wait=null"); stay((1080,1500),30); ok('pergunta de novo depois','Você chegou?' in bub()); g.click('.cgb [data-b=cheguei]'); g.w(); ok('confirmou',g.evaluate("N.done")); ok('uso contado',g.evaluate("ROT.paths().reduce((a,p)=>a+p.n,0)")>=3,g.evaluate("ROT.paths().map(p=>[p.m,p.n,p.pref])")); g.evaluate("endNav()")
# ainda não cheguei, depois da automática
stay((0,0),6); start(); drive(g,A,stop=2700); g.w(2); ok('automática',g.evaluate("N.done") and 'concluída' in bub()); n0=g.evaluate("ROT.paths().reduce((a,p)=>a+p.n,0)"); g.click('.cgb [data-b=nao]'); g.w(40); ok('desfez e não guardou',not g.evaluate("N.done") and g.evaluate("ROT.paths().reduce((a,p)=>a+p.n,0)")==n0,g.inner_text('#nv')[:80].replace('\n',' ')); stay((1200,1500),8); ok('não conclui de novo parado',not g.evaluate("N.done")); stay((1300,1500),6,sp=4); g.w(4); stay((1205,1500),8,sp=2); ok('conclui ao voltar',g.evaluate("N.done"),bub()); g.evaluate("endNav()")
for w_,h_ in ((320,568),(360,640)):
    g.set_viewport_size({'width':w_,'height':h_}); stay((0,0),6); g.evaluate("startRoute(%s)"%D); g.w(40); print('  ',w_,g.evaluate("(()=>{const s=document.querySelector('#nv .sh').getBoundingClientRect(),b=document.querySelector('#nv [data-a=iniciar]').getBoundingClientRect();return [Math.round(s.top),Math.round(s.bottom),Math.round(b.bottom),innerHeight,document.querySelector('#nv').scrollWidth<=innerWidth]})()")); g.screenshot(path=f'/tmp/h_{w_}.png'); g.evaluate("endNav()")
g.set_viewport_size({'width':412,'height':870}); g.evaluate("ROT.openMem()"); print('  ',g.inner_text('#mem')[:260].replace('\n',' | ')); print(g.errs,'falhas',bad)
junta([('/tmp/h_2.png','Na dúvida, pergunta'),('/tmp/h_1.png','Chegou: automática'),('/tmp/h_3.png','Mudou o caminho'),('/tmp/h_4.png','Na próxima vez')],'Charlote 2.6: chegada e caminhos aprendidos','/home/claude/previa-2.6-chegada.png')
m=Image.open('/home/claude/previa-2.6-chegada.png'); m.thumbnail((1500,900)); m.save('/tmp/m.png')
