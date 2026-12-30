import numpy as np,onnxruntime as o,soundfile as sf,re,sys
import espeakng_loader; from phonemizer.backend.espeak.wrapper import EspeakWrapper; from phonemizer.backend import EspeakBackend
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
B=EspeakBackend('pt-br',preserve_punctuation=True,with_stress=True,tie='^')
K='x_kokoro-multi-lang-v1_0/'; tk={}
for l in open(K+'tokens.txt',encoding='utf8'): l=l.rstrip('\n'); a,b=l.rsplit(' ',1); tk[a if a else ' ']=int(b)
V=np.fromfile(K+'voices.bin','<f4').reshape(-1,510,1,256); S=o.InferenceSession(K+'model.onnx'); I=[i.name for i in S.get_inputs()]
def ph(t):
    p=B.phonemize([t],strip=True)[0]
    for a,b in (('d^ʒ','ʤ'),('t^ʃ','ʧ'),('^',''),('ẽ','eŋ' if 0 else 'e'),('ʲ','j')): p=p.replace(a,b)
    return p
def voz(t,mix,speed=1.0):
    p=ph(t); ids=[tk[c] for c in p if c in tk][:508]; miss={c for c in p if c not in tk}; st=sum(w*V[i][len(ids)] for i,w in mix)
    f={I[0]:np.array([[0]+ids+[0]],'int64'),I[1]:st.astype('float32'),I[2]:np.array([speed],'float32')}; return S.run(None,f)[0].ravel(),24000,p,miss
if __name__=='__main__':
    print(I,V.shape); x,r,p,m=voz('Em trezentos metros, vire à direita, na Avenida dos Cardeais.',[(42,1)]); print(p,m,len(x)/r); sf.write('k.wav',x,r)
