exec(open('/tmp/r9.py').read().split("bub=lambda")[0])
g=new(); g.evaluate("write('scooters-sos',{name:'Mãe',tel:'4490000111'})"); g.evaluate("go('config')"); 
g.click('#sos-row'); g.w(2); g.screenshot(path='/tmp/so1.png'); t=g.inner_text('#sos'); ok('avisa que falta número',"faltando 1 número" in t,t[:200]); ok('mensagem do WhatsApp aparece','Enviar por WhatsApp' in t)
g.click('#sos [data-a=trocar]'); g.fill('#s-t','4490000111'); g.click('#sos [data-a=guardar]'); t=g.inner_text('#sos'); ok('não guarda número incompleto','faltando 1' in t and g.input_value('#s-t')=='4490000111',t[:200]); g.screenshot(path='/tmp/so2.png')
g.fill('#s-t','44900001111'); g.click('#sos [data-a=guardar]'); g.w(2); t=g.inner_text('#sos'); g.screenshot(path='/tmp/so3.png')
ok('guardou',g.evaluate("read('scooters-sos').tel")=='(44) 90000-1111',g.evaluate("JSON.stringify(read('scooters-sos'))")); ok('mostra a mensagem depois de salvar','Contato salvo' in t and 'Preciso de ajuda' in t and 'Enviar por WhatsApp' in t)
h=g.evaluate("document.querySelector('#sos a.go').href"); ok('endereço do WhatsApp',h.startswith('https://wa.me/5544900001111?text=Preciso'),h[:60])
for a,b in (('11 3333-4444',''),('+55 44 99999-0000',''),('999990000','DDD'),('449999900001','sobrando'),('+351 912345678','')): r=g.evaluate("t=>{ROT.openSos(true);document.querySelector('#s-n').value='Ana';document.querySelector('#s-t').value=t;document.querySelector('#sos [data-a=guardar]').click();return (document.querySelector('#sos .er')||{}).textContent||''}",a); ok(a,(r=='' if b=='' else b in r),r)
g.reload(); g.w(2); ok('continua salvo depois de fechar',g.evaluate("read('scooters-sos').name")=='Ana'); print(g.errs,'falhas',bad if 'bad' in globals() else '')
