# passeia nas pistas paralelas reais de 16 cidades
exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import json,sys,random
L=json.load(open(sys.argv[1])); g=new(); tot=0; errou=[]
for z in L:
  for ga in (0,3):
    R=random.Random(7); tot+=1
    g.evaluate("""(z)=>{if(N)endNav();window.__T=[];phoneSpeak=async(t)=>{__T.push(t)};window.__R=window.__R||0;ROADS.clear();OTHER.clear();addRoads(z.roads);covers=[{lat:z.path[0].lat,lng:z.path[0].lon,r:9000}];loadRoads=async()=>{};loadShared=async()=>{};
      window.__q=1;window.__Qs=[];getRoutes=async(a,b,o)=>{if(!__q++)return [plan(JSON.parse(JSON.stringify(z.ra)),'motor_scooter')];let m=null,d=1e9;for(const r of z.rb){const e=M([r.p.lat,r.p.lon],[a.lat,a.lng]);if(e<d){d=e;m=r}}__Qs.push([a.lat,a.lng,m.d]);return [plan(JSON.parse(JSON.stringify(m.t)),'motor_scooter')]};
      onPos({coords:{latitude:z.path[0].lat,longitude:z.path[0].lon,accuracy:5,speed:0,heading:null},timestamp:Date.now()});N={state:'pronta',list:[plan(JSON.parse(JSON.stringify(z.ra)),'motor_scooter')],k:0,to:{name:'Fim',lat:z.end.lat,lng:z.end.lon,addr:''},said:new Set()};N.r=N.list[0];beginNav();fullMap(true)}""",z)
    ja=99; first=g.evaluate("N.r.man.slice(0,3).map(m=>[Math.round(m.at),m.pt])"); at=None
    for i,p in enumerate(z['path'][1:]):
        k=111195; la=p['lat']+R.gauss(0,ga)/k; lo=p['lon']+R.gauss(0,ga)/(k*math.cos(math.radians(p['lat'])))
        g.evaluate("([a,b])=>onPos({coords:{latitude:a,longitude:b,accuracy:5,speed:7.5,altitude:500,altitudeAccuracy:4,heading:null},timestamp:Date.now()})",[la,lo]); g.clock.run_for(1000)
        if at is None and g.evaluate("__Qs.length"): at=(i+1)*7.5; ja=g.evaluate("([a,b])=>onRoute(N.r,a,b).d",[z["path"][min(i+4,35)]["lat"],z["path"][min(i+4,35)]["lon"]])
    st=g.evaluate("[onRoute(N.r,prev.lat,prev.lng).d,N.done]"); fim=g.evaluate("""(z)=>{const p=z.path.at(-1),q=onRoute(N.r,p.lat,p.lon);const w=[...ROADS.values()].map(w=>w);return +q.d.toFixed(1)}""",z)
    ok_=fim<7.5 or bool(st[1]) or ja<9; fim=min(fim,round(ja,1)); 
    if not ok_: errou.append((z['city'],z['A'],z['B'],z['gap'],ga,fim,at,first))
    print('ok   ' if ok_ else 'FALHA',z['city'],'|',z['A'],'→',z['B'],z['gap'],'m GPS ±%d'%ga,'corrigiu em',at,'m | rota a',fim,'m da pista')
print('testes',tot,'erros',len(errou),g.errs[:3]); [print(e) for e in errou]
