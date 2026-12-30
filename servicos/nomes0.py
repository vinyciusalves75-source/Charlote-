import duckdb,subprocess,glob,os,time,collections
os.makedirs('saida',exist_ok=True); lg=open('saida/nomes.txt','w'); t0=time.time()
def log(*a): s=' '.join(str(x) for x in a); print(s,flush=True); lg.write(s+'\n'); lg.flush()
B='https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/UF/'
subprocess.run(['curl','-sS','--retry','6','--retry-all-errors','-m','1500','-o','/tmp/p.zip',B+'41_PR.zip'],check=True); subprocess.run(['unzip','-q','-o','/tmp/p.zip','-d','/tmp/csv'],check=True); f=glob.glob('/tmp/csv/*.csv')[0]
c=duckdb.connect(); c.execute(f"create view v as select * from read_csv('{f}',delim=';',header=true,all_varchar=true,quote='',ignore_errors=true)")
log('colunas',[x[0] for x in c.sql('describe v').fetchall()],round(time.time()-t0),'s')
c.execute("create table e as select COD_MUNICIPIO m, COD_ESPECIE sp, trim(DSC_ESTABELECIMENTO) n, concat_ws(' ',NOM_TIPO_SEGLOGR,NOM_TITULO_SEGLOGR,NOM_SEGLOGR,NUM_ENDERECO) rua, DSC_LOCALIDADE loc, LATITUDE la, LONGITUDE lo, NV_GEO_COORD g from v where COD_ESPECIE not in ('1','2')")
log('por espécie',c.sql("select sp,count(*),count(nullif(n,'')) from e group by 1 order by 1").fetchall())
log('com nome sem repetir',c.sql("select count(*) from (select distinct m,n,la,lo from e where n<>'')").fetchall())
log('Marialva',c.sql("select sp,count(*),count(nullif(n,'')) from e where m='4114807' group by 1").fetchall())
log('CAMILO', *c.sql("select m,sp,n,rua,loc,la,lo,g from e where n ilike '%camilo%' and m in ('4114807','4115200','4126256','4114203','4117503')").fetchall(),sep='\n') if False else [log(x) for x in c.sql("select m,sp,n,rua,loc,la,lo,g from e where n ilike '%camilo%' and m in ('4114807','4115200','4126256','4114203','4117503')").fetchall()]
log('--- mercados e hospitais em Marialva'); [log(x) for x in c.sql("select sp,n,rua,loc,la,lo from e where m='4114807' and regexp_matches(n,'MERC|HOSPIT|FARMA|UPA|ESCOLA|ATACAD') order by n limit 90").fetchall()]
log('--- amostra Marialva'); [log(x) for x in c.sql("select sp,n,rua from e where m='4114807' and n<>'' using sample 120").fetchall()]
log('--- nomes mais comuns PR'); [log(x) for x in c.sql("select n,count(*) k from e group by 1 order by 2 desc limit 220").fetchall()]
c.execute("install httpfs; load httpfs; set s3_region='us-west-2'; set http_retries=8; set http_timeout=120")
S="read_parquet('s3://overturemaps-us-west-2/release/2026-12-16.0/theme=places/type=place/*')"
log('--- Overture Camilo perto'); [log(x) for x in c.sql(f"select names.primary,taxonomy.primary,confidence,addresses[1].freeform,addresses[1].locality,bbox.ymin,bbox.xmin,operating_status from {S} where bbox.xmin between -52.2 and -51.5 and bbox.ymin between -23.65 and -23.25 and names.primary ilike '%camilo%'").fetchall()]
log('Overture BR por confiança',c.sql(f"select round(confidence,1) k,count(*) from {S} where bbox.xmin between -74.2 and -32 and bbox.ymin between -34 and 5.4 and addresses[1].country='BR' group by 1 order by 1").fetchall(),round(time.time()-t0),'s')
