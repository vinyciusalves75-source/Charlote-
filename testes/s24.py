exec(open('/tmp/s2.py').read().split("def go(")[0]); import time as tm
def go(v,lat,label,falha=0,music=False):
    g=new(); globals()['g']=g; ped=[]
    g.evaluate("""([lat,falha,music])=>{window.__T=[];window.__n=0;const F=window.fetch;window.fetch=(u,o)=>{if(!String(u).includes('api/voz'))return F(u,o);if(!o||o.method!=='POST')return Promise.resolve(new Response('{"ready":true}'));__n++;const t=JSON.parse(o.body).text;return new Promise((ok,no)=>setTimeout(()=>Math.random()<falha?no(new Error('x')):ok(new Response(new Blob([t+' '.repeat(3000)]))),lat))};
      const C=URL.createObjectURL.bind(URL),txt=new Map();URL.createObjectURL=(b)=>{const u=C(b);b.text().then(x=>txt.set(u,x.trim()));return u};
      window.Audio=class extends EventTarget{constructor(u){super();this.u=u}async play(){const t=txt.get(this.u)||'?',s=Date.now(),p0=N?N.pos:0;clearInterval(this.k);this.k=setInterval(()=>{if(Date.now()-s>=(.35+t.length/14.5)*1000){clearInterval(this.k);__T.push({q:'natural',t,p0,p1:N&&N.pos||0});this.dispatchEvent(new Event('ended'))}},100)}pause(){clearInterval(this.k)}};
      window.louder=async()=>{};phoneSpeak=(t)=>new Promise(r=>{const id=sayId,s=Date.now(),p0=N?N.pos:0;const k=setInterval(()=>{if(sayId!==id||Date.now()-s>=(.35+t.length/14.5)*1000){clearInterval(k);__T.push({q:'celular',t,p0,p1:N&&N.pos||0});r()}},100)});
      const A=NAT.audio;NAT.audio=()=>JSON.stringify({outs:[],paired:[],apps:[],access:false,active:music||(window.actx1?1:0)>0});fishOk=true;localStorage.removeItem('scooters-voz-pt')}""",[lat,falha,music])
    Z=ZZ if 'ZZ' in globals() else None
    g.evaluate("t=>{getRoutes=async()=>[plan(t,'motor_scooter')]}",trip(ZZ,NM)); g.evaluate("startRoute({name:'Fim',addr:'x',lat:%f,lng:%f},{auto:true})"%P(1200,1600)); g.w(20)
    if not g.evaluate("!!(N&&N.on)"): g.evaluate("beginNav()"); g.w(1)
    g.w(12); drive(g,ZZ,v=v); g.w(8); T,mans=g.evaluate("[__T,N.r.man.map(m=>[m.at,m.pt])]"); per=[pt for at,pt in mans if not any(pt in x['t'] and at-330<x['p0']<at+14 for x in T)]
    nat=sum(x['q']=='natural' for x in T); 
    if len(sys.argv)>1: [print('   ',x['q'][:3],round(x['p0']),round(x['p1']),x['t'][:80]) for x in T]; print([(l[1],l[2],l[3][:60]) for l in g.evaluate('ROT.log27') if not l[2]])
    print(label,'| falas',len(T),'| voz natural',nat,'| celular',len(T)-nat,[x['t'][:50] for x in T if x['q']!='natural'][:5] if falha==0 and not music else '','| curvas sem fala',len(per),per[:3],'| pedidos',g.evaluate('__n'),g.errs,flush=True); return g
if __name__=='__main__':
    go(7,700,'4G bom, 25 km/h')
    if len(sys.argv)<2: go(9,1500,'4G médio, 32 km/h'); go(8,3500,'4G ruim'); go(8,1200,'falha metade',falha=.5); go(8,800,'com música',music=True)
