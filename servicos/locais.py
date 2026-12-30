# Monta a base de locais do Brasil: oficinas, bicicletarias, saúde de emergência, farmácias, postos, mercados e pontos de recarga.
# Fonte: Overture Maps Foundation (overturemaps.org), licenças CDLA-Permissive-2.0 e Apache-2.0.
import duckdb,time,os,json,re,math,unicodedata,collections
os.makedirs('saida/v1',exist_ok=True); os.makedirs('saida/v1/x',exist_ok=True); EX='tkdzrjw'; t0=time.time(); lg=open('saida/resumo.txt','w')
def log(*a): s=' '.join(str(x) for x in a); print(s,flush=True); lg.write(s+'\n'); lg.flush()
REL='2026-12-16.0'
c=duckdb.connect(); c.execute("install httpfs; load httpfs; set s3_region='us-west-2'; set http_retries=8; set http_timeout=120; set preserve_insertion_order=false;")
S=f"read_parquet('s3://overturemaps-us-west-2/release/{REL}/theme=places/type=place/*')"
c.execute(f"""create table r as select names.primary nome, coalesce(taxonomy.primary,'') cat, array_to_string(coalesce(taxonomy.hierarchy,[]),'/') hie, confidence conf, phones[1] fone,
 addresses[1].freeform rua, addresses[1].locality cid, coalesce(addresses[1].region,'') uf, round((bbox.ymin+bbox.ymax)/2,5) la, round((bbox.xmin+bbox.xmax)/2,5) lo
 from {S} where bbox.xmin between -74.2 and -32 and bbox.ymin between -34 and 5.4 and addresses[1].country='BR' and coalesce(operating_status,'open') not like '%closed%' and names.primary is not null""")
