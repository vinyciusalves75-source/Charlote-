# Endereços do Brasil a partir do CNEFE (Censo 2022, IBGE): ruas, bairros, CEP e números com posição.
# Nome de pessoa ou de comércio não entra: só rua, bairro, CEP e número.
import duckdb,os,sys,json,re,math,time,unicodedata,collections,subprocess,urllib.request,glob
UFS=sys.argv[1].split(','); OUT='saida/e1'; os.makedirs(OUT,exist_ok=True); t0=time.time(); lg=open('saida/enderecos.txt','w')
def log(*a): s=' '.join(str(x) for x in a); print(s,flush=True); lg.write(s+'\n'); lg.flush()
B='https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/UF/'
def get(u):
    for i in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'user-agent':'Mozilla/5.0'}),timeout=90).read()
        except Exception as e: log('de novo',u,e); time.sleep(8)
import gzip
raw=get('https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado'); raw=gzip.decompress(raw) if raw[:2]==b'\x1f\x8b' else raw
MUN={str(m['municipio-id']):(m['municipio-nome'],m['UF-sigla']) for m in json.loads(raw)}; log('municípios',len(MUN))
ACC=dict(x.split(':') for x in 'sao:São joao:João jose:José antonio:Antônio conceicao:Conceição assuncao:Assunção sebastiao:Sebastião simao:Simão damiao:Damião julio:Júlio julia:Júlia lucia:Lúcia luis:Luís andre:André ines:Inês monica:Mônica veronica:Verônica claudio:Cláudio claudia:Cláudia mario:Mário maria:Maria marcio:Márcio marcia:Márcia flavio:Flávio fabio:Fábio sergio:Sérgio rogerio:Rogério otavio:Otávio octavio:Octávio getulio:Getúlio vitoria:Vitória gloria:Glória gloria:Glória candido:Cândido alvaro:Álvaro avila:Ávila angelo:Ângelo angela:Ângela angelica:Angélica americo:Américo america:América brasilia:Brasília goias:Goiás parana:Paraná para:Pará ceara:Ceará piaui:Piauí maranhao:Maranhão amapa:Amapá rondonia:Rondônia paraiba:Paraíba maringa:Maringá cuiaba:Cuiabá florianopolis:Florianópolis belem:Belém macapa:Macapá maceio:Maceió niteroi:Niterói republica:República independencia:Independência ipe:Ipê ipes:Ipês jacaranda:Jacarandá acacia:Acácia acacias:Acácias orquideas:Orquídeas hortensias:Hortênsias violetas:Violetas girassois:Girassóis lirios:Lírios lirio:Lírio cristovao:Cristóvão tiradentes:Tiradentes estacao:Estação joaquim:Joaquim policia:Polícia industria:Indústria comercio:Comércio colegio:Colégio principe:Príncipe patrocinio:Patrocínio benicio:Benício inacio:Inácio inacia:Inácia estevao:Estevão araujo:Araújo magalhaes:Magalhães guimaraes:Guimarães simoes:Simões goncalves:Gonçalves goncalo:Gonçalo franca:França lourenco:Lourenço mendonca:Mendonça ines:Inês vinicius:Vinícius nucleo:Núcleo horizonte:Horizonte jardim:Jardim agua:Água aguas:Águas marcal:Marçal marco:Março marcos:Marcos conego:Cônego jeronimo:Jerônimo geronimo:Gerônimo teofilo:Teófilo teodulo:Teódulo tamandare:Tamandaré uniao:União italia:Itália japao:Japão alemanha:Alemanha franca:França australia:Austrália africa:África asia:Ásia bolivia:Bolívia colombia:Colômbia mexico:México panama:Panamá praca:Praça rodoviario:Rodoviário rodoviaria:Rodoviária olimpio:Olímpio olimpia:Olímpia aurea:Áurea aureo:Áureo'.split())
LOW={'de','da','do','das','dos','e'}
ROM=re.compile(r'^(?=[ivxl]+$)(xl|l?x{0,3})(ix|iv|v?i{0,3})$')
def nice(t):
    o=[]
    for i,w in enumerate((t or '').lower().split()): o.append(w if w in LOW and i else ACC.get(w) or (w.upper() if len(w)<5 and ROM.match(w) else w.capitalize()))
    return ' '.join(o)
def plain(t): return ''.join(x for x in unicodedata.normalize('NFD',(t or '').lower()) if not unicodedata.combining(x))
def d(a,b): return math.hypot(a[1]-b[1],(a[2]-b[2])*.91)*1.112  # metros, com graus em 1e-5
def thin(P,tol=22):
    # tira número com posição absurda e guarda só os pontos que a interpolação não acerta
    if len(P)>4:
        Q=[P[0]]
        for i in range(1,len(P)-1):
            a,b,c=Q[-1],P[i],P[i+1]
            if d(a,b)>260 and d(b,c)>260 and d(a,c)<max(200,.35*d(a,b)): continue
            Q.append(b)
        P=Q+[P[-1]]
    if len(P)<3: return P
    keep={0,len(P)-1}; st=[(0,len(P)-1)]
    while st:
        i,j=st.pop(); a,b=P[i],P[j]; w=b[0]-a[0] or 1; m=tol; k=-1
        for x in range(i+1,j):
            p=P[x]; f=(p[0]-a[0])/w; e=d((0,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f),p)
            if e>m: m,k=e,x
        if k>0: keep.add(k); st+=[(i,k),(k,j)]
    return [P[i] for i in sorted(keep)]
