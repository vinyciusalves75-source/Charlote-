exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import sys
bub=lambda:g.evaluate("(()=>{const e=document.querySelector('.cgb');return e.hidden?'':e.innerText.replace(/\\n+/g,' | ')})()")
def novo():
    global g; g=new(); g.evaluate("()=>{window.__T=[];phoneSpeak=(t)=>new Promise(r=>{const s=sayId,a=Date.now(),L=t.length/14*1000,p=prev&&[prev.lat,prev.lng];__T.push([Date.now(),t,p]);const k=setInterval(()=>{if(sayId!==s||Date.now()-a>L){clearInterval(k);r()}},50)});const f=reroute;window.__R=[];reroute=(o)=>{__R.push([Date.now(),!!(o&&o.calado),prev.lat,prev.lng,!!N.redo]);return f(o)}}"); return g
XY=lambda la,lo:((lo-LO0)*kx,(la-LA0)*ky)
def inicia():
    g.evaluate("startRoute(%s)"%D); g.w(34); g.evaluate("()=>{const k=N.list.findIndex(r=>Math.round(r.man[0].at)===600);N.k=k;N.r=N.list[k];beginNav();}"); g.w(1)
def vai(v=7,ate=900,acc=0,seed=0):
    import random; R=random.Random(seed); inicia(); y=0
    while y<ate: g.evaluate(FIX,[*P(R.gauss(0,acc),y+R.gauss(0,acc)),v]); g.clock.run_for(1000); y+=v
    return g.evaluate("[__T.map(x=>[x[1],x[2]]),__R]")

def way(i,a,c,ow=None,nm='',n=12): return {'type':'way','id':i,'tags':{'highway':'secondary' if i==1 else 'residential','name':nm,**({'oneway':ow} if ow else {})},'geometry':[{'lat':P(a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n)[0],'lon':P(a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n)[1]} for k in range(n+1)]}
def marg(dx,gauss=0,rx=None,v=7,ate=700):
    import random; Q=random.Random(3); novo(); W=[way(1,(0,-200),(0,1700),'yes','Avenida Cristóvão'),way(2,(dx,-200),(dx,1700),'yes','Avenida Massuo'),way(3,(0,400),(dx,400),None,'Acesso')]
    C1=[(0,0),(0,400),(dx,400),(dx,1500),(600,1500)]; N1=['Avenida Cristóvão','Acesso','Avenida Massuo','Avenida dos Cardeais','x']
    g.evaluate("([w,t1,t2])=>{ROADS.clear();addRoads(w);covers=[{lat:-23.42,lng:-51.94,r:9000}];window.__Q=[];getRoutes=async(a,b,o)=>{__Q.push([a.lat,a.lng]);const m=(a.lng+51.94)*%f;return [plan(__Q.length===1||m<%f?t1:t2(a),'motor_scooter')]}}".replace("t2(a)","t2")%(kx,dx/2),[W,trip(C1,N1),trip([(dx,0),(dx,1500),(600,1500)],['Avenida Massuo','Avenida dos Cardeais','x'])])
    g.evaluate("startRoute(%s)"%D); g.w(20); g.evaluate("beginNav()"); g.w(1); y=0; rx=dx if rx is None else rx
    while y<ate: g.evaluate(FIX,[*P(rx+Q.gauss(0,gauss),y+Q.gauss(0,gauss)),v]); g.clock.run_for(1000); y+=v
    return g.evaluate("[__R.map(r=>r.slice(0,4)),__T.map(x=>x[1]),__Q.length]")
for dx in (12,16,22):
  for ga in (0,2.5):
    R,T,q=marg(dx,ga); ok(f'já na marginal a {dx} m, GPS ±{ga}',len(R)==1 and R[0][1] and not any('Acesso' in t or 'esquerda' in t or 'Recalc' in t for t in T[1:]),(R and round(XY(*R[0][2:])[1]),T))
for ga in (0,2.5,4):
    R,T,q=marg(16,ga,rx=0,ate=380); ok(f'na avenida certa, GPS ±{ga}: não mexe',not R,(R,T))
print('falhas',bad,g.errs)
def stay(xy,secs,step=2,sp=0):
    la,lo=P(*xy)
    for _ in range(int(secs/step)): g.evaluate("([a,b,s])=>onPos({coords:{latitude:a,longitude:b,accuracy:6,speed:s,altitude:500,altitudeAccuracy:4,heading:null},timestamp:Date.now()})",[la,lo,sp]); g.clock.run_for(step*1000)
# ---- chegada longe do ponto salvo, Sair no meio da resposta, perigo parado, tempo e bateria ----
bad=0
g=new(); g.evaluate("([a,b])=>write('scooters-places',{casa:{name:'Casa',addr:'x',lat:a,lng:b}})",[*P(1200,1500)])
g.evaluate("([a,b])=>{getRoutes=getRoutes;startRoute({name:'Casa',addr:'x',lat:a,lng:b})}",[*P(1200,1500)]); g.w(34); g.evaluate("()=>{const k=N.list.findIndex(r=>Math.round(r.man[0].at)===600);N.k=k;N.r=N.list[k];beginNav();fullMap(true)}"); g.w(1)
drive(g,A,stop=2500); stay((1000,1500),8); ok('em casa, a 200 m do ponto: ainda não pergunta',not bub(),bub()); stay((1000,1500),14); ok('pergunta se chegou','Você chegou?' in bub(),bub())
g.click('.cgb [data-b=cheguei]'); g.w(5); ok('oferece corrigir a Casa','Corrigir o ponto da Casa' in bub(),bub()); g.wait_for_timeout(200); g.screenshot(path='/tmp/y_casa.png'); g.click('.cgb [data-b=lugsim]'); g.w(2)
c=g.evaluate("(()=>{const c=read('scooters-places').casa;return [c.lat,c.lng]})()"); ok('Casa corrigida',abs(XY(*c)[0]-1000)<12,XY(*c)); g.evaluate("endNav()")
# perigo na tela com a scooter parada
g=new(); g.evaluate("startRoute(%s)"%D); g.w(34); g.evaluate("()=>{const k=N.list.findIndex(r=>Math.round(r.man[0].at)===600);N.k=k;N.r=N.list[k];write('scooters-avisos',[{id:'h1',k:'buraco',la:-23.42+300/111195,lo:-51.94,t:Date.now(),f:1}]);beginNav();fullMap(true)}"); g.w(1)
drive(g,A,stop=280); t1=g.inner_text('#nv .top'); stay((0,285),16); t2=g.inner_text('#nv .top'); ok('perigo aparece andando e some parada','Buraco' in t1 and 'Buraco' not in t2,(t1,t2))
# mesma régua de tempo e bateria
R=g.evaluate("""([a])=>{O.m=20000;O.e=26000;routes=[1,2,3].map(i=>({m:5500,moving:990,max:9,start:1,end:2}));return ['motor_scooter','bicycle','motorcycle'].map(c=>{const r=plan(JSON.parse(JSON.stringify(a)),c);return [c,Math.round(r.m),Math.round(r.s/6)/10,+useOf(r.eq,100).toFixed(1)]})}""",[trip(ZZ if 'ZZ' in globals() else A,NA)])
ok('tempo e bateria iguais para caminhos iguais',max(x[2] for x in R)-min(x[2] for x in R)<1.5 and max(x[3] for x in R)/min(x[3] for x in R)<1.2,R)
print('falhas2',bad,g.errs)
