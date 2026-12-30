import urllib.request,base64,re,time,os
os.makedirs('saida',exist_ok=True); lg=open('saida/cnpj.txt','w')
def log(*a): s=' '.join(str(x) for x in a); print(s,flush=True); lg.write(s+'\n'); lg.flush()
UA={'user-agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36'}
def g(u,h={},m='GET',d=None,t=60):
    r=urllib.request.urlopen(urllib.request.Request(u,headers={**UA,**h},method=m,data=d),timeout=t); return r.status,dict(r.headers),r.read()
tok=[]
for u in ['https://raw.githubusercontent.com/rictom/cnpj-sqlite/main/dados_cnpj_baixa.py','https://raw.githubusercontent.com/caiopizzol/cnpj-data-pipeline/main/README.md','https://raw.githubusercontent.com/caiopizzol/cnpj-data-pipeline/main/config.py','https://apipj.com.br/dados-abertos-cnpj']:
    try:
        t=g(u)[2].decode('utf8','ignore'); f=re.findall(r'index\.php/s/([A-Za-z0-9]{10,})',t)+re.findall(r'[Tt]oken\W{1,12}([A-Za-z0-9]{12,20})\b',t); log(u,len(t),f[:5],[x for x in re.findall(r'https?://arquivos[^\s"\'<>)]+',t)][:6]); tok+=f
    except Exception as e: log(u,'ERRO',e)
for k in dict.fromkeys(tok):
    try:
        A={'authorization':'Basic '+base64.b64encode((k+':').encode()).decode()}
        s,h,b=g('https://arquivos.receitafederal.gov.br/public.php/webdav/',{**A,'depth':'1'},'PROPFIND'); L=re.findall(r'<d:href>([^<]+)',b.decode()); log(k,s,L[-6:])
        m=[x for x in L if re.search(r'/20\d\d-\d\d/$',x)][-1]; s,h,b=g('https://arquivos.receitafederal.gov.br'+m,{**A,'depth':'1'},'PROPFIND'); x=b.decode(); log([(a.split('/')[-1],round(int(z)/1e6)) for a,z in re.findall(r'<d:href>([^<]+).*?getcontentlength>(\d+)',x,re.S)])
        t0=time.time(); r=urllib.request.urlopen(urllib.request.Request('https://arquivos.receitafederal.gov.br'+m+'Estabelecimentos1.zip',headers={**UA,**A,'range':'bytes=0-1999999'}),timeout=90); n=len(r.read()); log('2 MB em',round(time.time()-t0,1),'s',r.status,n); break
    except Exception as e: log(k,'ERRO',e)
