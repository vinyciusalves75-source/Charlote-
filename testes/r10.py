src=open('/tmp/r9.py').read(); exec(src.split("bub=lambda")[0])
def ptr(t,x,y): g.evaluate("([t,x,y])=>{const e=t==='pointerdown'?document.elementFromPoint(x,y):window;const o={bubbles:true,cancelable:true,pointerId:1,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,button:t==='pointerdown'?0:-1};if(t==='pointerdown')window.__el=e.closest('.her b')?'her':e.closest('.flag')?'flag':e.className||e.tagName;e.dispatchEvent(new PointerEvent(t,o))}",[t,x,y])
def box(sel): return g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}",sel)
def drag(sel,dx,dy,n=8,hold=False):
    x,y=box(sel); ptr('pointerdown',x,y)
    for i in range(1,n+1): ptr('pointermove',x+dx*i/n,y+dy*i/n); g.wait_for_timeout(15)
    if not hold: ptr('pointerup',x+dx,y+dy)
    return x+dx,y+dy
txt=lambda:g.evaluate("(()=>{const e=document.querySelector('#pk');return e.hidden?'':e.innerText.replace(/\\n+/g,' | ')})()")
g=new(); REV={'lat':0,'lon':0}
g.context.route(re.compile('nominatim.*reverse'),lambda r:r.fulfill(status=200,body=json.dumps({'address':{'road':'Avenida Exemplo','house_number':'250','suburb':'Centro','city':'Cidade Teste','state':'Paraná'}}),content_type='application/json',headers={'access-control-allow-origin':'*'}))
g.evaluate("go('home');openDest()"); g.wait_for_timeout(200); ok('sem botão, só a dica',g.evaluate("!document.querySelector('#dest .pkb')&&!!document.querySelector('#dest .tip')")); g.screenshot(path='/tmp/a_1.png'); g.evaluate("dest.close()"); g.w()
# direto do mapa pequeno
g.w(8); ok('aparece sem contar km',g.evaluate("!!document.querySelector('.her b')&&prev===null&&T.d===0"),g.evaluate('[prev,T.d]'))
g.evaluate("document.querySelector('#map-box').scrollIntoView({block:'center'})"); g.wait_for_timeout(300); g.screenshot(path='/tmp/a_0.png'); x,y=box('.her b'); ptr('pointerdown',x,y); ok('pegou no mapa pequeno',g.evaluate("__el")=='her'); ptr('pointermove',x+12,y-6); ok('mapa abriu',g.evaluate("isFull()&&!!ROT.pk()")); ptr('pointermove',260,300); p=g.evaluate("(()=>{const p=map.latLngToContainerPoint(ROT.pk().at),r=document.querySelector('#route').getBoundingClientRect();return [Math.round(p.x+r.left),Math.round(p.y+r.top)]})()"); ok('acompanha o dedo',p==[260,254],p); ptr('pointerup',260,300); g.w(40); ok('soltou, virou rota',g.evaluate("N&&N.state")=='pronta' and not txt(),g.evaluate("N&&N.to.name")); g.evaluate("endNav()"); g.w()
# arrastar direto no mapa aberto
g.evaluate("map.setZoom(14,{animate:false})"); g.w(); tg=g.evaluate("([a,b])=>{const p=map.latLngToContainerPoint([a,b]),r=document.querySelector('#route').getBoundingClientRect(),e=document.querySelector('.her b').getBoundingClientRect();return [p.x+r.left-e.left-e.width/2,p.y+r.top+46-e.top-e.height/2]}",list(P(1200,1500))); print('  ',tg)
c0=g.evaluate("map.getCenter()"); x,y=drag('.her b',*tg,hold=True); ok('pegou nela',g.evaluate("__el")=='her'); ok('levantou',g.evaluate("ROT.pk().drag"),txt()); ok('mapa parado',abs(g.evaluate("map.getCenter().lat")-c0['lat'])<1e-7); g.wait_for_timeout(250); g.screenshot(path='/tmp/a_3.png')
a=g.evaluate("(()=>{const p=map.latLngToContainerPoint(ROT.pk().at),r=document.querySelector('#route').getBoundingClientRect();return [p.x+r.left,p.y+r.top]})()"); ok('ponto acima do dedo',abs(a[0]-x)<2 and abs(a[1]-(y-46))<2,(a,x,y))
at=g.evaluate("ROT.pk().at"); ptr('pointerup',x,y); g.wait_for_timeout(150); print('  ',txt()); g.screenshot(path='/tmp/a_4.png'); g.w(40); ok('vira rota',g.evaluate("N&&N.state")=='pronta' and abs(g.evaluate("N.to.lat")-at[0])<1e-5,g.evaluate("[N.to.name,N.to.addr]")); ok('ela voltou para o lugar real',g.evaluate("Math.abs(pin.getLatLng().lat-N.from.lat)<1e-4")); g.wait_for_timeout(200); g.screenshot(path='/tmp/a_5.png')
t0=g.evaluate("[N.to.lat,N.to.lng]"); drag('.flag b',-60,70); ok('pegou a bandeira',g.evaluate("__el")=='flag',g.evaluate("__el")); g.w(40); ok('destino corrigido',g.evaluate("N.state")=='pronta' and g.evaluate("[N.to.lat,N.to.lng]")!=t0)
# guiando: não pode arrastar
g.evaluate("beginNav()"); g.w(2); drag('.her b',80,-90); ok('guiando ela não sai do lugar',not g.evaluate("ROT.pk()") and not txt()); g.evaluate("endNav()"); g.w()
# segurar o dedo no mapa; e pegar ela de novo antes de traçar
g.evaluate("endNav()"); g.w(); ptr('pointerdown',120,300); g.clock.run_for(700); ok('segurar no mapa',g.evaluate("!!ROT.pk()")); ptr('pointerup',120,300); g.w(40); ok('virou rota também',g.evaluate("N&&N.state")=='pronta'); g.evaluate("endNav()"); g.w()
drag('.her b',60,-90); x,y=box('.her.pk b'); ptr('pointerdown',x,y); ptr('pointermove',x-50,y-20); g.w(4); ok('pegou de novo, espera',g.evaluate("ROT.pk().drag&&!N")); ptr('pointerup',x-50,y-20); g.w(40); ok('rota do segundo lugar',g.evaluate("N&&N.state")=='pronta'); g.evaluate("endNav()"); g.w(); g.evaluate("ROT.startPick()"); ok('voltar fecha',g.evaluate("nativeBack()") is True and not txt())
# borda
x,y=box('.her b'); ptr('pointerdown',x,y); ptr('pointermove',x+20,y); ptr('pointermove',400,300); c1=g.evaluate("map.getCenter().lng"); g.clock.run_for(900); ok('mapa anda na borda',g.evaluate("map.getCenter().lng")>c1); ptr('pointerup',400,300); g.w(40); g.evaluate('endNav()'); g.w()
print('  ',qq(g,'quero escolher no mapa')); g.w(3); ok('por voz',"Para onde eu vou" in txt()); g.click('#pk [data-p=x]')
for w_,h_ in ((320,568),):
    g.set_viewport_size({'width':w_,'height':h_}); drag('.her b',30,-60); g.wait_for_timeout(100); g.screenshot(path=f'/tmp/a_{w_}.png'); g.w(40); g.evaluate('endNav();openDest()'); g.w(); g.screenshot(path=f'/tmp/a_{w_}d.png'); print('  ',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
print(g.errs,'falhas',bad)
junta([('/tmp/a_0.png','Segure a Charlote'),('/tmp/a_3.png','Arraste'),('/tmp/a_4.png','Solte'),('/tmp/a_5.png','Rota pronta')],'Charlote 2.6: arraste até onde quer ir','/home/claude/previa-2.6-arrastar.png')
m=Image.open('/home/claude/previa-2.6-arrastar.png'); m.thumbnail((1500,900)); m.save('/tmp/m.png')
