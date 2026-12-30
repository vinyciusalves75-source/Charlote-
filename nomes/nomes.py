# Nomes de lugares do Brasil para a busca: IBGE (CNEFE, Censo 2022), Overture Maps e empresas abertas da Receita Federal.
# Casa de gente, sítio, dono e pequeno negócio registrado no nome da pessoa (MEI) não entram.
import duckdb,os,sys,json,re,math,time,unicodedata,collections,subprocess,urllib.request,glob,gzip,bisect
T='11_RO 12_AC 13_AM 14_RR 15_PA 16_AP 17_TO 21_MA 22_PI 23_CE 24_RN 25_PB 26_PE 27_AL 28_SE 29_BA 31_MG 32_ES 33_RJ 35_SP 41_PR 42_SC 43_RS 50_MS 51_MT 52_GO 53_DF'.split()
UFS=T if sys.argv[1]=='todos' else sys.argv[1].split(','); OUT='saida/v1'; os.makedirs(OUT,exist_ok=True); os.makedirs('tmp',exist_ok=True); t0=time.time(); lg=open('saida/resumo.txt','w')
def log(*a): s=' '.join(str(x) for x in a); print(s,flush=True); lg.write(s+'\n'); lg.flush()
REL=os.environ.get('OVERTURE') or '2026-12-16.0'
B='https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/UF/'
def get(u):
    for i in range(6):
        try: d=urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0'}),timeout=90).read(); return gzip.decompress(d) if d[:2]==b'\x1f\x8b' else d
        except Exception as e: log('de novo',u,e); time.sleep(8)
def plain(t): return ''.join(x for x in unicodedata.normalize('NFD',(t or '').lower()) if not unicodedata.combining(x))
MUN={str(m['municipio-id']):(m['municipio-nome'],m['UF-sigla']) for m in json.loads(get('https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado'))}; CODE={(plain(n).replace("'",' ').replace('-',' '),u):k for k,(n,u) in MUN.items()}
src=open('enderecos.py').read(); exec(re.search(r'^ACC=.*$',src,re.M).group(0)); LOW={'de','da','do','das','dos','e'}
ACC.update(dict(x.split(':') for x in 'farmacia:Farmácia farmacias:Farmácias clinica:Clínica clinicas:Clínicas salao:Salão mecanica:Mecânica eletrica:Elétrica eletronica:Eletrônica eletronicos:Eletrônicos moveis:Móveis moda:Moda calcados:Calçados acougue:Açougue panificacao:Panificação escritorio:Escritório otica:Ótica oticas:Óticas saude:Saúde odontologico:Odontológico odontologica:Odontológica laboratorio:Laboratório consultorio:Consultório veterinaria:Veterinária veterinario:Veterinário pecas:Peças acessorios:Acessórios automoveis:Automóveis veiculos:Veículos construcao:Construção construcoes:Construções materiais:Materiais funeraria:Funerária imobiliaria:Imobiliária agencia:Agência loterica:Lotérica lotericas:Lotéricas posto:Posto gas:Gás igreja:Igreja evangelica:Evangélica catolica:Católica assembleia:Assembleia batista:Batista educacao:Educação basica:Básica unidade:Unidade cafe:Café acai:Açaí sorveteria:Sorveteria panificadora:Panificadora distribuidora:Distribuidora comercio:Comércio servicos:Serviços grafica:Gráfica estetica:Estética fisioterapia:Fisioterapia borracharia:Borracharia informatica:Informática papelaria:Papelaria joalheria:Joalheria academia:Academia hospital:Hospital maternidade:Maternidade publica:Pública publico:Público creche:Creche associacao:Associação sindicato:Sindicato cartorio:Cartório cemiterio:Cemitério ginasio:Ginásio estadio:Estádio biblioteca:Biblioteca onibus:Ônibus'.split()))
BR={'upa','ubs','sesc','senai','senac','sesi','sicoob','sicredi','cmei','apae','sus','inss','detran','ltda','me','sa','epp','bb','cei','emef','cras','caps','nis','psf','esf','ups','cvc','kfc','obaa'}
def nice(t):
    o=[]
    for i,w in enumerate((t or '').lower().split()): o.append(w if w in LOW and i else ACC.get(w) or (w.upper() if w in BR or (len(w)<4 and not re.search('[aeiou]',w)) else w.capitalize()))
    return ' '.join(o)
