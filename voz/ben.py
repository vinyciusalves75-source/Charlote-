import onnxruntime as o,numpy as np,time,sys,json,collections
import re
tk={}
for l in open('ki/kokoro-int8-multi-lang-v1_0/tokens.txt',encoding='utf8'): l=l.rstrip('\n'); a,b=l.rsplit(' ',1); tk[a if a else ' ']=int(b)
ST=np.fromfile('mel.bin','<f4').reshape(510,256); P='ˈAŋ trˌezˈAŋtʊz mˈɛtrʊs, vˈiɾi ˌaː ʤˌiɾˈAtæ, na ˌavenˈidæ brazˈiʊ.'; ids=[tk[c] for c in P]
F={'tokens':np.array([[0]+ids+[0]],'int64'),'style':ST[len(ids)][None],'speed':np.array([.916],'float32')}
def ben(f,prof=False):
    so=o.SessionOptions(); so.intra_op_num_threads=2; so.enable_profiling=prof; t=time.time(); s=o.InferenceSession(f,so,providers=['CPUExecutionProvider']); l=time.time()-t; s.run(None,F); t=time.time()
    for _ in range(3): x=s.run(None,F)[0]
    d=(time.time()-t)/3; import resource; print(f[-40:],'carrega %.1f'%l,'s %.2f'%d,'áudio %.1f'%(x.size/24000),'rtf %.2f'%(d/(x.size/24000)),'mem %d'%(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024),flush=True)
    if prof:
        c=collections.Counter()
        for e in json.load(open(s.end_profiling())):
            if e.get('cat')=='Node' and e['name'].endswith('kernel_time'): c[e['args']['op_name']]+=e['dur']
        T=sum(c.values()); print([(k,'%.0f%%'%(v*100/T)) for k,v in c.most_common(9)])
    return x
if __name__=='__main__':
    for f in sys.argv[1:]: ben(f,True)
