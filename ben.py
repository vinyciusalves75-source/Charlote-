import onnxruntime as o,numpy as np,time,sys,json,collections,os
tk={}
for l in open('sons.txt',encoding='utf8'): l=l.rstrip('\n'); a,b=l.rsplit(' ',1); tk[a if a else ' ']=int(b)
ST=np.fromfile('mel.bin','<f4').reshape(510,256); P='ˈAŋ trˌezˈAŋtʊz mˈɛtrʊs, vˈiɾi ˌaː ʤˌiɾˈAtæ, na ˌavenˈidæ brazˈiʊ.'; ids=[tk[c] for c in P if c in tk]
F={'tokens':np.array([[0]+ids+[0]],'int64'),'style':ST[len(ids)][None],'speed':np.array([.916],'float32')}
f,n,ep,prof=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4]=='p'
so=o.SessionOptions(); so.intra_op_num_threads=n; so.enable_profiling=prof; so.enable_cpu_mem_arena=False; so.add_session_config_entry('session.use_device_allocator_for_initializers','1')
if ep=='fast': so.add_session_config_entry('mlas.enable_gemm_fastmath_arm64_bfloat16','1')
t=time.time(); s=o.InferenceSession(f,so,providers=['CPUExecutionProvider']); l=time.time()-t; s.run(None,F); t=time.time()
for _ in range(3): x=s.run(None,F)[0]
d=(time.time()-t)/3; print(o.__version__,f,'fios',n,ep,'carrega %.1f'%l,'s %.2f'%d,'audio %.1f'%(x.size/24000),'rtf %.2f'%(d/(x.size/24000)),'pico %.2f'%abs(x).max(),flush=True)
if prof:
    c=collections.Counter()
    for e in json.load(open(s.end_profiling())):
        if e.get('cat')=='Node' and e['name'].endswith('kernel_time'): c[e['args']['op_name']]+=e['dur']
    T=sum(c.values()); print([(k,'%.0f%%'%(v*100/T)) for k,v in c.most_common(9)])
