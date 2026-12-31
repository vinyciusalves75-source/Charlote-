exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
RA=[(0,0),(0,600),(1200,600),(1200,1500)]; RB=[(0,0),(400,0),(400,900),(1200,900),(1200,1500)]; RC=[(0,0),(-200,0),(-200,1500),(1200,1500)]; nm=lambda p,c:[p+str(i) for i in range(len(c))]
def cena(moto,bici,edges,auto='ok',pre='',go=True,auto_=False,down=False,people=None,mine=None):
    g=new()
    g.evaluate("""([moto,bici,edges,auto,down])=>{ROT.setPaths&&ROT.setPaths([]);window.__tr=[];
      const mk=(t,c,tag)=>{const r=plan(t,c);r.tag=tag;r.enc=tag;return r};
      routeBy=async(cost,from,to,o)=>{const l=cost==='motor_scooter'?moto:cost==='bicycle'?bici:[];if(!l.length)throw new Error('mapa 400');return l.map(([t,tag])=>mk(structuredClone(t),cost,tag))};
      trace=async(r,c,a)=>{__tr.push([r.tag,c]);if(down)throw new Error('mapa 500');if(c==='auto'){if(auto[r.tag]==='nao')throw new Error('mapa 400');return{edges:[]}}
        const E=edges[r.tag],T=E.reduce((x,e)=>x+e[0],0);return{edges:E.map(e=>({length:r.m/1000*e[0]/T,road_class:e[1],speed_limit:e[2]||undefined,use:e[3]||'road',surface:'paved_smooth',unpaved:false,cycle_lane:'none'}))}};
      auditRoutes=async(l)=>{for(const r of l)r.contra=300;return l};loadShared=async()=>{}}""".replace("auto,down])","auto,down])"),[moto,bici,edges,{} if auto=='ok' else auto,down])
    if people: g.evaluate("p=>{shared={cell:cellOf(p.la,p.lo),when:Date.now()+1e9,on:true,list:[{id:'k',k:p.k,la:p.la,lo:p.lo,t:Date.now(),t0:Date.now(),ok:3,no:0,f:1}]}}",people)
    g.evaluate("ROT.log27.length=0;startRoute({name:'Fim',addr:'x',lat:%f,lng:%f},{auto:%s})"%(*P(1200,1500),'true' if auto_ else 'false')); g.w(45)
    g.L=g.evaluate("N.list.map(r=>[r.tag,tag27(N,r)[1],tag27(N,r)[2],r===N.r,r.hw])"); return g
E1={'rapida':[(1,'primary',60),(.3,'residential')],'normal':[(1,'secondary',50),(.3,'residential')],'calma':[(1,'residential'),(.2,'tertiary',40)],'br':[(1,'residential'),(.4,'trunk',60)]}
TA,TB,TC=trip(RA,nm('Av ',RA)),trip(RB,nm('Rua ',RB)),trip(RC,nm('Travessa ',RC))

E1['ciclo']=[(.8,'service_other',0,'cycleway'),(.3,'residential')]
g=cena([[TA,'rapida'],[TB,'normal']],[[TC,'ciclo']],E1); print(g.L); ok('ciclovia em primeiro',g.L[0][0]=='ciclo' and g.L[0][3] and 'pela ciclovia' in g.L[0][1] and 'de ciclovia' in g.L[0][2]); g.wait_for_timeout(200); g.screenshot(path='/tmp/y_ciclo.png')
g.evaluate("beginNav()"); g.w(26); f=g.evaluate("ROT.log27.map(l=>l[3])"); ok('avisa que usa ciclovia, até 32',any('ciclovia' in x and '32' in x for x in f),f)
g=cena([[TB,'normal']],[[TC,'ciclo'],[TA,'calma']],E1); print(g.L); ok('ciclovia ganha da rua calma',g.L[0][0]=='ciclo')
print('falhas',bad,g.errs)
