exec(open('/tmp/s2.py').read().split("def go(")[0])
Z=[(0,0),(0,700),(400,700)]
def c(k,id,t,arq,f=0):
    g=new(); globals()['g']=g; g.evaluate("()=>{window.__T=[];phoneSpeak=(t)=>{__T.push(t);return new Promise(r=>setTimeout(r,3500))}}")
    g.evaluate("t=>{getRoutes=async()=>[plan(t,'motor_scooter')]}",trip(Z,['Avenida Cardeais','Rua dos Sabiás']))
    g.evaluate("a=>{shared={cell:cellOf(a[0],a[1]),when:Date.now()+1e9,on:true,list:[{id:a[2],k:a[3],la:a[0],lo:a[1],t:Date.now()-a[4]*6e4,t0:Date.now()-a[4]*6e4,ok:3,no:0,f:a[5]}]};loadShared=async()=>{}}",[*P(0,330),id,k,t,f])
    g.evaluate("startRoute({name:'Farmácia do Daniel',addr:'x',lat:%f,lng:%f},{auto:true})"%P(400,700)); g.w(12); g.evaluate("beginNav()"); g.w(9)
    drive(g,Z,v=6,stop=255); g.wait_for_timeout(800); g.screenshot(path=arq); print(k,g.evaluate("[__T.filter(t=>!/Siga|Vamos/.test(t)),document.querySelector('.av27')?.innerText,document.querySelector('#nv .say')?.innerText]"),g.errs)
c('buraco','b2',120,'/tmp/w_1.png',1); c('fechada','f3',45,'/tmp/w_2.png',1); c('acidente','a5',60,'/tmp/w_3.png',1); c('agua','g1',30,'/tmp/w_4.png')
g=new(); print(g.evaluate("""()=>{const o={};for(const k of ['buraco','acidente','agua','semdef','fechada','perigo','rad','lom','trem']){const s=new Set();for(let i=0;i<60;i++)s.add(warnText({k,id:'q'+i,la:1,lo:1,t:Date.now()-7.2e6,max:k==='rad'?40:0},100));o[k]=[s.size,Math.max(...[...s].map(x=>x.length)),[...s][0]]}return JSON.stringify(o)}"""))
