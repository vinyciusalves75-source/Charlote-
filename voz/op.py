from map import *; import sys
from scipy.signal import resample_poly
from fractions import Fraction
dora.ph=of
def diz(t,mix,up=1.0,sp=.98): # up = quanto mais jovem (sobe o tom e o corpo da voz juntos)
    o=[]
    for f in re.findall(r'[^.!?]+[.!?]+',t):
        x,r=dora.voz(f.strip(),mix,sp/up)[:2]; w=np.where(abs(x)>.012)[0]; x=x[max(0,w[0]-1400):w[-1]+1400].copy(); x[:480]*=np.linspace(0,1,480); x[-1200:]*=np.linspace(1,0,1200)
        if up!=1: k=Fraction(1/up).limit_denominator(60); x=resample_poly(x,k.numerator,k.denominator)
        o+=[x,np.zeros(int(.36*r),'float32')]
    return np.concatenate(o).astype('float32'),24000
T='Oi, tudo bem sim, obrigada por perguntar! Sou a Charlote, uma i á, e posso ser mais direta, falando só o essencial. O que você quer fazer agora?'
if __name__=='__main__':
    for n,m in (('bella',[(42,.55),(2,.45)]),('jess',[(42,.55),(4,.45)]),('heart',[(42,.55),(3,.45)]),('sky',[(42,.55),(10,.45)]),('aoede',[(42,.6),(1,.4)])):
        for up in (1.0,1.1):
            y,r=diz(T,m,up); print(n,up,'tom %d varia %d'%f0(y,r),'seg %.1f'%(len(y)/r),ouve(y,r),flush=True)
