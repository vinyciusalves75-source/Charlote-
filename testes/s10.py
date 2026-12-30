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
g=cena([[TA,'rapida'],[TB,'normal']],[[TC,'calma']],E1); print(g.L); ok('mais seguro em primeiro',g.L[0][0]=='calma' and g.L[0][3] and g.L[0][1]=='Mais seguro'); ok('mais rápida depois, como escolha',any(x[1]=='Mais rápido' for x in g.L[1:])); g.wait_for_timeout(200); g.screenshot(path='/tmp/v_1.png')
g.click('[data-pk="1"]'); g.w(3); ok('a pessoa pode escolher outra',g.evaluate("N.r.tag")==g.L[1][0] and g.evaluate("N.list[0].tag")=='calma',g.evaluate("N.r.tag"))
g=cena([[TA,'br'],[TB,'normal']],[],E1); print(g.L); ok('rodovia escondida é descoberta e vai para o fim',g.L[0][0]=='normal' and g.L[-1][1]=='Passa por rodovia',g.L)
g=cena([[TA,'rapida'],[TB,'normal']],[[TC,'calma']],E1,auto={'calma':'nao'}); print(g.L); ok('contramão não fica nem como opção',all(x[0]!='calma' for x in g.L) and g.L[0][0]=='normal')
g=cena([[TA,'rapida'],[TB,'normal']],[[TC,'calma']],E1,down=True); print(g.L,g.inner_text('#nv')[-330:].replace('\n',' | ')); ok('sem conferir, não diz que é seguro',not any('Mais seguro' in x[1] for x in g.L) and 'Não consegui conferir' in g.inner_text('#nv'))
p=P(-200,700); g=cena([[TA,'rapida'],[TB,'normal']],[[TC,'calma']],E1,people={'k':'agua','la':p[0],'lo':p[1]}); print(g.L); ok('alagamento muda a escolha',g.L[0][0]=='normal')
g=cena([[TA,'rapida'],[TB,'normal']],[[TC,'calma']],E1,auto_=True); g.w(20); q=g.evaluate("ROT.log27.map(l=>l[3])"); ok('sai guiando pelo mais seguro e avisa',g.evaluate("N.on&&N.r.tag")=='calma' and 'Escolhi o caminho mais seguro' in q[0],q[:2])
g=cena([[TA,'br']],[],E1,auto_=True); g.w(20); ok('só rodovia: não sai sozinha',not g.evaluate("N.on"),g.evaluate("ROT.log27.map(l=>l[3])")); g.wait_for_timeout(100); g.screenshot(path='/tmp/v_2.png')
# recalculou no meio e o caminho novo pega rodovia
g=cena([[TB,'normal']],[],E1); g.evaluate("beginNav()"); g.w(2); g.evaluate("([t,u])=>{const mk=(t,c,tag)=>{const r=plan(t,c);r.tag=tag;r.enc=tag;return r};routeBy=async(c)=>c==='bicycle'?[mk(structuredClone(u),'bicycle','calma')]:[mk(structuredClone(t),'motor_scooter','br')];const r=mk(structuredClone(t),'motor_scooter','br');Object.assign(N,{r,list:[r],k:0});ROT.log27.length=0;auditNow(N)}",[TA,TC]); g.w(20); ok('andando, troca sozinha',g.evaluate("N.r.tag")=='calma',g.evaluate("ROT.log27.map(l=>l[3])")); print(g.errs,'falhas',bad)
