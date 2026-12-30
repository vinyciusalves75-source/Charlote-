# navegação com serviços simulados numa cidade de quadras
import json,math,re,urllib.parse
exec(open('/tmp/t4.py').read()); mm=open('/tmp/mt_pq.py').read(); exec(mm[mm.index('W=json.load'):mm.index('with sync_playwright() as p')].replace("W=json.load","WW=json.load").replace('for f in W:','for f in WW:'))
from PIL import Image,ImageDraw,ImageFont
import io,random,os
LA0,LO0=-23.42,-51.94; kx=111195*math.cos(math.radians(LA0)); ky=111195
P=lambda x,y:(LA0+y/ky,LO0+x/kx)
def enc(pts):
    o='';pa=po=0
    for a,b in pts:
        a=round(a*1e6);b=round(b*1e6)
        for v in (a-pa,b-po):
            v=~(v<<1) if v<0 else v<<1
            while v>=32: o+=chr((32|(v&31))+63); v>>=5
            o+=chr(v+63)
        pa,po=a,b
    return o
def trip(cor,names):
    pts=[];idx=[0]
    for (a,b),(c,d) in zip(cor,cor[1:]):
        n=max(1,int(math.hypot(c-a,d-b)//40)); pts+=[P(a+(c-a)*i/n,b+(d-b)*i/n) for i in range(n)]; idx.append(len(pts))
    pts.append(P(*cor[-1])); man=[];L=[math.hypot(c-a,d-b) for (a,b),(c,d) in zip(cor,cor[1:])]
    for i,l in enumerate(L):
        t=1
        if i:
            (a,b),(c,d),(e,f)=cor[i-1],cor[i],cor[i+1]; cr=(c-a)*(f-d)-(d-b)*(e-c); t=15 if cr>0 else 10
        man.append({'type':t,'street_names':[names[i]],'length':l/1000,'time':l/7,'begin_shape_index':idx[i],'end_shape_index':idx[i+1]})
    man.append({'type':5,'length':0,'time':0,'begin_shape_index':idx[-1],'end_shape_index':idx[-1]})
    return {'legs':[{'shape':enc(pts),'maneuvers':man}],'summary':{'time':sum(L)/7,'length':sum(L)/1000}}
A=[(0,0),(0,600),(500,600),(500,1500),(1200,1500)]; NA=['Rua Azul','Avenida Brasil','Rua das Flores','Viaduto Sul']
B2=[(0,0),(400,0),(400,1500),(1200,1500)]; NB=['Rua Um','Rua Dois','Viaduto Sul']
reqs=[]; votes=[]
OSMOK=[True]; WAYS=[]
TR={}; TRQ=[]
def setup(g,srv=True,closed=False,far=None,road=False,tiles=True,here=None):
    g.unroute('**/tile.*/**'); g.route('**/tile.openstreetmap.org/**',serve)
    H={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
    def rota(r):
        if 'trace_attributes' in r.request.url:
            q=json.loads(r.request.post_data); TRQ.append(q['costing']); T=TR.get(q['costing']) if isinstance(TR,dict) else None; reqs.append('trace '+q['costing'])
            if T is None: return r.fulfill(status=500,body='{}',headers=H)
            v=T.pop(0) if len(T)>1 else T[0]
            return r.fulfill(status=400,body='{"error_code":443}',headers=H) if v=='nao' else r.fulfill(status=200,content_type='application/json',headers=H,body=json.dumps({'edges':[{'length':l,'use':u,'surface':f,'unpaved':f!='paved_smooth'} for l,u,f in v]}))
        q=json.loads(urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query)['json'][0]); reqs.append(q)
        if road and (q['costing']=='motor_scooter' or road=='nada' or (road=='so' and q['costing']=='bicycle')): return r.fulfill(status=400,body='{"error_code":442,"error":"No path could be found for input"}',content_type='application/json',headers=H)
        if len(q['locations'])>2: # VIA: passa pelos pontos pedidos
            cor=[((l['lon']-LO0)*kx,(l['lat']-LA0)*ky) for l in q['locations']]; return r.fulfill(status=200,body=json.dumps({'trip':trip(cor,['Rua '+str(i) for i in range(len(cor))])}),content_type='application/json',headers=H)
        s=q['locations'][0]; x=(s['lon']-LO0)*kx; y=(s['lat']-LA0)*ky
        if q.get('exclude_locations'): c=[(x,y),(x,y+0.01),(900,y),(900,1500),(1200,1500)]; t=trip([(x,y),(900,y),(900,1500),(1200,1500)],['Rua Nova','Rua Desvio','Viaduto Sul'])
        elif far: t=trip([(0,0),(0,far),(500,far)],['Avenida Longa','Rua Fim','x'])
        elif math.hypot(x,y)<30: t=trip(A,NA)
        else: t=trip([(x,y),(x,1500),(1200,1500)],['Rua Cinco','Viaduto Sul'])
        if q['costing']=='motorcycle': t=trip(B2,['Rodovia do Café','Rua Dois','Viaduto Sul']); t['legs'][0]['maneuvers'][1]['highway']=road!='calma'
        if q['costing']=='bicycle': t=trip(A,['Estrada Velha Maringá Marialva','Avenida Brasil','Rua das Flores','Viaduto Sul'])
        r.fulfill(status=200,body=json.dumps({'trip':t,'alternates':[] if not q.get('alternates') or far or (q['costing']=='motorcycle' and road!='calma') else [{'trip':trip(B2,NB)}]}),content_type='application/json',headers=H)
    g.route('**/valhalla1.openstreetmap.de/**',rota)
    def lug(r):
        u=r.request.url; reqs.append(u); a=P(1200,1500); qs=urllib.parse.parse_qs(urllib.parse.urlparse(u).query)
        if 'city' in qs:
            ct={'curitiba':('Curitiba',-25.4284,-49.2733,'PR'),'recife':('Recife',-8.0476,-34.877,'PE'),'sarandi':('Sarandi',-23.4441,-51.8739,'PR'),'sao paulo':('São Paulo',-23.5505,-46.6333,'SP'),'londrina':('Londrina',-23.3045,-51.1696,'PR')}.get(qs['city'][0])
            return r.fulfill(status=200,content_type='application/json',headers=H,body=json.dumps([{'name':ct[0],'lat':str(ct[1]),'lon':str(ct[2]),'address':{'city':ct[0],'ISO3166-2-lvl4':'BR-'+ct[3]}}] if ct else []))
        if '/reverse' in u: return r.fulfill(status=200,content_type='application/json',headers=H,body=json.dumps({'address':{'road':'Avenida Brasil','house_number':'4312','suburb':'Zona 1','city':'Maringá'}}))
        ql=urllib.parse.parse_qs(urllib.parse.urlparse(u).query)['q'][0].lower()
        if 'xablau' in ql or 'londrina' in ql or 'pronto' in ql: return r.fulfill(status=200,content_type='application/json',headers=H,body='[]' if 'bounded=1' in u else json.dumps([{'name':'Xablau Londrina','display_name':'x','lat':'-23.31','lon':'-51.16','address':{'city':'Londrina'}},{'name':'Xablau Porto Alegre','display_name':'x','lat':'-30.03','lon':'-51.2','address':{'city':'Porto Alegre'}}]))
        if 'brasil' in ql: return r.fulfill(status=200,content_type='application/json',headers=H,body=json.dumps([{'name':'Avenida Brasil','display_name':'Avenida Brasil','lat':str(-23.42-i*.002),'lon':'-51.95','address':{'road':'Avenida Brasil','city':'Maringá'}} for i in range(4)]))
        pass; r.fulfill(status=200,content_type='application/json',headers=H,body=json.dumps([{'name':'Parque <b>Central</b>','display_name':'Parque Central, Maringá','lat':str(a[0]),'lon':str(a[1]),'address':{'road':'Avenida Exemplo','house_number':'500','suburb':'Centro','city':'Maringá'}},{'name':'','display_name':'Rua X, 10, Maringá','lat':'-23.40','lon':'-51.90','address':{'road':'Rua X','house_number':'10','city':'Maringá'}}]))
    g.route('**/nominatim.openstreetmap.org/**',lug)
    def tl(r):
        u=r.request.url; f=('/tmp/en_t/' if '/enderecos/' in u else '/tmp/locais_t/')+u.split('/v1/')[-1]; reqs.append(f)
        if not tiles: return r.abort()
        r.fulfill(status=200,body=open(f).read(),content_type='text/plain',headers=H) if os.path.exists(f) else r.fulfill(status=404,body='',headers=H)
    g.route('**/raw.githubusercontent.com/**',tl)
    g.route('**/photon.komoot.io/**',lambda r:(reqs.append(r.request.url),r.fulfill(status=200,body='{"features":[]}',content_type='application/json',headers=H)))
    def ov(r):
        q=urllib.parse.parse_qs(r.request.post_data)['data'][0]; reqs.append(q[:120])
        if ';way(around' in q or '(way(around' in q: return r.fulfill(status=200,body=json.dumps({'elements':WAYS}),content_type='application/json',headers=H)
        if 'traffic_signals' in q: e=[{'type':'node','id':1,'lat':P(0,300)[0],'lon':P(0,300)[1],'tags':{'highway':'traffic_signals'}},{'type':'node','id':2,'lat':P(8,310)[0],'lon':P(8,310)[1],'tags':{'highway':'traffic_signals'}},{'type':'node','id':3,'lat':P(500,1100)[0],'lon':P(500,1100)[1],'tags':{'highway':'speed_camera','maxspeed':'40'}}]
        elif 'charging' in q: e=[{'type':'node','id':9,'lat':-23.41,'lon':-51.93,'tags':{'amenity':'charging_station','name':'Posto Volt'}}]
        else: e=[{'type':'node','id':20,'lat':P(1200,1500)[0],'lon':P(1200,1500)[1],'tags':{'shop':'motorcycle_repair','name':'Oficina "Boa" & Cia','phone':'+55 44 3000-0000; 44 9','addr:street':'Rua Modelo','addr:housenumber':'77'}},{'type':'node','id':21,'lat':-23.40,'lon':-51.92,'tags':{'shop':'tyres','name':'Borracharia Exemplo'}}]
        r.fulfill(status=200,body=json.dumps({'elements':e}),content_type='application/json',headers=H)
    g.unroute('**/overpass**'); g.route('**/overpass-api.de/**',ov)
    g.route('**/mapas.json',lambda r:r.fulfill(status=404,body='',headers=H))
    def av(r):
        if r.request.method=='OPTIONS': return r.fulfill(status=204,headers=H)
        if not srv: return r.fulfill(status=404,body='',headers=H)
        if r.request.method=='POST': votes.append(json.loads(r.request.post_data)); return r.fulfill(status=200,body='{"id":"s77"}',content_type='application/json',headers=H)
        c=P(500,1300); r.fulfill(status=200,body=json.dumps({'avisos':[{'id':'z1','k':'fechada','la':c[0],'lo':c[1],'t':0}] if closed else [{'id':'z2','k':'blitz','la':0,'lo':0},{'id':'z3','k':'buraco','la':P(250,600)[0],'lo':P(250,600)[1]}]}),content_type='application/json',headers=H)
    g.route('**/api/avisos**',av)
    g.evaluate("()=>{window.__say=[];const f=navSay;navSay=(t,o)=>{__say.push([Math.round(N?N.pos:-1),typeof t===`function`?t():t]);return f(t,o)}}")
FIX="""([la,lo,v])=>__nat('loc',{t:Date.now(),la,lo,ac:5,sp:v,al:500,aa:4,sa:.2})"""
def drive(g,cor,v=7,frm=0,stop=1e9,step=1,off=(0,0)):
    done=0
    for (a,b),(c,d) in zip(cor,cor[1:]):
        L=math.hypot(c-a,d-b); s=0
        while s<L:
            if done>=frm: g.evaluate(FIX,[*P(a+(c-a)*s/L+off[0],b+(d-b)*s/L+off[1]),v]); g.clock.run_for(1000*step)
            s+=v*step; done+=v*step
            if done>=stop: return
BASE="localStorage.setItem('scooters-base',JSON.stringify({pct:%d,auto:true,m0:0,e0:0,ap:%d,am:0,ae:0}));"
