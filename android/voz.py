"""Prepara a voz da Charlote: guarda os pesos em 8 bits (arquivo pequeno), mas o celular os abre em 32 bits (conta rápida).
O modelo pronto em 8 bits do projeto original usa ConvInteger, que é cerca de 3 vezes mais lento no celular."""
import sys, numpy as np, onnx
from onnx import numpy_helper as nh, helper as h, TensorProto as T

m = onnx.load(sys.argv[1]); g = m.graph; use = {}
for n in g.node:
    for k, i in enumerate(n.input): use.setdefault(i, []).append((n.op_type, k))
new, keep, saved = [], [], 0
for t in g.initializer:
    u = use.get(t.name, [])
    if t.data_type != T.FLOAT or int(np.prod(t.dims)) < 20000 or len(t.dims) < 2 or not u: keep.append(t); continue
    w = nh.to_array(t); op, k = u[0]
    ax = {'Conv': 0, 'ConvTranspose': 1, 'LSTM': 1, 'Gather': 0}.get(op, w.ndim - 1)
    red = tuple(i for i in range(w.ndim) if i != ax); s = np.maximum(np.abs(w).max(axis=red, keepdims=True), 1e-9) / 127
    q = np.clip(np.round(w / s), -127, 127).astype(np.int8)
    keep += [nh.from_array(q, t.name + '_q'), nh.from_array(s.astype(np.float32), t.name + '_s')]
    new += [h.make_node('Cast', [t.name + '_q'], [t.name + '_f'], to=T.FLOAT), h.make_node('Mul', [t.name + '_f', t.name + '_s'], [t.name])]; saved += w.size
del g.initializer[:]; g.initializer.extend(keep); old = list(g.node); del g.node[:]; g.node.extend(new + old)
# as convoluções são 82% da conta: em 16 bits o celular novo faz quase o dobro por segundo e gasta menos bateria
done, c16, out = {}, {}, []
tem = {t.name for t in g.initializer}
for n in g.node:
    if n.op_type == 'Conv' and all(i in tem or i + '_q' in tem for i in n.input[1:]):
        for j, i in enumerate(list(n.input)):
            box = c16 if j == 0 else done
            if i not in box: box[i] = i + '_h'; out.append(h.make_node('Cast', [i], [i + '_h'], to=T.FLOAT16))
            n.input[j] = i + '_h'
        o = n.output[0]; n.output[0] = o + '_h0'; out += [n, h.make_node('Cast', [o + '_h0'], [o], to=T.FLOAT)]
    else: out.append(n)
del g.node[:]; g.node.extend(out)
onnx.save(m, sys.argv[2]); print('pesos em 8 bits:', len(new) // 2, 'números:', saved)
