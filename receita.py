# Empresas abertas, da base pública da Receita Federal: só nome do comércio, atividade e endereço. Nada de sócio, telefone, e-mail ou CPF.
import sys,re,os,time,base64,zipfile,threading,urllib.request,duckdb
from concurrent.futures import ThreadPoolExecutor
arq=sys.argv[1]; TK='YggdBLfdninEJX9'; H={'user-agent':'Mozilla/5.0','authorization':'Basic '+base64.b64encode((TK+':').encode()).decode()}; B='https://arquivos.receitafederal.gov.br'
def req(u,h={},m='GET',t=120): return urllib.request.urlopen(urllib.request.Request(u,headers={**H,**h},method=m),timeout=t)
def tries(f,n=12):
    for i in range(n):
        try: return f()
        except Exception as e: print('de novo',i,repr(e)[:120],flush=True); time.sleep(4+i*5)
    raise SystemExit('sem resposta')
L=re.findall(r'<d:href>([^<]+/(20\d\d-\d\d)/)</d:href>',tries(lambda:req(B+'/public.php/webdav/',{'depth':'1'},'PROPFIND').read().decode())); pasta,mes=sorted(L,key=lambda x:x[1])[-1]; u=B+pasta+arq+'.zip'
def head():
    r=req(u,{'range':'bytes=0-0'}); return int(r.headers['content-range'].split('/')[1])
tam=tries(head); P=4<<20; f=open('a.zip','wb'); f.truncate(tam); f.close(); lock=threading.Lock(); feito=[0]; t0=time.time(); print(mes,arq,tam,flush=True)
def part(i):
    a=i*P; b=min(tam,a+P)-1
    def go():
        d=req(u,{'range':f'bytes={a}-{b}'}).read()
        if len(d)!=b-a+1: raise IOError('curto')
        return d
    d=tries(go)
    with lock:
        with open('a.zip','r+b') as g: g.seek(a); g.write(d)
        feito[0]+=len(d)
        if i%25==0: print(round(feito[0]/1e6),'MB',round(time.time()-t0),'s',flush=True)
with ThreadPoolExecutor(8) as ex: list(ex.map(part,range((tam+P-1)//P)))
z=zipfile.ZipFile('a.zip'); n=z.namelist()[0]; z.extract(n); os.remove('a.zip'); os.rename(n,'a.csv'); os.makedirs('out',exist_ok=True)
# o arquivo vem em latin-1 e às vezes com byte nulo
with open('a.csv','rb') as i,open('b.csv','w',encoding='utf8') as o:
    while True:
        d=i.read(1<<24)
        if not d: break
        o.write(d.replace(b'\0',b'').decode('latin-1'))
os.remove('a.csv'); c=duckdb.connect(); R=lambda k:f"read_csv('b.csv',delim=';',quote='\"',escape='\"',header=false,all_varchar=true,ignore_errors=true,strict_mode=false,columns={{{','.join(repr('c%d'%i)+':'+repr('VARCHAR') for i in range(k))}}})"
if arq.startswith('Estab'):
    c.execute(f"""copy (select c0 b, trim(c4) f, c10 ini, c11 cnae, trim(concat_ws(' ',c13,c14)) rua, c15 nr, trim(c17) bai, c18 cep, c19 uf, c20 mun from {R(30)} where c5='02' and c19<>'EX'
      and regexp_matches(c11,'^(109|45|46[3-9]|47|53|55|56|5914|64[2-3]|682|69|74[12]|75|772|773|79|82|84|85|86|87|88|90|91|92|93|94|95|96)')) to 'out/{arq}.parquet' (format parquet, compression zstd)""")
elif arq.startswith('Empr'): c.execute(f"copy (select c0 b, trim(c1) r, c2 nat from {R(7)}) to 'out/{arq}.parquet' (format parquet, compression zstd)")
elif arq=='Simples': c.execute(f"copy (select c0 b from {R(7)} where c4='S') to 'out/Simples.parquet' (format parquet, compression zstd)")
else: c.execute(f"copy (select c0 cod, c1 nome from {R(2)}) to 'out/{arq}.parquet' (format parquet)")
print('linhas',c.sql(f"select count(*) from 'out/{arq}.parquet'").fetchall(),round(time.time()-t0),'s'); open('out/mes.txt','w').write(mes)
