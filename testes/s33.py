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
for v in (4,5,7,9,12):
  for acc in (0,2.5):
    novo(); T,R=vai(v,900,acc); y0=[XY(r[2],r[3])[1] for r in R]; fr=[(round(XY(*p)[1]) if p else None,t) for t,p in T if p and XY(*p)[1]>560]
    ok(f'passou reto a {v*3.6:.0f} km/h, GPS ±{acc}',bool(y0) and 612<y0[0]<680 and [t for y,t in fr if 'Siga' in t or 'Recalc' in t][:1]==['Recalculando o caminho.'],(('recalculou %.0f m depois'%(y0[0]-600)) if y0 else 'nunca',fr[:4]))
# faz a curva certo: não pode recalcular
for v in (3,5,7,9,12):
  for acc in (0,3):
    import random; Q=random.Random(5); novo(); inicia()
    for (x0,y0_),(x1,y1) in zip(A,A[1:]):
        LL=math.hypot(x1-x0,y1-y0_); ss=0
        while ss<LL: g.evaluate(FIX,[*P(x0+(x1-x0)*ss/LL+Q.gauss(0,acc)+4,y0_+(y1-y0_)*ss/LL+Q.gauss(0,acc)),v]); g.clock.run_for(1000); ss+=v
    R=g.evaluate("__R"); ok(f'curva certa a {v*3.6:.0f} km/h, GPS ±{acc}: não recalcula',not R,[[round(k) for k in XY(r[2],r[3])] for r in R])
print('falhas',bad,g.errs)
