from fim import *; import time
from dora import re
def N2(t):
    t=unicodedata.normalize('NFD',t.lower()); return ''.join(c for c in t if c.isalnum() and not unicodedata.combining(c))
import unicodedata
L=json.load(open('frases.json')); E=[]; t0=time.time()
for a,b,c in L:
    x,r=mel(c); h=ouve(x,r); e=dist(N2(b),N2(h)); E.append(e)
    if e>.1: print('%.2f'%e,b,'=>',h,flush=True)
print('frases',len(L),'erro médio %.1f%%'%(np.mean(E)*100),'s %.0f'%(time.time()-t0))
