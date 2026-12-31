"""Só as convoluções em 16 bits: é onde a voz gasta 82% do tempo."""
import sys,numpy as np,onnx
from onnx import numpy_helper as nh,helper as h,TensorProto as T
m=onnx.load('model.onnx'); g=m.graph; I={t.name:t for t in g.initializer}; out=[]; add=[]; seen=set(); casts={}; n16=0
for k,n in enumerate(g.node):
    if n.op_type in ('Conv',) and all(i in I for i in n.input[1:]):
        x=n.input[0]
        if x not in casts: casts[x]=x+'_h'; out.append(h.make_node('Cast',[x],[x+'_h'],to=T.FLOAT16))
        n.input[0]=x+'_h'
        for j in range(1,len(n.input)):
            w=n.input[j]
            if w not in seen: seen.add(w); add.append(nh.from_array(nh.to_array(I[w]).astype(np.float16),w+'_h'))
            n.input[j]=w+'_h'
        o=n.output[0]; n.output[0]=o+'_h0'; out.append(n); out.append(h.make_node('Cast',[o+'_h0'],[o],to=T.FLOAT)); n16+=1
    else: out.append(n)
g.initializer.extend(add); used={i for n in out for i in n.input}; keep=[t for t in g.initializer if t.name in used]; del g.initializer[:]; g.initializer.extend(keep); del g.node[:]; g.node.extend(out); onnx.save(m,'f16.onnx'); print('conv em 16 bits',n16)
