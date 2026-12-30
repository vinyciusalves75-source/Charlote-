exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import subprocess
def real(r):
    u=r.request.url; p=subprocess.run(['curl','-s','--compressed','-w','\n%{http_code}',u],capture_output=True).stdout.decode(); b,c=p.rsplit('\n',1); ped.append((u.split('/')[-1],len(b))); r.fulfill(status=int(c),body=b,headers={'access-control-allow-origin':'*'})
ped=[]; g=new(); g.route('**/raw.githubusercontent.com/**',real); g.route('**/api/lugares**',lambda r:r.fulfill(status=200,body='{"lugares":[]}',headers={'access-control-allow-origin':'*'}))
for q,la,lo in (('Supermercado Camilo',-23.4853,-51.7918),('hospital maringa',-23.42,-51.93),('Drogasil',-23.5505,-46.6333),('Havan',-26.9,-48.65),('pizzaria bella',-22.9035,-43.1766),('hospital das clinicas',-23.5505,-46.6333),('Mercado Central',-19.92,-43.94),('Sorveteria',-3.73,-38.52)):
    ped.clear(); t=time.time() if 'time' in globals() else 0
    g.evaluate("([q,la,lo])=>{window.__b=null;ROT.names27(q,{lat:la,lng:lo}).then(l=>__b=l.map(x=>[x.name,x.addr,+x.km.toFixed(1)]),e=>__b=String(e))}",[q,la,lo])
    for _ in range(300):
        g.clock.run_for(100); g.wait_for_timeout(40)
        if g.evaluate("__b!==null"): break
    r=g.evaluate("__b"); print('»',q,'|',len(ped),round(sum(x[1] for x in ped)/1e6,1),'MB'); [print('    ',x) for x in (r[:3] if isinstance(r,list) else [r])]
print(g.errs)
