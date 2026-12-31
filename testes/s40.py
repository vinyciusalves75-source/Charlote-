exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
g=new(); g.evaluate("startRoute(%s)"%D); g.w(40)
h=P(500,1000)  # na pista de um dos caminhos
pins=lambda:g.evaluate("[...document.querySelectorAll('.mk b')].filter(e=>e.style.background==='rgb(146, 64, 14)').length")
g.evaluate("([a,b])=>{shared={cell:cellOf(prev.lat,prev.lng),when:Date.now()+9e9,on:true,list:[{id:'b1',k:'buraco',la:a,lo:b,t:Date.now()-864e5*90,t0:Date.now()-864e5*90,ok:1,no:0,f:1}]};fullMap(true);putAlertsLocal();drawNav(true)}",list(h)); g.w(2)
n=g.evaluate("N.list.length"); r=[]
for i in range(n):
    if n>1: g.evaluate("(i)=>document.querySelector('#nv [data-pk=\"'+i+'\"]')?.click()",i); g.w(3)
    r.append((pins(),g.evaluate("N.r.alerts.filter(a=>a.k==='buraco').map(a=>Math.round(a.d))")))
ok('buraco aparece em todos os caminhos',n>1 and all(x[0]==1 for x in r),r)
for z in (11,10,15): g.evaluate("z=>{map.setZoom(z,{animate:false});drawNav()}",z); g.w(1); ok(f'aparece no zoom {z}',pins()==1,g.evaluate("map.getZoom()"))
g.evaluate("N.k=0;N.r=N.list[0];beginNav();drawNav()"); g.w(2); ok('continua no mapa guiando',pins()==1)
g.evaluate("endNav()"); g.w(2); ok('continua sem rota',pins()==1)
g.evaluate("()=>{const a={id:'m1',k:'buraco',la:prev.lat+.003,lo:prev.lng,t:Date.now()-864e5*100,f:1};write('scooters-avisos',[a]);drawNav()}"); g.w(1); ok('com foto, não vence',pins()==2,g.evaluate("ROT.people().length"))
g.evaluate("write('scooters-avisos',[{...read('scooters-avisos')[0],f:undefined}]);drawNav()"); g.w(1); ok('sem foto, vence',pins()==1)
g.evaluate("vote({id:'b1',k:'buraco',la:0,lo:0},false)"); g.w(2); ok('some quando dizem que resolveu',pins()==0)
# de outro piloto, em tempo real
g.evaluate("()=>{const f=window.fetch;window.__q=0;window.fetch=(u,o)=>String(u).includes('api/avisos?')?(__q++,Promise.resolve(new Response(JSON.stringify({avisos:[{id:'n9',k:'buraco',la:prev.lat+.002,lo:prev.lng,t:Date.now(),ok:1,no:0,f:1}]}),{status:200}))):f(u,o);shared.when=0}")
g.w(160); ok('chega em até 1 minuto',pins()==1,g.evaluate("[__q,ROT.people().length]"))
g.evaluate("startRoute(%s)"%D); g.w(40); ok('aviso da pista ao lado',g.evaluate("warnText({id:'x',k:'buraco',d:38,la:0,lo:0,t:Date.now()},100)")=='Aviso perto do seu caminho, em 100 metros: buraco.')
print('falhas',bad,g.errs)
