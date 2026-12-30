exec(open('/tmp/s2.py').read().split("def go(")[0])
def cena(d1,espera,alerta,label,NM=['Avenida Cardeais','Rua Sabias','Rua Tres'],hab=None):
    Z=[(0,0),(0,d1),(400,d1),(400,d1+300)]; g=new(); globals()['g']=g
    g.evaluate("""()=>{window.__T=[];phoneSpeak=(t)=>new Promise(r=>{const id=sayId,s=Date.now(),L=(.4+t.length/14.5)*1000;const k=setInterval(()=>{if(sayId!==id||Date.now()-s>=L){clearInterval(k);__T.push([Math.round(s/100)/10,N?Math.round(N.pos):-1,sayId!==id&&Date.now()-s<L-150,t]);r()}},100)})}""")
    g.evaluate("t=>{getRoutes=async()=>[plan(t,'motor_scooter')]}",trip(Z,NM))
    if alerta: g.evaluate("a=>{shared={cell:cellOf(a[0],a[1]),when:Date.now()+1e9,on:true,list:[{id:'q1',k:'buraco',la:a[0],lo:a[1],t:Date.now()-3.2e7,t0:Date.now()-3.2e7,ok:1,no:0}]};loadShared=async()=>{}}",P(0,alerta))
    for i in range(3): fix(g,*P(0,0),v=0) if 'fix' in globals() else None
    g.evaluate("startRoute({name:'Farmacia',addr:'x',lat:%f,lng:%f},{auto:true})"%P(400,d1+300)); g.w(12)
    if not g.evaluate("!!(N&&N.on)"): g.evaluate("beginNav()")
    t0=g.evaluate("Date.now()/1000"); g.w(espera); a=g.evaluate("__T"); print('##',label,'| parado',espera,'s | falas:',len(a)); [print('   ',round(x[0]-t0,1),x[1],'CORT' if x[2] else '',x[3][:140]) for x in a]
    g.screenshot(path='/tmp/s20.png') if label[0]=='A' else None
    drive(g,Z,v=6); g.w(5); b=g.evaluate("__T")[len(a):]; print('   --- andando'); [print('   ',round(x[0]-t0,1),x[1],'CORT' if x[2] else '',x[3][:140]) for x in b]; print(g.errs,flush=True)
cena(50,20,10,'A: curva a 50 m com buraco a 10 m'); cena(50,20,0,'B: curva a 50 m'); cena(25,45,0,'C: curva a 25 m, demora para sair'); cena(200,20,10,'D: curva a 200 m')
