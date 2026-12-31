import onnx,sys
from onnxconverter_common import float16
m=onnx.load('model.onnx'); m=float16.convert_float_to_float16(m,keep_io_types=True,disable_shape_infer=True,op_block_list=float16.DEFAULT_OP_BLOCK_LIST+['LSTM','RandomNormalLike','STFT','Range','Pow','ReduceSum','CumSum','Sin','Cos','Exp','Where']); onnx.save(m,'f16.onnx')
