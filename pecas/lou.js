// voz forte e clara: corta o grave que some no vento, realça a fala, nivela e segura o pico para não chiar
// caixa de som da scooter: sem exagerar no agudo nem espremer o som, que é o que dava chiado
const chainBt = (ctx, src, out, lv) => {
  const f = (t, hz, q, g) => { const b = ctx.createBiquadFilter(); b.type = t; b.frequency.value = hz; if (q) b.Q.value = q; if (g) b.gain.value = g; return b; }, comp = (th, k, r, a, rel) => { const c = ctx.createDynamicsCompressor(); c.threshold.value = th; c.knee.value = k; c.ratio.value = r; c.attack.value = a; c.release.value = rel; return c; }, gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const mk = [1, 1.35, 1.65][lv], hi = [2.5, 4, 5][lv];
  const L = [f('highpass', 190, 0.7), f('peaking', 340, 0.9, -2.5), f('peaking', 2500, 0.8, hi), f('lowpass', 7000, 0.6), f('peaking', 7800, 1.2, -4), comp(-24, 18, 3, 0.006, 0.2), gain(mk), comp(-3, 1, 20, 0.002, 0.12), gain(0.92)]; let p = src; for (const x of L) { p.connect(x); p = x; } p.connect(out);
};
const voiceChain = (ctx, src, out, lv, bt) => {
  if (bt) return chainBt(ctx, src, out, lv);
  const f = (t, hz, q, g) => { const b = ctx.createBiquadFilter(); b.type = t; b.frequency.value = hz; if (q) b.Q.value = q; if (g) b.gain.value = g; return b; }, comp = (th, k, r, a, rel) => { const c = ctx.createDynamicsCompressor(); c.threshold.value = th; c.knee.value = k; c.ratio.value = r; c.attack.value = a; c.release.value = rel; return c; }, gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const [pre, mk, hi] = [[1, 1.5, 3], [1.5, 2.2, 5], [2.2, 2.9, 6]][lv];
  const sh = ctx.createWaveShaper(), n = 2049, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / 1024 - 1, a = Math.abs(x); cv[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.37 * Math.tanh((a - 0.6) / 0.37)); } sh.curve = cv;
  const L = [f('highpass', 160, 0.7), f('peaking', 320, 0.9, -2.5), f('peaking', 2900, 0.8, hi), f('highshelf', 6500, 0, 2), gain(pre), comp(-30, 14, 5, 0.003, 0.14), gain(mk), comp(-5, 2, 20, 0.001, 0.07), sh]; let p = src; for (const x of L) { p.connect(x); p = x; } p.connect(out);
};