log('lugares no Brasil',c.sql('select count(*) from r').fetchall()[0][0],round(time.time()-t0),'s')
# pontos onde a base empilhou endereços de ruas diferentes (centro da cidade): a posição não é a real
c.execute("create table pilha as select round(la,4) a, round(lo,4) b from r group by 1,2 having count(distinct regexp_replace(lower(strip_accents(coalesce(rua,''))),'[^a-z]','','g'))>=4 and count(distinct nome)>=5")
log('pontos empilhados',c.sql('select count(*) from pilha').fetchall()[0][0])
# centro de cada cidade: serve para achar lugar marcado na cidade errada
CID={k:(a,b) for k,a,b in c.sql("select lower(strip_accents(cid)), median(la), median(lo) from r where cid is not null group by 1 having count(*)>=30").fetchall()}
import bisect
def dkm(a,b,x,y): return math.hypot((a-x)*111.2,(b-y)*111.2*math.cos(math.radians(a)))
def plain(t): return ''.join(x for x in unicodedata.normalize('NFD',(t or '').lower()) if not unicodedata.combining(x))
R=re.compile
SCO=R(r"scooter|patinete|\be-?bikes?\b|(moto|bike|bicicleta|ciclomotor|triciclo|autopropelido)\w*\W+(\w+\W+)?eletric|eletric\w*\W+(\w+\W+)?(moto|bike|bicicleta|triciclo)s?\b|\bev\b\W*(japon|motors?|moto|mob|bike|scooter|store|point|2 ?rodas)|mobilidade eletrica|\bvoltz\b|\bwatts\b.*(moto|mobil)|veloster")
SCOBAD=R(r"motorhome|motores|motor\b|aluguel de patinete|paisagis|imove|even|energia solar|cooter")
MERC=R(r'merc|\bsuper|atacad|horti|empori|quitand|sacol|armaze|conveni|carrefour|assai|muffato|condor|\bextra\b|pao de acucar|\bdia\b|\bbig\b|angeloni|cooper|bretas|guanabara|walmart|zaffari|savegnago|tenda|makro|\bhiper|\bcesta|\bmini|\bmax|\bfort\b|bom ?preco|varejao|gourmet|alimentos')
NOTE=R(r'igreja|notebook|lava ?car|locadora|rental|aluguel|\bcarros?\b|geely|energia|celular|informatica|eventos')
NOVEH=R(r"home_service|real_estate|clinic|medical|health|restaurant|eatery|bar\b|beauty|school|worship|hotel|lodging|attorney|event|apparel|pet_|government|sport_or_fitness|landscap|rental|software|marketing|media")
UPA=R(r"\bupas?\b|pronto[ -]?socorro|pronto[ -]?atendimento|\bsamu\b|\bubs\b|posto de saude|unidade basica|unidade de saude|\bhospital\b|santa casa|\bupa\d")
HBAD=R(r"\bsamu\b|santa casa saude|\brh\b|\bcaps\b|cartao|convenio|corretor|espaco evolucao|ambulatorio do hospital|estacionamento|cantina|capela|veterin|\bpets?\b|\bdog|\bcat\b|felin|animal|celular|dente|odonto|olhos|visao|plano|roupa|hospitalar|boneca|brinquedo|computador|notebook|banco de sangue|eletro|moveis|calcado|cabelo|capilar|lente|estofad|informatica|bicicleta|\bbike|relogio|veicul|\bauto|celulares|games?|\btv\b|tenis|bolsas|empresa|igreja|farmacia|laborat|faculdade|curso")
def kind(n,cat,h,cf):
    q=plain(n)
    veh=not NOVEH.search(h)
    if SCO.search(q) and not (SCOBAD.search(q) and 'scooter' not in q) and not (NOTE.search(q) and not re.search('scooter|moto|bike',q)) and not re.search('igreja|locadora|rental|aluguel',q) and veh and cf>=.15: return 'e'
    if cf<.4 or (re.search('consorcio',q) and not re.search('motos|concession',q)) or re.search('consultor|vendedor|corretora|despachante|autoescola|auto escola|moto ?taxi|moto ?boy|motofrete',q): return None
    if cat in('motorcycle_repair',): return 'm'
    if cat=='bike_repair_maintenance': return 'b'
    if cat=='bike_store' or (re.search(r'bicicletaria|bike ?shop|consert\w* de bic',q) and veh): return 'b'
    if cat=='motorcycle_dealer' or (cat in('automotive_repair','vehicle_parts_store','automotive_service') and re.search(r'\bmotos?\b|moto ?pec|motociclet',q)): return 'm'
    if cat=='battery_store' or (veh and re.search(r'auto ?eletric|\bbaterias?\b',q) and re.search('automotive|vehicle|electronics|battery',h)): return 'a'
    if re.search(r'borrachari|borracheir',q) and veh: return 'p'
    if cat=='tire_dealer_and_repair' and cf>=.6: return 'p'
    if UPA.search(q) and not HBAD.search(q) and re.search('health|hospital|clinic|medical|care|government|^$',h): return 'h' if cf>=.5 else None
    if cat=='emergency_department' and cf>=.6 and not HBAD.search(q): return 'h'
    if re.search(r'eletroposto|recarga (de )?(veic|carro|eletr)|carregador\w* (de )?(veic|carro|eletr)|ev charg|charging',q): return 'c'
    if cat=='bus_station' or re.search(r'^(terminal )?(estacao )?rodoviari[ao]\b|terminal (rodoviario|urbano)',q): return 't' if cf>=.4 and not re.search('hotel|restaur|lanchon|posto|farmac|estaciona',q) else None
    if cat in('bank','credit_union','atm') or re.search(r'^(banco (do brasil|bradesco|itau|santander|inter\b)|caixa economica|sicoob|sicredi|bradesco|itau\b|santander|loterica)',q): return 'k' if cf>=.6 and not re.search('correspondente|consorcio|emprestimo|promotora|seguro',q) else None
    if cat=='bakery' or re.search(r'padaria|panificadora|confeitaria',q): return 'd' if cf>=.6 else None
    if cat=='pizza_restaurant' or 'pizzaria' in q: return 'z' if cf>=.65 else None
    if re.search('restaurant|casual_eatery|fast_food',h): return 'r' if cf>=.75 else None
    if cat in('police_department','police_station') or re.search(r'^(delegacia|policia (militar|civil|rodoviaria))|\bupa? ?ps\b',q): return 'j' if cf>=.5 else None
    if cat in('shopping_center','shopping_mall'): return 'w' if cf>=.6 else None
    if cat in('pharmacy','pharmacy_and_drug_store','drugstore') and cf>=.6: return 'f'
    if cat=='gas_station' and cf>=.6: return 'g'
    if cat=='supermarket' or (cat=='grocery_store' and MERC.search(q)): return 's' if cf>=.6 else None
    return None
log('categorias parecidas',c.sql("select cat,count(*) n from r where cat ~ 'charg|pharm|drug|grocer|superm|gas_st|hospital|emerg|urgent|bike|bicy|motorc|tire|batter' group by 1 order by n desc").fetchall())
rows=[]; cur=c.execute('select nome,cat,hie,conf,fone,rua,cid,uf,r.la,r.lo,p.a is not null from r left join pilha p on round(r.la,4)=p.a and round(r.lo,4)=p.b '); fora=0
while True:
    b=cur.fetchmany(200000)
    if not b: break
    for n,cat,h,cf,fo,ru,ci,uf,la,lo,ap in b:
        k=kind(n,cat,h,cf or 0)
        if k and ap and k!='e': continue
        if k:
            m=CID.get(plain(ci).strip())
            if m and dkm(la,lo,*m)>40 and any(dkm(la,lo,*v)<14 for v in CID.values() if abs(v[0]-la)<.14): fora+=1; continue
            rows.append((round(cf or 0,2),k,re.sub(r'\s+',' ',n).strip()[:70],la,lo,re.sub(r'\s+',' ',ru or '').strip(' ,')[:70],(ci or '').strip()[:40],re.sub(r'\D','',fo or ''),1 if ap else 0))
