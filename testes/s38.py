exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
def VIA(i,hw,pts,**t): return {'type':'way','id':i,'tags':{'highway':hw,**t},'geometry':[{'lat':P(*a)[0],'lon':P(*a)[1]} for a in pts]}
g=new(); ways=[VIA(1,'secondary',[(0,-100),(0,900)],oneway='yes',name='Avenida Um',maxspeed='60'),VIA(2,'cycleway',[(8,-100),(8,900)])]
g.evaluate("(w)=>{ROADS.clear();OTHER.clear();addRoads(w);covers=[{lat:-23.42,lng:-51.94,r:9000}];fullMap(true)}",ways)
drive(g,[(8,0),(8,300)],v=8); fl=g.evaluate("__say.map(x=>x[1])"); ok('25 a 29 km/h na ciclovia: não reclama',not any('ciclovia' in x for x in fl),fl)
drive(g,[(8,300),(8,700)],v=11); fl=g.evaluate("__say.map(x=>x[1])"); ok('40 km/h na ciclovia: avisa 32',sum('máximo é 32' in x for x in fl)==1,fl)
g=new(); g.evaluate("(w)=>{ROADS.clear();OTHER.clear();addRoads(w);covers=[{lat:-23.42,lng:-51.94,r:9000}];fullMap(true)}",ways); drive(g,[(0,0),(0,600)],v=11); fl=g.evaluate("__say.map(x=>x[1])"); ok('na rua ao lado não fala de ciclovia',not any('ciclovia' in x for x in fl),fl)
# ciclovia no sentido contrário da rua: não aprende mão dupla nem avisa contramão
g=new(); g.evaluate("(w)=>{ROADS.clear();OTHER.clear();addRoads(w);covers=[{lat:-23.42,lng:-51.94,r:9000}];fullMap(true);cfg27.mao=true}",ways); drive(g,[(6,700),(6,0)],v=6); fl=g.evaluate("__say.map(x=>x[1])"); ok('ciclovia no contrafluxo não vira contramão',not any('ontram' in x or 'mão desta' in x for x in fl),fl)
# nota de segurança: com ciclovia vence, ciclomotor não usa
EE=[{'length':1.2,'use':'cycleway','road_class':'service_other'},{'length':.3,'use':'road','road_class':'residential'}]; RR=[{'length':1.1,'use':'road','road_class':'residential'}]; A2=[{'length':1.0,'use':'road','road_class':'secondary','speed_limit':50,'cycle_lane':'dedicated'}]; A3=[{'length':1.0,'use':'road','road_class':'secondary','speed_limit':50}]
c=lambda e:g.evaluate("(e)=>{const o=ROT.cost27(e);return [Math.round(o.risk),Math.round(o.ciclo),Math.round(o.off)]}",e)
ok('ciclovia mais longa ganha da rua calma',c(EE)[0]<c(RR)[0],(c(EE),c(RR))); ok('avenida com ciclofaixa melhor que sem',c(A2)[0]<c(A3)[0]*.6,(c(A2),c(A3)))
g.evaluate("write('scooters-tipo','cicl')"); ok('ciclomotor não vai para a ciclovia',c(EE)[0]>c(RR)[0]*5 and c(EE)[2]>1000,c(EE)); print('falhas',bad,g.errs)