# palavras de tipo: sozinhas não dizem qual é o lugar
COMMON=set('super supermercado supermercados mercado mercados mercadinho minimercado mercearia farmacia farmacias drogaria drogarias loja lojas bar restaurante lanchonete lanches pizzaria padaria panificadora confeitaria hospital clinica clinicas consultorio posto auto oficina mecanica salao beleza barbearia hotel pousada academia centro comercial comercio casa escola municipal estadual colegio igreja evangelica catolica assembleia deus ltda me eireli epp sa de da do das dos e em no na o a os as com para por unidade servicos distribuidora atacado atacadista varejo conveniencia materiais construcao moveis roupas modas moda pecas acessorios escritorio advocacia contabilidade odontologia odontologico laboratorio sao santa santo nossa senhora jardim vila parque rede grupo cia companhia industria'.split())
VAGO=re.compile(r"\b(vag[oa]s?|vazi[oa]s?|fechad[oa]|desativad[oa]|desocupad[oa]|em construcao|em obras?|em reforma|abandonad[oa]|sem (nome|identificacao|denominacao|placa|uso|informacao|atividade|descricao)|nao (identificad|informad|tem|possui)\w*|para alugar|aluga ?-?se|alugar|a venda|vende ?-?se|demolid\w*|terreno|lote|baldio|refeitorio|banheiro|sanitario|setor d[aeo]|porta d[aeo]|entrada d[aeo]|saida d[aeo]|acesso|almoxarifado|vestiario|dormitorio|alojamento|area d[aeo]|estacionamento d[aeo]|estoque|deposito d[aeo]|fundos? d[aeo]|anexo|apoio|garagem|garagens|casa de maquinas|guarita|portaria|lixeira|caixa d ?agua|reservatorio|transformador|antena|torre|poste|poco|bomba d ?agua|curral|estufa|paiol|galinheiro|chiqueiro|granja|lavoura|plantacao|cultivo|criacao|pasto|gado|sitio|chacara|fazenda|rancho|residencia\w*|moradia|apartamento|kitnet|casa d[aeo] (mae|vo|sogr|filh)|desconhecid\w*|ignorad\w*|nao sei|recus\w*|ausente)\b")
GEN=re.compile(r"^(o|a|um|uma|de|da|do|\W)*(barracao|baracao|galpao|deposito|sala|salas|sala comercial|ponto comercial|loja|loja \d+|sala \d+|box \d+|predio|edificio|escritorio|comercio|comercio local|empresa|estabelecimento( comercial)?|oficina|bar|igreja|escola|salao|imovel|imovel comercial|outros?|sn|s n|s/n|casa|industria|fabrica|clube|quadra|praca|campo|templo|capela|centro comunitario|area de lazer|estacionamento|garagem|mercado|mercearia|lanchonete|restaurante|farmacia|padaria|consultorio|clinica|advocacia|x+|\d+)$")
def bom(n):
    p=re.sub(r'\s+',' ',re.sub(r'[^a-z0-9 /&]',' ',plain(n))).strip()
    if len(p)<3 or len(p)>70 or not re.search('[a-z]{3}|[a-z]&[a-z]',p) or VAGO.search(p) or GEN.match(p) or re.search(r'\d{7}|@|www',p): return ''
    return p
JUR=re.compile(r"\s*[-,.]?\s*\b(ltda\.?|eireli|epp|me|s\.?/?a\.?|limitada|sociedade (limitada|unipessoal|individual)[^,]*|em recuperacao judicial|unipessoal)\s*\.?$",re.I)
NUMDOC=re.compile(r'\b\d{2}\.?\d{3}\.?\d{3}\b|\b\d{11}\b')
c=duckdb.connect(); c.execute("install httpfs; load httpfs; set s3_region='us-west-2'; set http_retries=8; set http_timeout=120; set preserve_insertion_order=false; set temp_directory='/tmp/duck'; set memory_limit='6GB'")
S=f"read_parquet('s3://overturemaps-us-west-2/release/{REL}/theme=places/type=place/*')"
c.execute(f"""create table ov as select names.primary n, confidence cf, phones[1] fo, addresses[1].freeform rua, addresses[1].locality cid, upper(right(coalesce(addresses[1].region,''),2)) uf, round((bbox.ymin+bbox.ymax)/2,5) la, round((bbox.xmin+bbox.xmax)/2,5) lo
 from {S} where bbox.xmin between -74.2 and -32 and bbox.ymin between -34 and 5.4 and addresses[1].country='BR' and coalesce(operating_status,'open') not like '%closed%' and names.primary is not null and confidence>=.45""")
