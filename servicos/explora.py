import duckdb,time,os
os.makedirs('saida',exist_ok=True); f=open('saida/explora.txt','w'); t0=time.time()
def log(*a): s=' '.join(str(x) for x in a); print(s,flush=True); f.write(s+'\n'); f.flush()
c=duckdb.connect(); c.execute("install httpfs; load httpfs; set s3_region='us-west-2'; set http_retries=5;")
S="read_parquet('s3://overturemaps-us-west-2/release/2026-12-16.0/theme=places/type=place/*')"
log(c.sql(f"describe select * from {S} limit 1").fetchall())
# região de Maringá, Sarandi e Marialva
c.execute(f"create table r as select id,names,basic_category,taxonomy,confidence,phones,addresses,sources,operating_status,bbox from {S} where bbox.xmin between -52.05 and -51.70 and bbox.ymin between -23.55 and -23.30")
log('lugares na região',c.sql('select count(*) from r').fetchall(),round(time.time()-t0),'s')
log(c.sql("select operating_status,count(*) from r group by 1").fetchall())
log('categorias',c.sql("select basic_category,count(*) n from r group by 1 order by n desc limit 400").fetchall())
log('tax',c.sql("select taxonomy.hierarchy,count(*) n from r where lower(cast(taxonomy as varchar)) ~ 'repair|motor|bicy|scoot|tire|batter|electr' group by 1 order by n desc limit 120").fetchall())
q="lower(strip_accents(names.primary))"
for n,w in [('scooter/patinete/eletr',f"{q} ~ 'scooter|patinete|e-?bike|bike eletr|moto eletr|motos eletr|eletrica.*(moto|bike)|\\bev\\b|evjap'"),('oficinas moto',f"{q} ~ 'moto' and lower(cast(taxonomy as varchar)) ~ 'repair|motorc|automotive'"),('bike',f"{q} ~ 'bike|bicicl|ciclo'"),('emergencia',f"{q} ~ 'upa\\b|pronto|hospital|santa casa|ubs\\b'")]:
    log('==',n); 
    for r in c.sql(f"select names.primary,basic_category,taxonomy.primary,round(confidence,2),round(bbox.ymin,4),round(bbox.xmin,4),addresses[1].freeform,addresses[1].locality,phones[1],sources[1].dataset,operating_status from r where {w} order by confidence desc limit 70").fetchall(): log(' ',r)
