exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import os,time
LUG=[]
def cfg(g,la,lo):
    H={'access-control-allow-origin':'*'}
    def nm(r):
        f='/tmp/nomes_t/v1/'+r.request.url.split('/nomes/v1/')[1]; ped.append((os.path.basename(f),os.path.getsize(f) if os.path.exists(f) else 0))
        r.fulfill(status=200,body=open(f).read(),headers=H) if os.path.exists(f) else r.fulfill(status=404,body='',headers=H)
    g.route('**/nomes/v1/**',nm)
    def lg(r):
        if r.request.method=='POST': LUG.append(json.loads(r.request.post_data)); return r.fulfill(status=200,body='{}',headers=H)
        r.fulfill(status=200,body='{"lugares":[]}',headers=H)
    g.route('**/api/lugares**',lg)
    g.route('**/nominatim.openstreetmap.org/**',lambda r:r.fulfill(status=200,body='[]',content_type='application/json',headers=H)); g.route('**/photon.komoot.io/**',lambda r:r.fulfill(status=200,body='{"features":[]}',headers=H))
    g.evaluate("([la,lo])=>{regionNow=async()=>({lat:la,lng:lo});hereNow=async()=>({lat:la,lng:lo});prev=lastFix={lat:la,lng:lo,t:Date.now(),v:0};cacheQ.clear()}",[la,lo])
ped=[]
g=new(); cfg(g,-23.4853,-51.7918)
def busca(q,n=5):
    ped.clear(); g.evaluate("q=>{window.__b=null;ROT.names27(q,{lat:-23.4853,lng:-51.7918}).then(l=>__b=l.map(x=>[x.name,x.addr,+x.km.toFixed(1),+x.sc.toFixed(2)]),e=>__b=String(e))}",q)
    for _ in range(100):
        g.clock.run_for(200); g.wait_for_timeout(30)
        if g.evaluate("__b!==null"): break
    r=g.evaluate("__b"); print('\n»',q,'|',len(ped),'arquivos',round(sum(x[1] for x in ped)/1e6,1),'MB'); [print('   ',x) for x in (r[:n] if isinstance(r,list) else [r])]; return r
r=busca('Supermercado Camilo'); ok('Camilo de Marialva em primeiro','Camilo Atacadista'==r[0][0] and r[0][2]<3,r[0])
r=busca('camilos'); ok('com erro de digitação',bool(r) and 'Camilo' in r[0][0])
for q in ('hospital','hospital maringa','supermercado cidade canção sarandi','farmácia santa rita','hospital marialva','escola nilo peçanha','santa casa maringá','havan','lanchonete do gordo','igreja matriz','apolo escola','sicredi','magazine luiza','hospital universitário','auto escola parana'): busca(q,3)
# tela de verdade
g.evaluate("openDest()"); g.fill('#dest-q','Supermercado Camilo'); g.evaluate("void search()"); g.w(25); g.wait_for_timeout(200); t=g.inner_text('#dest-l'); print(t[:400].replace('\n',' | ')); ok('na tela, Marialva primeiro','Marialva' in t.split('km')[0]); ok('oferece ensinar','Não é nenhum destes' in t); g.screenshot(path='/tmp/u_1.png')
g.fill('#dest-q','Lanchonete da Dona Zefinha Teste'); g.evaluate("void search()"); g.w(25); g.wait_for_timeout(200); t=g.inner_text('#dest-l'); print(t[:300].replace('\n',' | ')); ok('não achou: ensina','Me ensina' in t); g.screenshot(path='/tmp/u_2.png'); g.click('.add27'); g.wait_for_timeout(200); g.screenshot(path='/tmp/u_3.png'); g.click('#novo27 [data-n=aqui]'); g.w(10); ok('salvou onde estou',g.evaluate("ROT.mineL().length")==1 and len(LUG)==1,LUG); g.evaluate("endNav(true)")
r=busca('dona zefinha'); ok('acha o que aprendeu',r and 'Zefinha' in r[0][0],r[:1])
print(g.errs,'falhas',bad)