tot=0; idx=[]; npts=0; nst=0; big=[]
def flush(cod,st):
    global tot,npts,nst
    if not st: return
    nm,uf=MUN.get(cod,(cod,'')); L=[]; las=[]; los=[]
    for (ti,nome),gs in st.items():
        g2=[]
        for (loc,cep),P in gs.items():
            num=[p for p in P if p[0]>0]; zero=[p for p in P if p[0]<=0]
            Q=thin(sorted(num)) if num else [zero[len(zero)//2]]
            flat=[]; pa=(0,0,0)
            for p in Q: flat+=[p[0]-pa[0],p[1]-pa[1],p[2]-pa[2]]; pa=p
            g2.append([nice(loc),int(cep or 0),flat]); npts+=len(Q); las.append(Q[0][1]); los.append(Q[0][2])
        L.append([nice(ti),nice(nome),g2]); nst+=1
    las.sort(); los.sort(); mid=(las[len(las)//2],los[len(los)//2]); t=json.dumps(L,ensure_ascii=False,separators=(',',':'))
    parts=0
    if len(t)>1500000:
        parts=1; by=collections.defaultdict(list)
        for x in L:
            w=[y for y in re.split(r'[^a-z0-9]+',plain(x[1])) if y and y not in LOW] or ['0']
            for k in {y[0] if y[0].isalpha() else '0' for y in w}: by[k].append(x)
        for k,v in by.items(): t2=json.dumps(v,ensure_ascii=False,separators=(',',':')); tot+=len(t2.encode()); big.append((len(t2),nm,k)); open(f'{OUT}/{cod}-{k}.json','w').write(t2)
    else: tot+=len(t.encode()); open(f'{OUT}/{cod}.json','w').write(t)
    idx.append([int(cod),nm,uf,mid[0]/1e5,mid[1]/1e5,parts])
c=duckdb.connect(); c.execute("set preserve_insertion_order=false; set temp_directory='/tmp/duck'; set memory_limit='11GB'")
for uf in UFS:
    z=f'/tmp/{uf}.zip'; subprocess.run(['curl','-sS','--retry','6','--retry-all-errors','-m','1500','-o',z,B+uf+'.zip'],check=True); subprocess.run(['unzip','-q','-o',z,'-d','/tmp/csv'],check=True); os.remove(z)
    f=glob.glob(f'/tmp/csv/*{uf[:2]}*.csv')[0]
    q=f"""select COD_MUNICIPIO, NOM_TIPO_SEGLOGR, concat_ws(' ',nullif(trim(NOM_TITULO_SEGLOGR),''),trim(NOM_SEGLOGR)) nome, coalesce(trim(DSC_LOCALIDADE),'') loc, CEP, try_cast(NUM_ENDERECO as int) n,
      cast(round(median(try_cast(LATITUDE as double))*1e5) as int) la, cast(round(median(try_cast(LONGITUDE as double))*1e5) as int) lo
      from read_csv('{f}',delim=';',header=true,all_varchar=true,quote='',ignore_errors=true) where NV_GEO_COORD in ('1','2','3') and trim(coalesce(NOM_SEGLOGR,''))<>'' and try_cast(LATITUDE as double) is not null group by all order by 1,2,3,4,5,6"""
    cur=c.execute(q); cod=None; st={}; n=0
    while True:
        rows=cur.fetchmany(200000)
        if not rows: break
        for m,ti,nome,loc,cep,num,la,lo in rows:
            if m!=cod: flush(cod,st); st={}; cod=m
            st.setdefault((ti or '',nome),{}).setdefault((loc,cep),[]).append((num if num and num<100000 else 0,la,lo)); n+=1
    flush(cod,st); os.remove(f); log(uf,n,'endereços,',nst,'ruas,',npts,'pontos,',round(tot/1e6,1),'MB,',round(time.time()-t0),'s')
json.dump(idx,open(f'{OUT}/indice.json','w'),ensure_ascii=False,separators=(',',':'))
open('saida/LEIA-e.md','w').write('# Endereços do Brasil\n\nRuas, bairros, CEP e números com posição, por município.\n\nFonte: IBGE, Cadastro Nacional de Endereços para Fins Estatísticos (CNEFE), Censo Demográfico 2022. Dados resumidos por `servicos/enderecos.py`.\n')
log('fim: municípios',len(idx),'maiores',sorted(big)[-4:],'arquivos',len(os.listdir(OUT)))
