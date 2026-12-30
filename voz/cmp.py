import json,subprocess,random,re,sys,unicodedata
import dora
exec(re.search(r"^M=.*$",open('lex2.py').read(),re.M)[0]); exec(re.search(r"def conv.*?\n(?=t0)",open('lex2.py').read(),re.S)[0])
T=['Vamos lá! Siga em frente por duzentos e cinquenta metros.','Escolhi o caminho mais seguro. Vamos até Mercado Gava.','Em trezentos metros, vire à direita, na Avenida dos Cardeais.','Vire à esquerda, na Rua dos Sabiás.','Na rotatória, pegue a segunda saída.','Cuidado com o buraco. Desvie com calma.','Recalculando o caminho.','A bateria está em sessenta e um por cento.','Chegamos! O mercado fica à sua direita.','Pode falar, eu estou te ouvindo.','Hoje de tarde vai chover em Marialva.','Oi, tudo bem sim, obrigada por perguntar!','Você andou quatro quilômetros e novecentos metros hoje.','Se quiser, posso mostrar mais alguma coisa do seu histórico.','O que você quer fazer agora?','Continue em frente e mantenha-se à direita na bifurcação.','Tem um acidente logo à frente, vá devagar.','Quando chegar ao fim da rua, vire à esquerda.','Olha o buraco! Desvie com calma.','Faça o retorno quando for seguro.']
js=open('g2p.js').read()+"\nPR.t=require('fs').readFileSync('pronuncia.txt','utf8');const I=JSON.parse(require('fs').readFileSync(0));"
def node(code,inp): return json.loads(subprocess.run(['node','-e',js+code],input=json.dumps(inp),capture_output=True,text=True,check=True).stdout)
E=[conv(p).strip() for p in dora.B.phonemize(T,strip=True)]; G=node("console.log(JSON.stringify(I.map(sons27)))",T)
for t,e,g in zip(T,E,G):
    if e!=g: print(t,'\n  E',e,'\n  G',g)
D=json.load(open('D.json')); K=random.Random(1).sample([w for w in D if len(w)>3],3000); R=node("console.log(JSON.stringify(I.map(regra27)))",K); nd=lambda s:re.sub('[ˈˌ]','',s)
print('regra igual %.1f%%'%(sum(nd(D[k])==nd(r) for k,r in zip(K,R))/30),'acento certo %.1f%%'%(sum(re.sub('[^ˈ]*$','',D[k])[:0]==''and D[k][D[k].find('ˈ')+1:][:3]==r[r.find('ˈ')+1:][:3] for k,r in zip(K,R))/30)); n=0
for k,r in zip(K,R):
    if nd(D[k])!=nd(r) and n<28: n+=1; print(k,D[k],r,end=' | ')
