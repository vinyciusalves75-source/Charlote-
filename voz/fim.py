from pro import *; import json,subprocess
import onnxruntime as o
B=o.InferenceSession('ki/kokoro-int8-multi-lang-v1_0/model.int8.onnx'); ST=np.fromfile('mel.bin','<f4').reshape(510,256)
def mel(s_):
    out=[]
    for p in re.findall(r'[^.!?…]+[.!?…]*',s_):
        ids=[dora.tk[c] for c in p.strip() if c in dora.tk]
        if not ids: continue
        x=B.run(None,{'tokens':np.array([[0]+ids+[0]],'int64'),'style':ST[len(ids)][None],'speed':np.array([.98/1.07],'float32')})[0].ravel(); w=np.where(abs(x)>.012)[0]; x=x[max(0,w[0]-1400):w[-1]+1400].copy(); x[:480]*=np.linspace(0,1,480); x[-1200:]*=np.linspace(1,0,1200); out+=[x,np.zeros(8700,'float32')]
    return np.concatenate(out).astype('float32'),25680
