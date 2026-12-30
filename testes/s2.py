exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import random,sys
ZZ=[(0,0),(0,420),(150,420),(150,560),(260,560),(260,660),(330,660),(330,760),(900,760),(900,880),(980,880),(980,1600),(1200,1600)]; NM=['Rua Um','Avenida Dois','Rua das Flores','Rua Quatro','Rua Presidente Juscelino Kubitschek','Rua Seis','Rua Sete','Avenida Oito','Rua Nove','Rua Dez','Avenida Doutor Alexandre','Rua Doze']
def go(v,atraso,label,ans=False,al=True):
    g=new(); globals()['g']=g
    g.evaluate("""([cor,nm,atraso])=>{const mk=(c)=>c;window.__T=[];phoneSpeak=(t)=>new Promise(r=>{const id=sayId,s=Date.now(),p0=N?N.pos:0,L=(atraso+.35+t.length/14.5)*1000;const k=setInterval(()=>{if(sayId!==id||Date.now()-s>=L){clearInterval(k);__T.push({t,p0,p1:N&&N.pos||0,cut:sayId!==id&&Date.now()-s<L-150,n:N&&N.seg});r()}},100)});}""",[ZZ,NM,atraso])
    g.evaluate("t=>{getRoutes=async()=>[plan(t,'motor_scooter')]}",trip(ZZ,NM))
    if al: g.evaluate("a=>{shared={cell:cellOf(a[0][0],a[0][1]),when:Date.now()+1e9,on:true,list:a.map((p,i)=>({id:'q'+i,k:REPORTS[i%6],la:p[0],lo:p[1],t:Date.now()-7e6,t0:Date.now()-7e6,ok:3,no:0,f:1}))};loadShared=async()=>{}}",[P(0,200),P(0,390),P(200,560),P(500,760),P(700,760),P(980,1100),P(980,1500)])
    g.evaluate("startRoute({name:'Fim',addr:'x',lat:%f,lng:%f},{auto:true})"%P(1200,1600)); g.w(20)
    if not g.evaluate("!!(N&&N.on)"): g.evaluate("beginNav()"); g.w(1)
    if ans: g.evaluate("setTimeout(()=>speak('Claro! A capital da França é Paris, uma cidade com mais de dois milhões de habitantes. Ela fica às margens do rio Sena. É famosa pela Torre Eiffel, pelos museus e pela comida. Quer saber mais alguma coisa sobre ela?'),15000)")
    drive(g,ZZ,v=v); g.w(8); R=g.evaluate("[__T,N?N.r.man.map(m=>[m.at,m.pt]):[]]"); T,mans=R; bad2=[]
    for x in T: x['t']=x['t'].replace('direita, na','direita na').replace('esquerda, na','esquerda na')
    for at,pt in mans:
        c=[x for x in T if x['t'].lower().startswith(pt.lower()) and not x['cut'] and x['p0']>at-140 and x['p1']<at+12]
        pre=[x for x in T if (', logo depois, '+pt) in x['t'] and not x['cut'] and at-250<x['p1']<at+5]
        if not c and not pre: bad2.append((round(at),pt,[ (round(x['p0']),round(x['p1']),x['cut']) for x in T if pt in x['t']]))
    cuts=[x['t'] for x in T if x['cut']]
    print(label,f'{v*3.6:.0f} km/h','| curvas',len(mans),'| sem fala',len(bad2),'| cortadas',len(cuts),'| falas',len(T),g.errs,flush=True)
    for b in bad2: print('   PERDEU',b)
    for c in cuts: print('   CORTOU',c[:90])
    if len(sys.argv)>1: [print('    ',round(x['p0']),round(x['p1']),x['cut'],x['t'][:110]) for x in T]
go(4,.2,'devagar'); go(7,.2,'normal'); go(9,.2,'rapido'); go(12,.2,'muito rapido'); go(7,1.2,'voz atrasada'); go(7,.2,'conversando',ans=True)
