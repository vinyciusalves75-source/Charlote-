import sys
exec(open('/tmp/t4.py').read())
from PIL import Image
def P(x,y): return [-23.42+y/111195, -51.94+x/102000,1]
A,B_=P(0,0),P(3200,2900)
bad=0
def ok(n,c,x=''):
    global bad
    if not c: bad+=1
    print(('OK   ' if c else 'FALHA')+' '+n, str(x)[:330] if (not c or x) else '')
SR="""async(R)=>{for(const r of R){r.id=await routeDb('readwrite',o=>o.add(r));routes.push(r)}}"""
def T(y,m,d,h,mi): return int(D.datetime(y,m,d,h,mi,tzinfo=D.timezone(D.timedelta(hours=-3))).timestamp()*1000)
def commute(days,back=True,m=6100):
    R=[]
    for i,(mo,d) in enumerate(days):
        s=T(2026,mo,d,7,10+(i*3)%11); R.append(dict(start=s,end=s+18*60000,m=m+i*20,e=int(m*1.05),moving=1000,max=9.5,spent=14,pts=[A,P(1500,1500),B_]))
        if back: s=T(2026,mo,d,18,2+(i*5)%9); R.append(dict(start=s,end=s+19*60000,m=m+150,e=int(m*1.1),moving=1050,max=9.7,spent=15,pts=[B_,P(1500,1500),A]))
    return R
def go2(R,pct=None,now=None,rain=None,pre=''):
    global NOW
    if now: NOW=now
    g=mk(seed=False,pre=pre)
    g.evaluate(SR,R)
    if pct is not None: g.evaluate("p=>setBase(p)",pct)
    if rain is not None: g.evaluate("r=>{weather={at:Date.now(),temp:25,wind:8,rain:0,code:3,chance:20,hours:[],days:[],h48:Array.from({length:48},(_,i)=>{const d=new Date(Date.now()+i*36e5);return {data:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),h:d.getHours(),temp:24,chuva_pct:(r[d.getDate()+'-'+d.getHours()]??10)}})}}",rain)
    return g
WK=[(12,17),(12,18),(12,21),(12,22),(12,23),(12,24),(12,28),(12,29)]
def shot(g,n,sel=None): g.clock.run_for(700); g.wait_for_timeout(250); (g.locator(sel) if sel else g).screenshot(path=f'/tmp/r_{n}.png')
if __name__=='__main__':
    n29="2026-12-29T18:40:00-03:00"
    g=go2(commute(WK),30,n29,{})
    h=g.evaluate("ROT.habits()"); ok('aprende ida e volta',len(h)==2 and h[0]['week']==[1,2,3,4,5],[(x['t'],x['m'],x['n'],x['week']) for x in h])
    f=g.evaluate("ROT.forecast()"); ok('previsão de amanhã',abs(f['km1']-12400)<500 and not f['today'],f)
    t=g.evaluate("ROT.tips()"); ok('manda carregar',t[0]['k']=='carga',t)
    n=g.evaluate("ROT.notices()"); ok('aviso de carga às 19h',n and n[0]['key'].startswith('carga') and D.datetime.fromtimestamp(n[0]['at']/1000,D.timezone(D.timedelta(hours=-3))).strftime('%d %H:%M')=='29 19:00',[(x['key'],D.datetime.fromtimestamp(x['at']/1000,D.timezone(D.timedelta(hours=-3))).strftime('%d/%m %H:%M'),x['title'],x['text']) for x in n])
    for p in ('preciso carregar hoje?','qual é a minha rotina','quanto eu economizei esse mês','e na semana passada?','como está a minha manutenção?','calibrei os pneus','vai chover na minha volta amanhã?','vai chover amanhã?','e no sábado?','quantos km eu rodei ontem?','e hoje?','posso rodar 20 km?'):
        a,ia=q(g,p); print('  ',p,'→',a,'[IA]' if ia else '')
    a,ia=q(g,'quem inventou a scooter elétrica'); sx=g.sent[-1]; ok('contexto novo vai para a IA',ia and 'rotina_aprendida' in sx['data'] and len(json.dumps(sx['data']))<13500,{k:sx['data'].get(k) for k in('rotina_aprendida','amanha_previsto','economia_mes','manutencao')}); ok('conversa lembrada',len(sx['history'])>=6,[h['q'] for h in sx['history']])
    ok('sem erro',not g.errs,g.errs); shot(g,'ai0')
    g=go2(commute(WK),72,n29,{'30-7':20,'30-18':80,'30-17':20,'30-19':75}); t=g.evaluate("ROT.tips()"); ok('chuva na volta',t[0]['k']=='chuva' and 'volta' in t[0]['title'],t[:2])
    n=g.evaluate("ROT.notices()"); print('   ',[(x['key'],D.datetime.fromtimestamp(x['at']/1000,D.timezone(D.timedelta(hours=-3))).strftime('%d/%m %H:%M'),x['text']) for x in n])
    g=go2(commute(WK[-2:]),50,n29,{}); ok('2 dias: ainda aprendendo',not g.evaluate("ROT.habits().length"),g.evaluate("$('ai-rot').textContent"))
    g=go2(commute(WK[-3:]),50,n29,{}); ok('3 dias: já aprende',g.evaluate("ROT.habits().length")==2,g.evaluate("ROT.habits().map(x=>x.week)"))
    g=go2(commute([(12,1),(12,2),(12,3),(12,4)]),50,n29,{}); ok('rotina abandonada some',g.evaluate("ROT.habits().length")==0)
    # sábados
    g=go2(commute([(12,5),(12,12),(12,19),(12,26)],False),50,n29,{}); ok('só aos sábados',g.evaluate("ROT.habits().map(x=>x.week)")==[[6]],g.evaluate("ROT.habits().map(x=>x.week)"))
    # caminhos aleatórios não viram rotina
    import random; random.seed(3); R=[]
    for d in range(10,30): s1=T(2026,12,d,random.randint(7,21),random.randint(0,59)); e=P(random.randint(-6000,6000),random.randint(-6000,6000)); R.append(dict(start=s1,end=s1+9e5,m=random.randint(900,9000),moving=800,max=9,spent=9,pts=[A,e]))
    g=go2(R,50,n29,{}); print('   aleatórios:',g.evaluate("ROT.habits().length"))
    g=go2([],None,n29,{}); ok('vazio não quebra',not g.errs,(g.evaluate("$('ai-rot').textContent"),g.errs)); g.evaluate("ROT.openRot()"); shot(g,'vazio')
    # SOS
    for p,e in (('charlote preciso de ajuda',1),('socorro',1),('preciso de ajuda com o pneu',0),('a bateria cai rápido',0),('tem um acidente aqui na rua',0),('ajuda',1),('fui assaltado',1),('me ajuda a configurar o fone',0)):
        g.evaluate("for(const d of document.querySelectorAll('dialog[open]'))d.close()"); a,ia=q(g,p); ok('ajuda: '+p,g.evaluate("$('sos').open")==bool(e),a)
    print('falhas',bad)