log('separados',len(rows),collections.Counter(x[1] for x in rows).most_common(),round(time.time()-t0),'s')
# tira os repetidos: mesmo telefone ou mesmo nome a menos de 250 m
rows.sort(key=lambda x:(-x[0]-(.3 if x[7] else 0)-(.2 if x[5] else 0),x[2])); grid=collections.defaultdict(list); out=[]; tel=collections.defaultdict(list); urg=collections.defaultdict(list); log('na cidade errada',fora)
URG=R(r'\bupas?\b|pronto[ -]?(socorro|atendimento)|\bupa\d')
def near(a,b): return abs(a[3]-b[3])<.00225 and abs(a[4]-b[4])<.0025
for x in rows:
    g=(int(x[3]//.005),int(x[4]//.005)); q=re.sub(r'[^a-z0-9]','',plain(x[2])); dup=False
    for i in(-1,0,1):
        for j in(-1,0,1):
            for y,p in grid[(g[0]+i,g[1]+j)]:
                if near(x,y) and x[1]==y[1] and (p==q or (len(q)>6 and len(p)>6 and (p in q or q in p)) or (x[7] and x[7]==y[7])): dup=True
    if x[7] and any(y[1]==x[1] and dkm(x[3],x[4],y[3],y[4])<1.5 for y in tel[x[7]]): dup=True
    u=x[1]=='h' and URG.search(plain(x[2])); ug=(round(x[3],1),round(x[4],1))
    if u and any(dkm(x[3],x[4],y[3],y[4])<.8 for i in(-.1,0,.1) for j in(-.1,0,.1) for y in urg[(round(ug[0]+i,1),round(ug[1]+j,1))]): dup=True
    if dup: continue
    out.append(x); grid[g].append((x,q)); tel[x[7]].append(x)
    if u: urg[ug].append(x)
log('sem repetidos',len(out),collections.Counter(x[1] for x in out).most_common())
tot=0
for pasta,sel in(('v1',lambda k:k not in EX),('v1/x',lambda k:k in EX)):
    tiles=collections.defaultdict(list); big=[]
    for x in out:
        if sel(x[1]): tiles[(math.floor(x[3]*4),math.floor(x[4]*4))].append([x[1],x[2],x[3],x[4],x[5],x[6],x[7],x[0]]+([1] if x[8] else []))
    for (a,b),L in tiles.items():
        t=json.dumps(L,ensure_ascii=False,separators=(',',':')); tot+=len(t.encode()); big.append((len(t),a,b)); open(f'saida/{pasta}/{a}_{b}.json','w').write(t)
    log(pasta,'quadros',len(tiles),'maiores',sorted(big)[-3:])
    if pasta=='v1': base=tiles
tiles=base
json.dump({'versao':REL,'total':len(out),'fonte':'Overture Maps Foundation','quadros':sorted(f'{a}_{b}' for a,b in tiles)},open('saida/v1/indice.json','w'),separators=(',',':'))
open('saida/LEIA.md','w').write(f'# Locais do Brasil\n\nOficinas, bicicletarias, saúde, farmácias, postos, mercados e recarga, por quadros de 0,25 grau.\n\nFonte: [Overture Maps Foundation](https://overturemaps.org), edição {REL}. Licenças CDLA-Permissive-2.0 e Apache-2.0, conforme a origem de cada local.\nGerado por `servicos/locais.py`.\n')
log('quadros',len(tiles),'MB',round(tot/1e6,1),round(time.time()-t0),'s')
for nm,la,lo in[('Marialva',-23.4853,-51.7918),('Sarandi',-23.4441,-51.8739),('Maringa',-23.4205,-51.9333),('Sao Paulo',-23.5505,-46.6333)]:
    for k in 'eh':
        L=sorted((math.hypot((x[3]-la)*111.3,(x[4]-lo)*102),x) for x in out if x[1]==k and abs(x[3]-la)<.25 and abs(x[4]-lo)<.25)
        log('==',nm,k,len(L)); 
        for d,x in L[:28]: log('  %.1f km'%d,x[2],'|',x[5],'|',x[6],'|',x[7],x[0])
import random; random.seed(3)
for k in 'eahctkdzrjw':
    L=[x for x in out if x[1]==k]; log('amostra',k,[x[2]+' ('+x[6]+')' for x in random.sample(L,min(45,len(L)))])