c.execute("create table pilha as select round(la,4) a, round(lo,4) b from ov group by 1,2 having count(distinct regexp_replace(lower(strip_accents(coalesce(rua,''))),'[^a-z]','','g'))>=4 and count(distinct n)>=5")
log('Overture',c.sql('select count(*) from ov').fetchall(),round(time.time()-t0),'s')
RF=bool(glob.glob('rf/Estab*.parquet')); log('Receita',RF)
if RF:
    TOM={}
    for cod,nome in c.sql("select cod,nome from 'rf/Municipios.parquet'").fetchall(): TOM[cod]=plain(nome).replace("'",' ').replace('-',' ')
    c.execute("create table mei as select distinct b from 'rf/Simples.parquet'")
    c.execute("""create table rf as select e.uf, e.mun, e.rua, e.nr, e.bai, e.ini, e.cnae, nullif(e.f,'') f, m.r, m.nat from 'rf/Estab*.parquet' e left join 'rf/Empresas*.parquet' m on e.b=m.b anti join mei on e.b=mei.b
      where not (coalesce(e.f,'')='' and (coalesce(m.nat,'2135') like '2135' or m.nat like '4%'))"""); log('empresas',c.sql('select count(*),count(f) from rf').fetchall(),round(time.time()-t0),'s')
TT={'r':'rua','av':'avenida','tv':'travessa','trav':'travessa','al':'alameda','rod':'rodovia','estr':'estrada','est':'estrada','pc':'praca','pca':'praca','dr':'doutor','dra':'doutora','prof':'professor','profa':'professora','pres':'presidente','gov':'governador','ver':'vereador','cel':'coronel','cap':'capitao','ten':'tenente','sgt':'sargento','mal':'marechal','gal':'general','gen':'general','eng':'engenheiro','pe':'padre','sta':'santa','sto':'santo','pref':'prefeito','dep':'deputado','sen':'senador','brig':'brigadeiro','des':'desembargador','d':'dom'}
TIP={'rua','avenida','travessa','alameda','rodovia','estrada','praca','viela','beco','largo','ladeira','quadra','via','servidao'}
def rk(t):
    w=[TT.get(x,x) for x in re.sub(r'[^a-z0-9]+',' ',plain(t)).split()]
    if len(w)>1 and w[0] in TIP: w=w[1:]
    return ''.join(x for x in w if x not in LOW)
