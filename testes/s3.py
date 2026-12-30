exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import json
# marginal que o mapa diz ser de mão única no sentido contrário, com transversais
def way(i,cor,ow=None,name='',hw='secondary'): return {'type':'way','id':i,'tags':{'highway':hw,**({'oneway':ow} if ow else {}),**({'name':name} if name else {})},'geometry':[{'lat':P(*c)[0],'lon':P(*c)[1]} for c in cor]}
MARG=[(900,0),(600,0),(300,0),(0,0)]  # sentido do mapa: de 900 para 0; ele anda de 0 para 900
E=[way(1,MARG[2:],'yes','Avenida Marginal'),way(2,MARG[1:3],'yes','Avenida Marginal'),way(3,MARG[:2],'yes','Avenida Marginal'),way(4,[(300,0),(300,500)],None,'Rua Norte'),way(5,[(600,0),(600,500)],None,'Rua Ipê'),way(6,[(900,0),(900,500)],None,'Rua Sul'),way(7,[(300,500),(600,500),(900,500)],None,'Rua Alta')]
g=new(); say=lambda:g.evaluate("ROT.log27.map(l=>l[3])")
g.evaluate("""([els,bk,fw])=>{overpass=async(q)=>/way\\(/.test(q)?els:[];ROADS.clear();covers=[];
 window.__req=[];getRoutes=async(from,to,o)=>{__req.push([from.lat,from.lng]);const x=(from.lng-LO0_)*KX;const near=Math.abs(from.lat-LA0_)<1e-4;
  // o serviço, na marginal, só deixa voltar; saindo da esquina, segue pela transversal
  if(near&&![300,600,900].some(v=>Math.abs(v-x)<6)) return [plan(bk,'motor_scooter')];
  const k=[300,600,900].findIndex(v=>Math.abs(v-x)<6); return [plan(fw[Math.max(0,k)],'motor_scooter')]}}""".replace('LO0_','('+str(LO0)+')').replace('LA0_','('+str(LA0)+')').replace('KX',str(kx)),[E,trip([(100,0),(0,0),(0,500),(900,500)],['Avenida Marginal','Rua Z','Rua Alta']),[trip([(c,0),(c,500),(900,500)],['Rua Norte' if c==300 else 'Rua Ipê','Rua Alta']) for c in (300,600)]+[trip([(900,0),(900,500)],['Rua Sul'])]])
def ride(a,b,v=8): drive(g,[(a,0),(b,0)],v=v)
g.evaluate("fullMap(true)"); ride(0,60); g.w(1)
g.evaluate("startRoute({name:'Fim',addr:'x',lat:%f,lng:%f},{auto:true})"%P(900,500)); g.w(12)
if not g.evaluate("!!(N&&N.on)"): g.evaluate("beginNav()")
g.w(1); g.evaluate("ROT.log27.length=0"); ride(60,290); g.w(1)
ok('contramão desligada: não fala nada disso',not any('contram' in s or 'mão desta' in s for s in say()),say()[:6]); ok('sem faixa na tela',not g.evaluate("!!document.querySelector('.mao27')"))
print('  rota',g.evaluate("[N.r.ahead,Math.round(N.r.m),N.r.man.map(m=>[Math.round(m.at),m.pt])]"),'recalculos',g.evaluate("N.tries"))
ok('segue em frente em vez de voltar',g.evaluate("!!N.r.ahead")); ok('anotou a rua',g.evaluate("Object.values(ROT.twoC()).some(x=>x.n>=1)"),g.evaluate("ROT.twoC()"))
ride(290,640); g.w(1); print('  falas',say()); print('  rota',g.evaluate("[N.r.ahead,Math.round(N.r.m),Math.round(N.pos),N.r.man.map(m=>[Math.round(m.at),m.pt])]"))
ok('fala no máximo 2 recalculando',sum('Recalc' in s for s in say())<=2)
# ligar o aviso
g.evaluate("endNav();ROT.setPaths([])"); g.w(2); g.evaluate("ROT.openMaps()"); g.wait_for_timeout(150); g.screenshot(path='/tmp/w_1.png'); g.click('#maps27 [data-s=mao]'); g.wait_for_timeout(150); g.screenshot(path='/tmp/w_2.png'); ok('pede confirmação',g.evaluate("warnOpen=document.querySelector('#mao27').open") and not g.evaluate("cfg27.mao")); g.click('#mao27 [data-k=y]'); ok('ativou',g.evaluate("cfg27.mao")); g.evaluate("document.querySelector('#maps27').close()")
g.evaluate("ROT.log27.length=0;fullMap(true)"); g.w(60); drive(g,[(0,0),(880,0)],v=8); g.w(2); s=say(); print('  ',s); ok('avisa uma vez só na mesma rua',sum('mão desta rua' in x for x in s)==1)
print('  ',qq(g,'Charlote, aqui é mão dupla')); g.evaluate("ROT.log27.length=0"); g.w(700); drive(g,[(0,0),(880,0)],v=8); g.w(2); ok('depois de aprender, não avisa',not any('mão desta' in x for x in say()),(say(),g.evaluate("ROT.twoC()"))); print(g.errs,'falhas',bad)
