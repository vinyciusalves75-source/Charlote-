exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
WK=[(0,0),(0,220),(260,220),(260,470),(330,470)]
def cena(st,on=False,cor=WK,fail=False):
    g=new(); p=P(345,478); g.evaluate("([t,st,q,fail])=>{write('scooters-listra',st);track.park={q,acc:4,when:'30/12/2026, 09:37:53'};keep();renderTrack();routeBy=async(c)=>{if(fail)throw new Error('rede');return[plan(structuredClone(t),'pedestrian')]};ROT.log27.length=0}",[trip(cor,['Rua Azul','Rua das Flores','Rua Ipê','Rua Sol']),st,'%f,%f'%p,fail])
    g.evaluate("go('map')" if False else "$('%s').onclick()"%('park-walk' if on else 'park-open')); g.w(16); g.wait_for_timeout(300); return g
if __name__=='__main__':
    for i,es in enumerate(('listra','pontos','setas')):
        g=cena(es); print(es,g.evaluate("[isFull(),N&&N.state,N&&N.r&&N.r.foot,N&&N.on]"),g.errs); g.screenshot(path=f'/tmp/p_{i+1}.png')
    print(g.inner_text('#nv').replace('\n',' | ')[:300])
    g=cena('pontos',True); g.w(8); ok('voltar já guia',g.evaluate("N.on"),g.evaluate("ROT.log27.map(l=>l[3])")); g.screenshot(path='/tmp/p_4.png'); m0=g.evaluate('O.m'); drive(g,WK,v=1.4,stop=799); g.w(1); g.wait_for_timeout(200)
    q=lambda:g.evaluate("ROT.log27.map(l=>l[3])"); print(q(),g.evaluate("[ROT.hunt(),M([prev.lat,prev.lng],[N.to.lat,N.to.lng])]")); ok('fala ao chegar, sem botão',not g.is_visible('.cgb') and any('é só me falar' in x for x in q())); g.screenshot(path='/tmp/p_5.png'); ok('a pé não conta km',g.evaluate('O.m')-m0<1,g.evaluate('O.m')-m0)
    g.evaluate("void ask('ainda não achei')"); g.w(8); ok('ainda não: continua',g.evaluate("N&&N.on&&!N.done&&!ROT.hunt().ok"),q()[-2:]); g.clock.run_for(46000); drive(g,[(330,468),(331,469)],v=.5); g.w(1); ok('fala de novo depois',sum('é só me falar' in x for x in q())==2); g.clock.run_for(15000); g.w(1); ok('confirma sozinha',g.evaluate("!!track.park.ok"),g.evaluate("$('park-info').textContent")); g.screenshot(path='/tmp/p_7.png'); g.w(20); ok('fecha a rota',g.evaluate("!N"))
    g=cena('pontos',True); g.w(8); drive(g,WK,v=1.4,stop=788); g.evaluate("()=>{const n=window.ScootersNative,f=n.audio;n.audio=()=>{const d=JSON.parse(f.call(n));d.outs=['JBL GO','FUD'];return JSON.stringify(d)}}"); g.w(8); ok('som conectou: confirma sem perguntar',g.evaluate("!!track.park.ok"),g.evaluate("[...document.querySelectorAll('#nv .bb,#nv')].map(x=>x.innerText.slice(0,120))")[:1])
    g=cena('pontos',True); g.w(8); drive(g,WK,v=1.4,stop=799); g.evaluate("void ask('achei')"); g.w(3); ok('por voz',g.evaluate("!!track.park.ok"),g.evaluate("[isFull(),N&&N.on,ROT.hunt()&&ROT.hunt().asked,ROT.log27.map(l=>l[3]).slice(-2)]"))
    g=cena('listra',True,fail=True); g.w(8); ok('sem internet: linha reta',g.evaluate("N.r.straight&&N.on"),g.evaluate("ROT.log27.map(l=>l[3])")); g.screenshot(path='/tmp/p_6.png'); print(g.errs,'falhas',bad)
