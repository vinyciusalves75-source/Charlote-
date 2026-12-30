import dora,re,unicodedata,glob,json,collections,time
M=(('a^ɪ','I'),('a^ʊ','W'),('d^z','ʣ'),('d^ʒ','ʤ'),('e^ɪ','A'),('o^ʊ','O'),('ə^ʊ','Q'),('s^s','S'),('t^s','ʦ'),('t^ʃ','ʧ'),('ɔ^ɪ','Y'))
NFC=lambda s:unicodedata.normalize('NFC',s)
W=json.load(open('W.json')); c=collections.Counter()
for f in glob.glob('/tmp/nomes_t/v1/*.json'):
    d=json.load(open(f)); t=' '.join(d.get('c',[]))+' '+' '.join(str(r[0])+' '+str(r[3])+' '+str(r[5] if len(r)>5 else '') for r in d.get('r',[]))
    c.update(re.findall(r"[a-záàâãéêíóôõúüç]{2,}",NFC(t).lower()))
X=[w for w,n in c.items() if n>=2]; have=set(W); W+= [w for w in X if w not in have]; print('palavras',len(W),'dos nomes',len(X),flush=True)
def conv(p):
    p=unicodedata.normalize('NFD',p)
    for a,b in M: p=p.replace(a,b)
    return p.replace('^','').replace('-','')
t0=time.time(); D={}; ruim=0
for i in range(0,len(W),2000):
    P=dora.B.phonemize(['casa '+w+' casa.' for w in W[i:i+2000]],strip=True)
    for w,p in zip(W[i:i+2000],P):
        k=conv(p).split(' ')
        if len(k)==3: D[w]=k[1]
        else:
            q=conv(dora.B.phonemize([w],strip=True)[0]).strip(); D[w]=q.replace(' ','_'); ruim+=1
json.dump(D,open('D.json','w'),ensure_ascii=False); print(len(D),'ruins',ruim,'s %.0f'%(time.time()-t0)); print({w:D[w] for w in ('de','em','até','direita','vire','avenida','charlote','marialva','que','você','à','para','com','cardeais','sabiás','gava','o','a','e','é') if w in D})
