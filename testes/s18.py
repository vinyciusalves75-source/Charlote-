exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import subprocess,random,urllib.request,concurrent.futures as cf,os,hashlib
B='https://raw.githubusercontent.com/vinyciusalves75-source/Charlote-/nomes/v1/'; os.makedirs('/tmp/nc',exist_ok=True)
def get(u):
    f='/tmp/nc/'+hashlib.md5(u.encode()).hexdigest()
    if os.path.exists(f): d=open(f).read(); return int(d[:3]),d[3:]
    p=subprocess.run(['curl','-s','--compressed','-m','30','-w','\n%{http_code}',u],capture_output=True).stdout.decode(); b,c=p.rsplit('\n',1)
    if c in('200','404'): open(f,'w').write(c+b)
    return int(c),b
def real(r): c,b=get(r.request.url); r.fulfill(status=c or 500,body=b,headers={'access-control-allow-origin':'*'})
ix=json.loads(get(B+'indice.json')[1])['q']; random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 7); pool=[]
ks=[k for k,v in ix.items() if v==0]; bg=[(k,v) for k,v in ix.items() if v!=0]
fs=[k for k in random.sample(ks,30)]+[f'{k}-{random.choice("abcdfgmprstv")}' if not isinstance(v,str) else f'{k}-{random.choice([x for x in "bdfghijlnortuv" if x not in v] or ["x"])}' for k,v in random.sample(bg,20)]
for f in fs:
    c,bb=get(B+f+'.json')
    if c!=200: continue
    d=json.loads(bb); L=[x for x in d['r'] if 6<=len(x[0])<=38 and len(x[0].split())>=2]
    for x in random.sample(L,min(2,len(L))): pool.append((x[0],x[1]/1e5,x[2]/1e5,d['c'][x[4]]))
g=new(); g.route('**/raw.githubusercontent.com/**',real); g.route('**/api/lugares**',lambda r:r.fulfill(status=200,body='{"lugares":[]}',headers={'access-control-allow-origin':'*'}))
n=t1=t5=0; miss=[]
for nome,la,lo,ci in pool:
    q=nome; la2,lo2=la+random.uniform(-.04,.04),lo+random.uniform(-.04,.04)
    g.evaluate("([q,la,lo])=>{window.__b=null;ROT.names27(q,{lat:la,lng:lo}).then(l=>__b=l.map(x=>[x.name,x.lat,x.lng]),e=>__b=String(e))}",[q,la2,lo2])
    for _ in range(400):
        g.clock.run_for(100); g.wait_for_timeout(15)
        if g.evaluate("__b!==null"): break
    r=g.evaluate("__b"); n+=1; i=next((i for i,x in enumerate(r) if isinstance(r,list) and (x[0]==nome or (abs(x[1]-la)<.002 and abs(x[2]-lo)<.002))),99) if isinstance(r,list) else 99
    t1+=i==0; t5+=i<5
    if i>=5: miss.append((nome,ci,i,r[:2] if isinstance(r,list) else r))
print('sorteados',n,'em 1º',t1,'entre os 5',t5); [print('  ',m) for m in miss[:14]]; print(sorted({x[3] for x in pool})[:60],g.errs)
