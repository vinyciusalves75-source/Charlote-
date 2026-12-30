src=open('/tmp/r10.py').read(); i=src.index("src="); exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
def box(sel): return g.evaluate("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}",sel)
g=new(); print('toque', g.evaluate("[navigator.maxTouchPoints,'ontouchstart' in window]"))
c=g.context.new_cdp_session(g); c.send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':5})
def tch(t,x=0,y=0): c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y,'id':1}]})
def swipe(x,y,x2,y2,n=30):
    tch('touchStart',x,y); g.wait_for_timeout(30)
    for i in range(1,n+1): tch('touchMove',x+(x2-x)*i/n,y+(y2-y)*i/n); g.wait_for_timeout(12)
    tch('touchEnd')
g.evaluate("window.pcx=0;addEventListener('pointercancel',()=>pcx++,true);go('home');document.querySelector('#map-box').scrollIntoView({block:'center'})"); g.w(8)
sy=g.evaluate("scrollY"); x,y=box('.her b'); swipe(x,y,x+80,y+90); st=g.evaluate("[pcx,isFull(),!!ROT.pk(),scrollY]"); ok('puxou do mapa pequeno',st[0]==0 and st[1] and st[2],st); g.w(40); ok('virou rota',g.evaluate("N&&N.state")=='pronta',g.evaluate("[pcx,N&&N.to.name]")); 
c0=g.evaluate("[map.getCenter().lat,map.getCenter().lng]"); x,y=box('.flag b'); swipe(x,y,x-70,y+50); ok('bandeira',g.evaluate("!!ROT.pk()&&pcx===0")); ok('mapa parado com a bandeira',abs(g.evaluate("map.getCenter().lat")-c0[0])<1e-7); g.w(40); ok('rota nova',g.evaluate("N&&N.state")=='pronta')
g.evaluate("endNav()"); g.w(); c0=g.evaluate("map.getCenter().lng"); swipe(300,300,200,320); g.w(); ok('arrastar o mapa continua normal',abs(g.evaluate("map.getCenter().lng")-c0)>1e-5 and not g.evaluate("ROT.pk()"))
c0=g.evaluate("map.getCenter().lng"); tch('touchStart',300,260); g.clock.run_for(700); g.wait_for_timeout(50); ok('segurar no mapa',g.evaluate("!!ROT.pk()")); 
for i in range(10): tch('touchMove',300-i*8,260+i*4); g.wait_for_timeout(12)
ok('mapa não anda junto',abs(g.evaluate("map.getCenter().lng")-c0)<1e-7,g.evaluate("ROT.pk().at")); tch('touchEnd'); g.w(40); ok('rota',g.evaluate("N&&N.state")=='pronta' and g.evaluate("pcx")==0,g.evaluate("pcx"))
g.evaluate("endNav();fullMap(false)"); g.w()
g.evaluate("speedNow=6"); x,y=box('.her b'); swipe(x,y,x+60,y+40); ok('andando, não arrasta',not g.evaluate("ROT.pk()")); print(g.errs,'falhas',bad)
