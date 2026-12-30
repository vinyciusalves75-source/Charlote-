import dora,re,unicodedata,json,collections,wordfreq
exec(re.search(r"^M=.*$",open('lex2.py').read(),re.M)[0]); exec(re.search(r"def conv.*?\n(?=t0)",open('lex2.py').read(),re.S)[0])
D=json.load(open('D.json')); W=list(D); sem=lambda s:''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn' or c=='\u0327').encode() .decode()
sa=lambda s:unicodedata.normalize('NFC',sem(s)); fr=lambda w:wordfreq.word_frequency(w,'pt',wordlist='large')
ac=collections.defaultdict(list)
for w in W:
    k=sa(w)
    if k!=w: ac[k].append(w)
R={}
for w in W:
    if sa(w)!=w or len(w)<4: continue
    v=max(ac.get(w,[]),key=fr,default=None)
    if v and fr(v)>3*fr(w) and fr(v)>0: R[w]=v; continue
    if v and w.endswith('io') and fr(v)>.12*fr(w): R[w]=v; continue
    if fr(w)<6e-7:
        if re.search(r'[a-z](as|ac|ic|el|ul|or|en|on|an|ar|er|ir|ur|at|ot|it|ut|id|od|ed|ig|eg|og|al|il|ol|av|ov|us|is|os|ec|oc|uc|et)io$',w): R[w]=w[:-4]+{'a':'á','e':'é','i':'í','o':'ó','u':'ú'}.get(w[-4],w[-4])+w[-3:]
        elif w.endswith('opolis'): R[w]=w[:-6]+'ópolis'
print(len(R),[(k,R[k]) for k in ('farmacia','higienopolis','protasio','ignacio','aloysio','esta','pais','maria','rio','secretaria','antonio','sabia','avo','historia','policia','ate','voce','nao','joao','sao','cafe') if k in R],[k for k in ('esta','pais','maria','secretaria','sabia') if k not in R])
K=list(R); P=dora.B.phonemize(['casa '+R[k]+' casa.' for k in K],strip=True)
for k,p in zip(K,P):
    q=conv(p).split(' '); 
    if len(q)==3: D[k]=q[1]
L={'scooter':'skˈuteɾ','scooters':'skˈuteɾs','scooterista':'skˌuteɾˈistæ','charlotte':D['charlote'],'app':'ˈɛpy','apps':'ˈɛpys','on':'ˈoŋ','off':'ˈɔfy','wifi':'wˌIfˈI','bluetooth':'blˌutˈufy','whatsapp':'wˌoʦˈapy','google':'ɡˈuɡoʊ','online':'oŋlˈIŋ','offline':'ɔflˈIŋ','shopping':'ʃˈɔpiŋ','spotify':'spˈɔtifI','youtube':'iutˈuby','gps':'ʒˌe pˌe ˈɛsy','ia':'ˌi ˈa','oi':'ˈoɪ','supermercado':D['supermercado'],'sos':'ˌɛsy ˌɔ ˈɛsy','cep':'sˈɛpy','xv':'kˈiŋzy','smart':'smˈaɾəʧ','fit':'fˈiʧ','center':'sˈAŋteɾ','motel':D['motel'],'mel':D['mel']}
D.update(L); toks=set(dora.tk); bad=[w for w,p in D.items() if set(p)-toks]; print('fora do conjunto',len(bad),[(w,D[w]) for w in bad[:5]])
esq=[w for w in D if 'aɡˈudʊ' in D[w] and 'agud' not in w or 'sˌirkũ' in D[w] or re.search('ˌakˈAŋtʊ',D[w]) and 'acento' not in w or '_' in D[w]]; print('esquisitas',len(esq),[(w,D[w]) for w in esq[:20]])
for w in esq:
    if w not in L: D.pop(w)
long=[w for w in D if len(D[w])>2.6*len(w)+4]; long=[w for w in long if re.search('[aeiouáéíóúâêôãõ]',w)]; print('compridas com vogal',len(long),[(w,D[w]) for w in long[:40]]); print({w:D.get(w) for w in ('ignacio','aloysio','antonio','desafio','navio','comercio','inicio','vazio','sergio','mario','emidio','tio','frio','envio')})
open('pronuncia.txt','w').write('\n'+''.join(f'{w}\t{p}\n' for w,p in D.items() if p)); print(len(D))
