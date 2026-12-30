exec(open('/tmp/r4.py').read().split("if __name__")[0]); import re,sys
g=new(); g.evaluate("write('scooters-places',{casa:{name:'Casa',addr:'x',lat:-23.41,lng:-51.93},trabalho:{name:'Trabalho',addr:'y',lat:-23.43,lng:-51.95}})")
FO=r'tipo de comida'; LI=r'Achei.*(lanche)'; BO=r'Achei.*(locais|Pneus)'; CA=r'Vamos para casa'; TR=r'Vamos para o trabalho'; QU=r'Se machucou'; HU=r'192'; ME=r'mercado'; 
import os
C=[('tô na larica mano',FO),('mano to brocado de fome',FO),('to com uma fome do cão',FO),('uai sô tô com fome demais',FO),('quero bater um rango',FO),('oxe tô morto de fome visse',FO),('bah tchê que fome',FO),('bora comer um podrão',LI),('quero um dogão',LI),('vc sabe onde tem uma padoca',r'padaria'),('cadê um mercadinho por aqui',ME),('preciso tirar uma grana',r'banco'),('caixa 24 horas perto',r'banco'),('kd a farmácia mais próxima',r'farm'),
 ('bora pro trampo',TR),('partiu casa',CA),('me joga pra casa',CA),('leva nóis pra casa',CA),('simbora pro serviço',TR),('toca pra casa fi',CA),('vamo pra goma',CA),('quero ir pro meu apê',CA),
 ('levei um capote',QU),('tomei um tombo feio',QU),('me estabaquei aqui',QU),('tô todo ralado',HU),('tô me sentindo mal',HU),('me acode',r'ajuda'),
 ('cadê um borracheiro',BO),('furei o pneu preciso de um borracheiro perto',BO),('onde concertar minha scorter',BO),('minha bichinha pifou',r'liga'),('a scooter deu pau',r'liga'),('minha scooter tá sem força',r'orça'),
 ('será que vai cair um toró',r'chuva|chove|°C'),('tá com quanto de bateria',r'bateria está'),('eae mano beleza',r'.'),('salve',r'.'),
 ("i'm hungry",'What kind of food'),('burger',r'found'),('the second one','Good choice'),('take me home',"go home"),('find the nearest pharmacy',r'near|found'),('where can i fix my scooter',r'found \d+ places'),('i fell off my scooter','Are you hurt'),("i'm hurt",'192'),('take me to work','go to work'),('where am i','You are near'),
 ('quem inventou o avião?','IA'),('tá ligado que hoje é meu aniversário?','IA'),('mano qual a boa de hoje','IA'),('me explica a segunda guerra mundial','IA'),('vou passar na prova?','IA'),('minha avó caiu ontem','IA'),('quanto custa uma casa','IA'),('o que é larica?','IA'),('meu trabalho está cansativo','IA'),('estou indo bem na escola','IA'),('how tall is mount everest','IA'),('minha namorada me deixou','IA'),('por que o céu é azul?','IA'),('preciso passar na farmácia',r'farm'),('vou ao mercado amanhã','IA'),('meu pai trabalha no banco','IA'),('eu amo pizza','IA'),('como fazer pizza caseira','IA'),('tem vida em marte?','IA'),('a escola do meu filho é boa','IA'),('quero aprender inglês','IA'),('quero viajar para a praia','IA'),('me ajuda a escrever uma mensagem','IA'),('qual o telefone da polícia?','.'),('comprei um terreno para construir','IA')]
if os.environ.get('SO'): C=[c for c in C if os.environ['SO'] in c[0]]
bad=0
for t,re_ in C:
    a,ia,s_=qq(g,t,6); ok=ia if re_=='IA' else (bool(re.search(re_,a or '')) and (not ia or re_=='.'))
    if not ok: bad+=1
    print('ok   ' if ok else 'FALHA',t,'→',('[IA] ' if ia else '')+(a or 'NADA')[:120],s_[:2] if not ok else '',flush=True)
print('falhas',bad,'de',len(C),g.errs)
