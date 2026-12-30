exec(open('/tmp/r9.py').read().split("bub=lambda")[0]); import json,random,re,glob
g=new(); g.evaluate("async()=>{const t=await (await fetch('voz/pronuncia.txt')).text();nina27.dic(t)}")
src=open('/tmp/n27c.js').read(); i=src.index('VOZ27 = '); 
V=[x for x in g.evaluate("(()=>{try{return Object.values(ROT.VOZ27||{}).flat()}catch(e){return []}})()")]
if not V: V=[a.replace('{d}','50 metros').replace('{q}','há 2 horas').replace('{t}','há 2 horas') for a in re.findall(r"'([^'\n]{18,140})'",src[i:i+9000])]
random.seed(4); st=set()
for f in random.sample(glob.glob('/tmp/nomes_t/v1/*.json'),30):
    for r in json.load(open(f)).get('r',[]): st.add(re.sub(r',.*','',str(r[3])))
R=random.sample([s for s in st if re.match(r'^(Rua|Avenida|R\.|Av\.) [A-ZÁ-Ú]',s)],26)
T=V[:30]+['Em trezentos metros, vire à direita, na '+r+'.' if k%2 else 'Vire à esquerda, na '+r+'.' for k,r in enumerate(R)]
T+=['Desculpa se eu passei essa impressão. Sou a Charlote, uma IA, e posso ser mais direta, falando só o essencial.','Hoje você fez 2 rotas, somando 4,9 km. Ao todo, são 4 rotas e 19,7 km.','A bateria da scooter está em 61%, com cerca de 30 km restantes.','São 18:25 e vai chover às 20h. Temperatura de 27 °C.','Oi! Pode falar.','Deixa eu ver.','Vamos lá! Siga em frente por 250 metros.','O limite aqui é 32 km/h.','Você gastou R$ 1,85 de energia neste mês.','Use o freio de trás e o da frente juntos, com suavidade.','Antes de virar, olhe no retrovisor e dê a seta.','Vire à direita na BR-376, com atenção.','A farmácia mais perto fica a 400 metros, na Rua XV de Novembro.','Cheguei! Obrigada por rodar comigo hoje.','Não entendi muito bem. Pode repetir, por favor?']
O=g.evaluate("(T)=>{return T.map(t=>clean(t))}",T) 
S=g.evaluate("([T,p])=>T.map(t=>nina27.sons(t,p))",[O,0])
json.dump([[a,b,c] for a,b,c in zip(T,O,S)],open('/tmp/tts/frases.json','w'),ensure_ascii=False); print(len(T)); 
for a,b,c in list(zip(T,O,S))[-15:]+list(zip(T,O,S))[30:36]: print(b,'|',c)
