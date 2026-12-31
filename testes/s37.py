exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
g=new(); import json as J
SB=J.dumps([{"icaoId":"SBMG","obsTime":0,"temp":28,"wdir":340,"wspd":20,"wgst":43,"wxString":"TS VCSH","lat":-23.476,"lon":-52.017,"name":"Maringa Rgnl, PR, BR","cover":"BKN"},{"icaoId":"SBLO","obsTime":0,"temp":35,"wspd":7,"lat":-23.334,"lon":-51.13,"name":"Londrina Arpt, PR, BR","cover":"FEW"}])
g.evaluate("""()=>{window.__prev=()=>{const d0=new Date(),h48=[...Array(48)].map((_,i)=>{const d=new Date(+d0+i*36e5),c=[15,32,43,44,38,31][i]??20;return{data:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),h:d.getHours(),temp:[33,33,31,29,28,27][i]??24,chuva_pct:c,cod:[0,51,53,1,3,51][i]??2,mm:[0,.1,.6,0,0,.4][i]??0,raj:25}});
 const nm=['hoje','amanhã'].concat([2,3,4,5,6].map(i=>new Date(+d0+i*864e5).toLocaleDateString('pt-BR',{weekday:'long'})));
 weather={at:Date.now(),temp:34,wind:10,gust:25,rain:.03,code:51,chance:44,hours:h48.slice(0,6).map(x=>[x.h+'h',x.chuva_pct]),at0:{lat:-23.485,lng:-51.79},h48,days:nm.map((n,i)=>({data:h48[Math.min(47,i*24)].data,nome:n,min:20+i%3,max:33-i,ceu:'nuvens',chuva_pct:[44,65,20,10,80,35,5][i],vento_kmh:18,cod:[51,63,3,1,95,80,0][i],nasce:'2026-12-31T05:35',por:'2026-12-31T19:40'}))}};
 getWeather=async()=>weather;__prev();localStorage.setItem('scooters-cidade',JSON.stringify({k:'-23.5-51.8',n:'Marialva'}))}""")
med=lambda **k:g.evaluate("([l,k])=>{__prev();l=JSON.parse(l);for(const x of l)x.obsTime=Math.round(Date.now()/1000)-(k.idade??25)*60;Object.assign(l[0],k);const o=ROT.estacao27(l,weather.at0);ROT.aplica27(o);return o}",[SB,k])
cl=lambda k='agora':g.evaluate("(k)=>aiContext().clima[k]",k)
def q(t,n=5):
    g.evaluate("t=>{$('ai').open||$('ai').showModal();window.__r=null;ask(t).then(r=>window.__r=String(r)).catch(e=>window.__r='ERRO '+e)}",t); s0=len(g.sent)
    for _ in range(30):
        g.w(1)
        if g.evaluate("window.__r!==null"): break
    return g.evaluate("window.__r")
o=med(); ok('escolhe Maringá',o['id']=='SBMG' and o['km']<30,o); ok('rajada em km/h',o['rajada']==80 and o['vento']==37)
r=q('como está o clima?'); ok('fala a medição','28 °C' in r and 'Maringá' in r and 'rajadas de 80' in r and 'Agora não' in r,r); ok('cartão na tela',g.evaluate("document.querySelectorAll('#ai-msgs .k27').length")==1); g.wait_for_timeout(500); g.screenshot(path='/tmp/k_1.png')
g.evaluate("document.querySelector('.k27 details').open=true;$('ai-msgs').scrollTop=1e6"); g.wait_for_timeout(300); g.screenshot(path='/tmp/k_2.png')
ok('alerta',"Trovoada medida" in g.evaluate("weatherAlert()"),g.evaluate("weatherAlert()"))
med(wxString=None,wgst=None,wspd=5,cover='FEW',temp=33)
for t,e in (('Aqui onde eu moro não está chovendo','Eu sigo a medição'),('está chovendo aqui','Se a pista estiver molhada'),('está chovendo agora?','não havia chuva'),('E em quais locais da cidade está chovendo no momento?','não havia chuva')):
    r=q(t); ok(t,e in r,r)
ok('a pessoa não muda o dado',cl()['chovendo'].startswith('não, medido'),cl())
med(wxString='-RA',wgst=None,cover='OVC')
r=q('aqui não está chovendo'); ok('mantém a chuva medida','havia chuva fraca' in r and 'diferente' in r and cl()['chovendo']=='sim, medido',r); g.w(2); g.wait_for_timeout(300); g.screenshot(path='/tmp/k_7.png')
for k,e in (({'wxString':'RETS','cover':'FEW'},(False,False)),({'wxString':'+TSRA'},(True,True)),({'wxString':'VCTS'},(False,True)),({'wxString':'DZ'},(True,False))):
    o=med(**k); ok(str(k),(o['chove'],o['raio'])==e,[o['chove'],o['raio']])
ok('boletim velho não vale',med(idade=140) is None or med(idade=140)['id']!='SBMG'); g.evaluate("__prev()")
r=q('como está o clima?'); ok('sem estação, diz que é previsão','previsão' in r and 'chovendo' not in r,r); ok('chuvisco falso não vira chuva',cl()['chovendo']=='não, pela previsão',cl())
med()
for i,(t,e) in enumerate((('posso sair agora?','Melhor esperar'),('vai chover amanhã?','65%'),('previsão da semana','amanhã'),('como está a bateria?','63%'),('quanto rodei esse mês?','você rodou'))):
    n=g.evaluate("document.querySelectorAll('.k27').length"); r=q(t); ok(t,e in r and g.evaluate("document.querySelectorAll('.k27').length")==n+1,r); g.w(2); g.wait_for_timeout(400); g.screenshot(path=f'/tmp/k_{i+3 if i<4 else 8}.png')
g.evaluate("()=>{const t=Date.now()-6e5,p=[];for(let i=0;i<120;i++)p.push([-23.42-i*1.2e-4-Math.sin(i/14)*2e-3,-51.94+i*2.6e-4+Math.cos(i/9)*1e-3,8]);routes.push({start:t,end:t+5e5,m:5700,moving:1020,max:13.6,spent:9,pts:p})}"); r=q('quanto rodei hoje?'); ok('desenho da rota',g.evaluate("!!document.querySelector('.k27 .tr')"),r); g.w(2); g.wait_for_timeout(400); g.screenshot(path='/tmp/k_9.png')
med(); g.evaluate("()=>{LV={at:Date.now(),lv:[],muted:true,state:''};$('live').hidden=false;showWeather()}"); g.wait_for_timeout(400); g.screenshot(path='/tmp/k_10.png'); ok('cartão na conversa ao vivo',g.evaluate("document.querySelectorAll('.k27').length")>9); g.evaluate("LV=null;$('live').hidden=true")
g.evaluate("lang='en'"); r=q("how's the weather?"); ok('inglês',"°C" in r and 'Medi' not in r,r); g.evaluate("lang='pt'")
ok('regras',"não mude o dado" in g.evaluate("aiContext().regras_de_fala")); print('falhas',bad,g.errs)
