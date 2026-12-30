exec(open('/tmp/s3.py').read().split('g=new(); say=')[0])
def cena(els,tipo='auto',acc=5,cor=((0,0),(500,0))):
    g=new(); g.evaluate("([els,t])=>{overpass=async(q)=>/way\\(/.test(q)?els:[];ROADS.clear();covers=[];write('scooters-tipo',t);fullMap(true);ROT.log27.length=0}",[els,tipo]); g.w(1); drive(g,cor,v=8); g.w(3); return g,g.evaluate("ROT.log27.map(l=>l[3])")
BR=[way(11,[(0,0),(900,0)],'yes','Rodovia do Café','trunk'),way(12,[(900,20),(0,20)],'yes','Rodovia do Café','trunk')]
g,q=cena(BR); ok('avisa rodovia uma vez',sum('rodovia' in x for x in q)==1,q)
g,q=cena(BR,'ciclo'); ok('ciclomotor: outra frase',any('acostamento' in x for x in q),q)
g,q=cena([way(11,[(0,14),(900,14)],'yes','Rodovia','trunk'),way(13,[(0,0),(900,0)],None,'Marginal','residential')]); ok('na marginal não avisa',not any('rodovia' in x for x in q),q)
g,q=cena(BR,cor=((500,0),(0,0))); r=qq(g,'Charlote, aqui é mão dupla'); ok('rodovia: não aprende',g.evaluate("Object.keys(ROT.twoC()).length")==0 and 'rodovia ou pista duplicada' in r[0],r[0])
DU=[way(21,[(0,0),(900,0)],'yes','Avenida Brasil','primary'),way(22,[(900,22),(0,22)],'yes','Avenida Brasil','primary')]
g,q=cena(DU,cor=((500,0),(0,0))); r=qq(g,'aqui é mão dupla'); ok('avenida duplicada: não aprende',g.evaluate("Object.keys(ROT.twoC()).length")==0,r[0])
g,q=cena([way(31,[(0,0),(900,0)],'yes','Rua A','residential')],cor=((500,0),(0,0))); r=qq(g,'aqui é mão dupla'); ok('rua comum: aprende',g.evaluate("ROT.twoC()['31']?.n")==99,r[0]); 
# volume: sobe ao falar e devolve depois
g=new(); g.evaluate("()=>{window.__v=[];NAT.firme=n=>__v.push(n);NAT.ganho=()=>{};fullMap(true)}"); g.evaluate("void speak('Oi, tudo bem?')"); g.w(8); ok('sobe e devolve o volume',g.evaluate("__v")[0]==2 and g.evaluate("__v").count(0)==1 and g.evaluate("__v")[-1]==0,g.evaluate("__v"))
print(g.errs,'falhas',bad) # --fim
