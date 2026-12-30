// Voz da Charlote dentro do celular (Supertonic 3, Supertone Inc., licença OpenRAIL-M; onnxruntime-web, MIT). Roda numa linha separada para não travar a tela.
let S = null, T = null, IX = null, job = Promise.resolve(), F = {}; const bytes = async (f) => { const b = F[f]; delete F[f]; if (!b) throw new Error('falta ' + f); return new Uint8Array(b); };
async function load() {
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = { mjs: URL.createObjectURL(new Blob([await bytes('ort-wasm.js')], { type: 'text/javascript' })) }; ort.env.wasm.wasmBinary = (await bytes('ort-wasm.wasm')).buffer;
  const st = new Float32Array((await bytes('nina.bin')).buffer); T = { ttl: new ort.Tensor('float32', st.slice(0, 12800), [1, 50, 256]), dp: new ort.Tensor('float32', st.slice(12800, 12928), [1, 8, 16]) }; IX = new Int32Array((await bytes('letras.bin')).buffer);
  const o = { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableCpuMemArena: false }, s = {}; for (const k of ['duracao', 'texto', 'som', 'voz']) s[k] = await ort.InferenceSession.create(await bytes(k + '.onnx'), o); S = s;
}
const prep = (t) => { t = t.normalize('NFKD').replace(/[–—‑]/g, '-').replace(/[“”]/g, '"').replace(/[‘’´`]/g, "'").replace(/[\[\]|\/#→←_♥☆♡©\\]/g, ' ').replace(/ ([,.!?;:])/g, '$1').replace(/\s+/g, ' ').trim(); if (!/[.!?;:,'")\]}…]$/.test(t)) t += '.'; return '<pt>' + t + '</pt>'; };
async function say(text, speed, steps) {
  const t = prep(text), n = t.length, ids = new BigInt64Array(n); for (let i = 0; i < n; i++) { const c = t.charCodeAt(i); ids[i] = BigInt(c < IX.length ? IX[c] : -1); }
  const I = new ort.Tensor('int64', ids, [1, n]), M = new ort.Tensor('float32', new Float32Array(n).fill(1), [1, 1, n]);
  const d = (await S.duracao.run({ text_ids: I, style_dp: T.dp, text_mask: M })).duration.data[0] / speed, emb = (await S.texto.run({ text_ids: I, style_ttl: T.ttl, text_mask: M })).text_emb;
  const len = Math.floor(d * 44100), L = Math.floor((len + 3071) / 3072), N = 144 * L; let x = new Float32Array(N); for (let i = 0; i < N; i++) x[i] = Math.sqrt(-2 * Math.log(Math.max(1e-4, Math.random()))) * Math.cos(2 * Math.PI * Math.random());
  const LM = new ort.Tensor('float32', new Float32Array(L).fill(1), [1, 1, L]), tot = new ort.Tensor('float32', new Float32Array([steps]), [1]);
  for (let k = 0; k < steps; k++) x = (await S.som.run({ noisy_latent: new ort.Tensor('float32', x, [1, 144, L]), text_emb: emb, style_ttl: T.ttl, latent_mask: LM, text_mask: M, current_step: new ort.Tensor('float32', new Float32Array([k]), [1]), total_step: tot })).denoised_latent.data;
  const w = (await S.voz.run({ latent: new ort.Tensor('float32', x, [1, 144, L]) })).wav_tts.data; return w.subarray(0, Math.min(w.length, len));
}
// tira o silêncio das pontas, nivela e devolve um WAV
function wav(w) {
  let a = 0, b = w.length - 1, top = 0; while (a < b && Math.abs(w[a]) < 0.012) a++; while (b > a && Math.abs(w[b]) < 0.012) b--; a = Math.max(0, a - 1300); b = Math.min(w.length, b + 5000); for (let i = a; i < b; i++) top = Math.max(top, Math.abs(w[i])); const g = 0.92 / Math.max(top, 0.05), n = b - a, v = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 44100, true); v.setUint32(28, 88200, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, w[a + i] * g)) * 32767, true); return v.buffer;
}
onmessage = (e) => { if (e.data.files) F = e.data.files; const { id, text, speed = 1, steps = 8 } = e.data; job = job.then(async () => { const t0 = Date.now(); try { if (!S) { await load(); postMessage({ pronta: Date.now() - t0 }); } if (!text) return; const t1 = Date.now(), b = wav(await say(text, speed, steps)); postMessage({ id, wav: b, ms: Date.now() - t1 }, [b]); } catch (x) { postMessage({ id, erro: String(x && x.message || x) }); } }); };
