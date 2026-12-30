import soundfile as sf,numpy as np,sherpa_onnx,difflib,re,unicodedata
from scipy.signal import lfilter,resample_poly
X,R=sf.read('b.wav',dtype='float32'); X=resample_poly(X,160,294); R=24000
seg=[(25.0,28.8,'em 300 metros vire a direita na avenida massuo yoshii'),(59.5,62.2,'vire a direita na avenida massuo yoshii'),(73.0,76.8,'em 300 metros vire a direita na avenida dos cardeais'),(118.3,120.9,'vire a direita na avenida dos cardeais'),(129.7,132.2,'siga em frente por 400 metros'),(142.9,146.9,'em 90 metros vire a direita na avenida pedro battaglini'),(150.1,153,'vire a direita na avenida pedro battaglini'),(161.1,163.9,'siga em frente por 350 metros'),(175.9,179.3,'em 300 metros vire a direita na rua dos sabias'),(234.8,237.1,'vire a direita na rua dos sabias')]
def bq(t,f,q=.707,g=0):
    A=10**(g/40); w=2*np.pi*f/R; c,s=np.cos(w),np.sin(w); al=s/2/q
    if t=='hp': b=[(1+c)/2,-(1+c),(1+c)/2]; a=[1+al,-2*c,1-al]
    if t=='pk': b=[1+al*A,-2*c,1-al*A]; a=[1+al/A,-2*c,1-al/A]
    if t=='hs':
        k=2*np.sqrt(A)*al; b=[A*((A+1)+(A-1)*c+k),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-k)]; a=[(A+1)-(A-1)*c+k,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-k]
    return np.array(b)/a[0],np.array(a)/a[0]
def comp(x,th,ratio,at,rel,mk=0):
    e=0; y=np.empty_like(x); ca,cr=np.exp(-1/(at*R)),np.exp(-1/(rel*R))
    for i,v in enumerate(np.abs(x)):
        c=ca if v>e else cr; e=c*e+(1-c)*v; d=20*np.log10(e+1e-9)-th; y[i]=x[i]*10**((-(d*(1-1/ratio)) if d>0 else 0)/20)
    return y*10**(mk/20)
def clara(x,p=(230,-6,10,9)):
    for f in (bq('hp',p[0]),bq('hp',p[0]),bq('pk',420,.9,p[1]),bq('pk',2900,.7,p[2]),bq('hs',4200,.7,p[3])): x=lfilter(*f,x)
    x=x/np.abs(x).max()*.7; x=comp(x,-24,3.5,.004,.09); x=x/np.abs(x).max()*1.6; return np.tanh(x)*.97
def norm(x): return x/np.abs(x).max()*.97
rng=np.random.default_rng(5); n=rng.standard_normal(R*12); F=np.fft.rfft(n); f=np.fft.rfftfreq(len(n),1/R); F*=1/np.maximum(f,40)**.75; wind=np.fft.irfft(F).astype('float32'); wind/=np.sqrt((wind**2).mean())
rec=sherpa_onnx.OfflineRecognizer.from_whisper('wh/small-encoder.onnx','wh/small-decoder.onnx','wh/small-tokens.txt',language='pt',task='transcribe',num_threads=2)
def tr(x):
    s=rec.create_stream(); s.accept_waveform(R,np.concatenate([np.zeros(R//4),x,np.zeros(R//4)]).astype('float32')); rec.decode_stream(s); t=unicodedata.normalize('NFD',s.result.text.lower()); t=''.join(c for c in t if not unicodedata.combining(c)); return re.sub(r'[^a-z0-9 ]',' ',t).split()
def score(ref,h): a=ref.split(); return sum(b.size for b in difflib.SequenceMatcher(None,a,h).get_matching_blocks())/len(a)
if __name__=='__main__':
    V={'hoje':norm,'clara':clara,'clara forte':lambda x:clara(x,(280,-8,13,12))}
    for noise in (.12,.25,.4,.6):
        for k,fn in V.items():
            s=[]
            for a,b,ref in seg:
                y=fn(X[int(a*R):int(b*R)].astype('float64')); s.append(score(ref,tr((y+wind[:len(y)]*noise)*.6)))
            print(f'barulho {noise} | {k:12} | palavras certas {np.mean(s)*100:.0f}%',flush=True)
    for k,fn in V.items():
        y=np.concatenate([fn(X[int(a*R):int(b*R)].astype('float64')) for a,b,_ in seg]); sf.write('voz_'+k.replace(' ','_')+'.wav',y,R)
        F=abs(np.fft.rfft(y))**2; f=np.fft.rfftfreq(len(y),1/R); T=F.sum(); print(k,'rms',round(20*np.log10(np.sqrt((y**2).mean())),1),[round(10*np.log10(F[(f>=l)&(f<h)].sum()/T),1) for l,h in ((0,300),(300,1000),(1000,3000),(3000,6000),(6000,10000))])
