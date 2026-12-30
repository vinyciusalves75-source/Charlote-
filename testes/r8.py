exec(open('/tmp/r4.py').read().split("if __name__")[0]); import re
exec(open('/tmp/junta.py').read().split("junta([('/tmp/f_1")[0].replace("F=lambda","FF=lambda").replace("font=F(","font=FF("))
g=new(); bad=0
def t(p,re_,ia=False):
    global bad
    a,i,s_=qq(g,p,6); ok=bool(re.search(re_,a or '')) and i==ia; bad+=not ok; print('ok   ' if ok else 'FALHA',p,'→',(a or 'NADA')[:170],'[IA]' if i else '',flush=True)
t('meu nome é vinicius','Prazer, Vinicius'); t('qual é o meu nome?','Vinicius'); t('eu gosto de sushi','você gosta de sushi'); t('lembra que minha scooter é preta','sua scooter é preta'); t('não gosto de pimenta','você não gosta de pimenta')
t('guarda minha senha do banco 123456','não guardar'); t('lembra que meu cpf é 123.456.789-00','não guardar'); t('me lembra de carregar às 8','.',True)
t('tô com fome','Bora resolver isso, Vinicius')
t('pizza','Achei'); t('a segunda','Boa escolha'); t('tô com fome','Vinicius'); t('pizza','Achei'); t('a segunda','Boa escolha'); t('quero pizza','Achei'); 
t('tô com fome','.*'); print(g.evaluate("[...document.querySelectorAll('.gch')].at(-1).innerText.replace(/\\n/g,' | ')")); g.evaluate("$('ai-msgs').lastElementChild.scrollIntoView()"); g.wait_for_timeout(200); g.screenshot(path='/tmp/m_2.png')
t('quero pizza','Achei'); print(g.evaluate("[...document.querySelectorAll('.gcs')].at(-1).innerText.slice(0,160).replace(/\\n/g,' | ')")); n0=g.evaluate("ROT.talk.list[0].name")
t('esse lugar fechou','Não mostro mais'); t('quero pizza','Achei'); print(n0,'→',g.evaluate("ROT.talk.list[0].name"))
t('o que você sabe sobre mim?','Eu sei que'); g.w(4); print(g.evaluate("$('mem').open")); g.evaluate("ROT.openMem()"); g.wait_for_timeout(200); g.screenshot(path='/tmp/m_3.png'); print(g.inner_text('#mem')[:600].replace('\n',' | '))
g.fill('#m-t','eu adoro açaí'); g.click('#mem [data-a=ensinar]'); g.wait_for_timeout(80); print(g.get_attribute('#m-t','placeholder')); g.evaluate("document.querySelector('#mem').scrollTop=9999"); g.wait_for_timeout(200); g.screenshot(path='/tmp/m_4.png')
g.click('#mem .dl >> nth=1'); g.click('#mem [data-a=tudo]'); g.click('#mem [data-a=tudo]'); print('apagou',g.evaluate("read('scooters-mem')"))
g.evaluate("$('mem').close()"); t('esquece que eu gosto de sushi','Não achei'); t('eu gosto de você','carinho') ; t('o que você acha de sushi?','.',True); t('já estacionei','.'),t('meu trabalho fica na avenida brasil 4000 maringá','Guardei')
print(g.evaluate("JSON.stringify(aiContext()).length"),g.errs,'falhas',bad)
g=new(); g.evaluate("write('scooters-mem',{name:'Vinicius',facts:[{text:'você gosta de sushi',t:1}],food:Array(4).fill({f:'Pizza',t:Date.now()-7*864e5}),places:[],hide:[]});$('ai').showModal();paintHello()"); g.w(2); g.wait_for_timeout(200); g.screenshot(path='/tmp/m_1.png')
for w_ in (320,360): g.set_viewport_size({'width':w_,'height':640}); g.evaluate("ROT.openMem()"); print(w_,g.evaluate("$('mem').scrollWidth<=$('mem').clientWidth"))
junta([('/tmp/m_1.png','1. Sabe o seu nome'),('/tmp/m_2.png','2. Lembra dos preferidos'),('/tmp/m_3.png','3. O que ela sabe'),('/tmp/m_4.png','4. Ensine ou apague')],'Charlote 2.5: aprende com você','/home/claude/previa-2.5-memoria.png')
m=Image.open('/home/claude/previa-2.5-memoria.png'); m.thumbnail((1500,900)); m.save('/tmp/m.png')
