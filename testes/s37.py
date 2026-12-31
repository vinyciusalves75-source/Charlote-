exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
g=new(); g.evaluate("()=>{weather={at:Date.now(),temp:34,wind:9,rain:.1,code:51,chance:60,hours:[['12h',2],['13h',10]],h48:[],days:[]};getWeather=async()=>weather}")
c=lambda:g.evaluate("aiContext().clima.agora.chovendo"); ok('previsão fraca não vira certeza','não afirme' in c(),c())
for q,r in (('Aqui onde eu moro não está chovendo','não,'),('E em quais locais da cidade está chovendo no momento?','não,'),('começou a chover aqui','sim,'),('vai chover hoje?','sim,'),('a chuva parou','não,')):
    g.evaluate("(q)=>{ask(q).catch(()=>{})}",q); g.w(1); ok(q,c().startswith(r),c())
ok('regras',"homem ou mulher" in g.evaluate("aiContext().regras_de_fala")); print('falhas',bad,g.errs)