import csv
def tid(p): return re.sub('[^a-z0-9]','',p)
tot=collections.Counter(); w=open('tmp/linhas.csv','w',newline=''); W=csv.writer(w)
OVU=collections.defaultdict(list)
for n,cf,fo,ru,ci,uf,la,lo in c.sql("select n,cf,fo,rua,cid,uf,ov.la,ov.lo from ov left join pilha p on round(ov.la,4)=p.a and round(ov.lo,4)=p.b where p.a is null").fetchall(): OVU[uf if len(uf)==2 else ''].append((n,cf,fo,ru,ci,la,lo))
c.execute('drop table ov'); log('Overture por estado',sum(map(len,OVU.values())))
for uf in UFS:
    sg=uf[3:]; z=f'/tmp/{uf}.zip'; subprocess.run(['curl','-sS','--retry','6','--retry-all-errors','-m','1500','-o',z,B+uf+'.zip'],check=True); subprocess.run(['unzip','-q','-o',z,'-d','/tmp/csv'],check=True); os.remove(z); f=glob.glob(f'/tmp/csv/*{uf[:2]}*.csv')[0]
    c.execute(f"create or replace table v as select COD_MUNICIPIO m, COD_ESPECIE sp, trim(DSC_ESTABELECIMENTO) n, concat_ws(' ',nullif(trim(NOM_TIPO_SEGLOGR),''),nullif(trim(NOM_TITULO_SEGLOGR),''),trim(NOM_SEGLOGR)) rua, coalesce(try_cast(NUM_ENDERECO as int),0) nr, coalesce(trim(DSC_LOCALIDADE),'') bai, try_cast(LATITUDE as double) la, try_cast(LONGITUDE as double) lo from read_csv('{f}',delim=';',header=true,all_varchar=true,quote='',ignore_errors=true) where NV_GEO_COORD in ('1','2','3') and try_cast(LATITUDE as double) is not null"); os.remove(f)
    grid=collections.defaultdict(list); k0=collections.Counter()
    def put(nome,p,la,lo,rua,bai,cid,fone,s,raio=.0016):
        q=tid(p); g=(int(la//.002),int(lo//.002))
        for i in(-1,0,1):
            for j in(-1,0,1):
                for y in grid[(g[0]+i,g[1]+j)]:
                    if abs(y[1]-la)<raio and abs(y[2]-lo)<raio and (y[0]==q or (len(q)>5 and len(y[0])>5 and (q in y[0] or y[0] in q))): k0['rep']+=1; return
        grid[g].append((q,la,lo)); k0[s]+=1; W.writerow([math.floor(la*4),math.floor(lo*4),nome[:60],round(la*1e5),round(lo*1e5),rua[:60],bai[:40],cid,fone,s])
    for n,cf,fo,ru,ci,la,lo in OVU.pop(sg,[]):
        p=bom(n)
        if not p: continue
        tel=re.sub(r'\D','',fo or ''); r2=re.sub(r'\s+',' ',ru or '').strip(' ,'); put(re.sub(r'\s+',' ',n).strip(),p,la,lo,r2,'',(ci or '').strip()[:40],tel[2:] if tel.startswith('55') and len(tel)>11 else tel,'o')
    cur=c.execute("select m,n,rua,nr,bai,median(la),median(lo) from v where sp in ('4','5','6','8') and n is not null and n<>'' group by all")
    while True:
        rows=cur.fetchmany(100000)
        if not rows: break
        for m,n,rua,nr,bai,la,lo in rows:
            p=bom(n)
            if p: put(nice(n),p,la,lo,nice(rua)+(', '+str(nr) if nr else ''),nice(bai),MUN.get(m,(m,))[0],'','i')
    if RF:
        R=c.execute('select mun,rua,nr,bai,ini,f,r from rf where uf=?',[sg]).fetchall(); need=collections.defaultdict(list)
        for mun,rua,nr,bai,ini,fa,ra in R:
            m=CODE.get((TOM.get(mun,''),sg)); k=rk(rua); nr2=re.sub(r'\D','',nr or '')
            if not m or not k or not nr2 or int(nr2)<=0 or int(nr2)>99999: k0['sem nº']+=1; continue
            nm=NUMDOC.sub(' ',fa or ra or ''); nm=JUR.sub('',JUR.sub('',nm)).strip(' -.,'); p=bom(nm)
            if p: need[(m,k)].append((int(nr2),nm,p,rua,bai,ini))
        AD=collections.defaultdict(list); cur=c.execute("select m,rua,nr,median(la),median(lo) from v where nr>0 group by all")
        while True:
            rows=cur.fetchmany(200000)
            if not rows: break
            for m,rua,nr,la,lo in rows:
                k=(m,rk(rua))
                if k in need: AD[k].append((nr,la,lo))
        for k,L in need.items():
            A=sorted(AD.get(k,[]))
            if not A: k0['rua não achada']+=len(L); continue
            N=[a[0] for a in A]
            for nr,nm,p,rua,bai,ini in L:
                i=bisect.bisect_left(N,nr); a=A[min(i,len(A)-1)]; b=A[max(0,i-1)]
                if a[0]==nr: la,lo=a[1],a[2]
                elif b[0]<nr<a[0] and a[0]-b[0]<=400 and math.hypot(a[1]-b[1],a[2]-b[2])<.006: t=(nr-b[0])/(a[0]-b[0]); la,lo=b[1]+(a[1]-b[1])*t,b[2]+(a[2]-b[2])*t
                else:
                    q=min((a,b),key=lambda x:abs(x[0]-nr))
                    if abs(q[0]-nr)>120: k0['nº longe']+=1; continue
                    la,lo=q[1],q[2]
                put(nice(nm),p,la,lo,nice(rua)+', '+str(nr),nice(bai),MUN[k[0]][0],'','r',.0022)
    tot.update(k0); log(uf,dict(k0),round(time.time()-t0),'s')
# lojas confirmadas no site oficial da própria rede e que ainda não estão em nenhuma base
for x in json.load(open('extras.json')): W.writerow([math.floor(x['la']*4),math.floor(x['lo']*4),x['n'],round(x['la']*1e5),round(x['lo']*1e5),x['rua'],x.get('bai',''),x['cid'],x.get('fone',''),'x'])
w.close(); log('total',dict(tot))
cur=c.execute("select * from read_csv('tmp/linhas.csv',header=false,all_varchar=true) order by column0::int, column1::int"); idx={}; tri={}; arq=0; by=0; big=[]
def dump(nm,L):
    global arq,by
    cs={}; r=[]
    for x in L: r.append([x[2],int(x[3]),int(x[4]),x[5] or '',cs.setdefault(x[7] or '',len(cs)),x[6] or '']+([x[8]] if x[8] else []))
    t=json.dumps({'c':list(cs),'r':r},ensure_ascii=False,separators=(',',':')); b=len(t.encode()); by+=b; arq+=1; big.append((b,nm,len(L))); open(f'{OUT}/{nm}.json','w').write(t)
TOP=set('hospital maternidade upa ubs prefeitura rodoviaria shopping universidade faculdade terminal aeroporto cemiterio forum delegacia detran correios estadio museu teatro cartorio'.split())
def keys(x):
    q=[y for y in re.sub('[^a-z0-9]+',' ',plain(x[2])).split() if len(y)>1]; d=[y for y in q if y not in COMMON][:3] or q[:3] or ['0']; return set(d)|{y for y in q if y in TOP}|({'santa'} if 'santa' in q and 'casa' in q else set())
LIM=700000
def flush(k,L):
    if not L: return
    nm=f'{k[0]}_{k[1]}'; est=sum(len(x[2])+len(x[5] or '')+len(x[6] or '')+34 for x in L)
    if est<LIM: idx[nm]=0; dump(nm,L); return
    d=collections.defaultdict(list); two=''
    for x in L:
        for a in {y[0] if y[0].isalpha() else '0' for y in keys(x)}: d[a].append(x)
    for a,M in d.items():
        if a!='0' and sum(len(x[2])+len(x[5] or '')+len(x[6] or '')+34 for x in M)>LIM:
            two+=a; e=collections.defaultdict(list)
            for x in M:
                for b in {y[:2] for y in keys(x) if y[0]==a}: e[b].append(x)
            for b,Q in e.items():
                if len(b)==2 and sum(len(x[2])+len(x[5] or '')+len(x[6] or '')+34 for x in Q)>LIM*1.3:
                    tri.setdefault(nm,[]).append(b); g=collections.defaultdict(list)
                    for x in Q:
                        for z in {y[:3] for y in keys(x) if y[:2]==b}: g[z].append(x)
                    for z,M3 in g.items(): dump(f'{nm}-{z}',M3)
                else: dump(f'{nm}-{b}',Q)
        else: dump(f'{nm}-{a}',M)
    idx[nm]=two or 1
k=None; L=[]
while True:
    rows=cur.fetchmany(100000)
    if not rows: break
    for x in rows:
        q=(x[0],x[1])
        if q!=k: flush(k,L); L=[]; k=q
        L.append(x)
flush(k,L); mes=open('rf/mes.txt').read() if os.path.exists('rf/mes.txt') else ''
json.dump({'v':time.strftime('%Y-%m-%d'),'total':sum(tot[x] for x in 'oir'),'receita':mes,'overture':REL,'q':idx,'t':{k:','.join(v) for k,v in tri.items()}},open(f'{OUT}/indice.json','w'),separators=(',',':'))
open('saida/README.md','w').write(f'# Nomes de lugares do Brasil\n\nComércios, saúde, escolas, igrejas e serviços, por quadros de 0,25 grau.\n\nFontes: IBGE, CNEFE (Censo Demográfico 2022); [Overture Maps Foundation](https://overturemaps.org), edição {REL} (CDLA-Permissive-2.0 e Apache-2.0); Receita Federal, dados abertos do CNPJ {mes}. Negócios de MEI, sócios, telefones e e-mails da Receita não entram.\n')
log('arquivos',arq,'MB',round(by/1e6,1),'maiores',sorted(big)[-5:],round(time.time()-t0),'s')
if '41_PR' in UFS:
    for q in ('camilo','santa rita','hospital','sato'):
        log('==',q,[(x[2],x[5],x[6],x[9]) for x in c.sql(f"select * from read_csv('tmp/linhas.csv',header=false,all_varchar=true) where column7='Marialva' and lower(column2) like '%{q}%' limit 12").fetchall()])
    log('Marialva por fonte',c.sql("select column9,count(*) from read_csv('tmp/linhas.csv',header=false,all_varchar=true) where column7='Marialva' group by 1").fetchall()); [log('  ',x) for x in c.sql("select column2,column5,column6,column9 from read_csv('tmp/linhas.csv',header=false,all_varchar=true) where column7='Marialva' using sample 70").fetchall()]
