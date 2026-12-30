package br.scooterslist.app;

import ai.onnxruntime.*;
import android.content.*;
import android.media.*;
import android.media.audiofx.*;
import android.os.*;
import java.io.*;
import java.nio.*;
import java.util.*;

/** Escuta o tempo todo e separa voz humana de carro, moto e vento. Só o trecho com voz segue para virar texto. */
class Ouvido {
  interface Out { void event(String name, Object data); }
  /** Recebe a fala enquanto ela acontece. fim(false) = era curta demais, pode esquecer. */
  interface Phrase { void begin(); void more(short[] w); void end(boolean keep); }
  static final int RATE = 16000, WIN = 512; // 32 ms
  private final Context c; private final Out out; private final Phrase phrase;
  private volatile boolean on; volatile boolean meter, fast; private volatile long muteTill; private Thread th;
  Ouvido(Context c, Out out, Phrase phrase) { this.c = c; this.out = out; this.phrase = phrase; }

  /** Rede neural pequena (Silero) que diz, a cada 32 ms, a chance de haver voz. */
  static class Net implements AutoCloseable {
    private final OrtEnvironment env = OrtEnvironment.getEnvironment(); private final OrtSession s; private float[][][] h = new float[2][1][64], k = new float[2][1][64];
    Net(Context c) throws IOException, OrtException {
      ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] t = new byte[65536];
      try (InputStream i = c.getAssets().open("voz.onnx")) { for (int n; (n = i.read(t)) > 0; ) b.write(t, 0, n); }
      OrtSession.SessionOptions o = new OrtSession.SessionOptions(); o.setIntraOpNumThreads(1); o.setInterOpNumThreads(1); s = env.createSession(b.toByteArray(), o);
    }
    void reset() { h = new float[2][1][64]; k = new float[2][1][64]; }
    float voice(short[] x, int at, float gain) throws OrtException {
      float[][] f = new float[1][WIN]; for (int i = 0; i < WIN; i++) f[0][i] = Math.max(-1, Math.min(1, x[at + i] / 32768f * gain));
      try (OnnxTensor a = OnnxTensor.createTensor(env, f); OnnxTensor b = OnnxTensor.createTensor(env, h); OnnxTensor d = OnnxTensor.createTensor(env, k); OrtSession.Result r = s.run(Map.of("x", a, "h", b, "c", d))) {
        float p = ((float[][]) r.get("prob").get().getValue())[0][0]; h = (float[][][]) r.get("new_h").get().getValue(); k = (float[][][]) r.get("new_c").get().getValue(); return p;
      }
    }
    @Override public void close() { try { s.close(); } catch (OrtException ignored) {} }
  }

  /** Aumenta sozinho a voz que chega baixa ou de longe, sem estourar a que chega forte. */
  static class Gain {
    private double env = 300;
    void up(short[] w) {
      double e = 0; for (short v : w) e += v * (double) v; e = Math.sqrt(e / w.length); env += (e - env) * (e > env ? .35 : .015);
      double g = Math.min(12, Math.max(1, 2600 / Math.max(env, 1))); if (g < 1.05) return; for (int i = 0; i < w.length; i++) w[i] = (short) (Math.tanh(w[i] / 32768.0 * g) * 32760);
    }
  }

  /** Junta as janelas com voz numa frase, com um pouco de som antes e depois. */
  static class Cutter {
    private final ArrayDeque<short[]> pre = new ArrayDeque<>(); private ByteArrayOutputStream buf; private int warm, quiet, voiced, len; final List<short[]> now = new ArrayList<>(); boolean live, ended, kept;
    void reset() { pre.clear(); buf = null; warm = quiet = voiced = len = 0; live = false; }
    boolean busy() { return buf != null; }
    private void add(short[] w) { now.add(w); ByteBuffer b = ByteBuffer.allocate(w.length * 2).order(ByteOrder.LITTLE_ENDIAN); for (short v : w) b.putShort(v); buf.write(b.array(), 0, w.length * 2); len++; }
    byte[] push(short[] w, float p) {
      now.clear(); ended = false;
      if (buf == null) {
        pre.add(w); if (pre.size() > 18) pre.poll();
        warm = p > 0.6f ? warm + 1 : Math.max(0, warm - 1);
        if (warm >= 3) { buf = new ByteArrayOutputStream(); live = true; voiced = warm; quiet = 0; len = 0; for (short[] q : pre) add(q); pre.clear(); }
        return null;
      }
      add(w); if (p > 0.5f) voiced++; quiet = p < 0.35f ? quiet + 1 : 0;
      // frase curta, como o nome dela, fecha mais rápido; frase comprida aguenta uma pausa para respirar
      if (quiet > (voiced < 32 ? 14 : 20) || len > 400) { byte[] r = voiced >= 7 ? buf.toByteArray() : null; reset(); ended = true; kept = r != null; return r; }
      return null;
    }
  }

  @SuppressWarnings("MissingPermission")
  synchronized boolean start() {
    if (on) return true;
    AudioRecord r; int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
    try { r = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, RATE)); } catch (RuntimeException e) { return false; }
    if (r.getState() != AudioRecord.STATE_INITIALIZED) { r.release(); return false; }
    try { r.startRecording(); } catch (IllegalStateException e) { r.release(); return false; }
    on = true; Thread me = new Thread(() -> loop(r), "ouvido"); th = me; me.start(); return true;
  }
  private void loop(AudioRecord r) {
    android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_AUDIO); Gain gain = new Gain();
    if (Build.VERSION.SDK_INT >= 29) try { r.setPreferredMicrophoneDirection(MicrophoneDirection.MIC_DIRECTION_TOWARDS_USER); r.setPreferredMicrophoneFieldDimension(0.4f); } catch (RuntimeException ignored) {}
    AudioEffect ns = null, ec = null; String fail = null;
    try { if (NoiseSuppressor.isAvailable()) { ns = NoiseSuppressor.create(r.getAudioSessionId()); if (ns != null) ns.setEnabled(true); } if (AcousticEchoCanceler.isAvailable()) { ec = AcousticEchoCanceler.create(r.getAudioSessionId()); if (ec != null) ec.setEnabled(true); } } catch (RuntimeException ignored) {}
    try (Net net = new Net(c)) {
      Cutter cut = new Cutter(); long shown = 0; boolean open = false; float top = 0; double loud = 0; int got = 0; ArrayDeque<Long> sent = new ArrayDeque<>();
      while (on && th == Thread.currentThread()) {
        if (SystemClock.elapsedRealtime() < muteTill) { // ela está falando: fecha o microfone, para o celular não baixar o som dela
          if (r.getRecordingState() == AudioRecord.RECORDSTATE_RECORDING) try { r.stop(); } catch (IllegalStateException ignored) {}
          if (open) { phrase.end(false); open = false; } cut.reset(); net.reset(); SystemClock.sleep(25); continue;
        }
        if (r.getRecordingState() != AudioRecord.RECORDSTATE_RECORDING) { try { r.startRecording(); } catch (IllegalStateException e) { fail = "mic"; break; } if (r.getRecordingState() != AudioRecord.RECORDSTATE_RECORDING) { fail = "mic"; break; } }
        short[] w = new short[WIN]; int n = 0; while (n < WIN) { int k = r.read(w, n, WIN - n); if (k <= 0) { fail = "mic"; break; } n += k; }
        if (fail != null) break;
        long now = SystemClock.elapsedRealtime();
        if (now < muteTill) { if (open) { phrase.end(false); open = false; } cut.reset(); net.reset(); continue; } // ela está falando: não escuta a própria voz
        double e = 0; for (short v : w) e += v * (double) v; e = Math.sqrt(e / WIN);
        gain.up(w); float p = net.voice(w, 0, 1); boolean was = cut.busy(); cut.push(w, p);
        if (!was && cut.busy()) { while (!sent.isEmpty() && now - sent.peek() > 60_000) sent.poll(); open = sent.size() < 24; if (open) { sent.add(now); phrase.begin(); } out.event("ouvVoz", true); }
        if (open) { for (short[] q : cut.now) phrase.more(q); if (cut.ended) { phrase.end(cut.kept); open = false; } }
        top = Math.max(top, p); loud = Math.max(loud, e); got++;
        if (meter && now - shown > 90) { shown = now; out.event("ouvLvl", "{\"v\":" + Math.min(100, Math.round(loud / 45)) + ",\"p\":" + Math.round(top * 100) + "}"); top = 0; loud = 0; }
      }
    } catch (IOException | OrtException | RuntimeException e) { fail = String.valueOf(e.getMessage()); }
    try { r.stop(); } catch (IllegalStateException ignored) {}
    if (ns != null) ns.release(); if (ec != null) ec.release(); r.release();
    if (th == Thread.currentThread()) { th = null; on = false; if (fail != null) out.event("ouvFim", org.json.JSONObject.quote(fail)); }
  }
  synchronized void stop() { on = false; Thread t = th; th = null; if (t != null && t != Thread.currentThread()) try { t.join(700); } catch (InterruptedException ignored) {} }
  boolean live() { return on; }
  void mute(long ms) { muteTill = ms <= 0 ? 0 : SystemClock.elapsedRealtime() + ms; }

  /** Conferência: quanto de voz ela acha num som gravado, sozinho e com barulho de motor e vento por cima. */
  static String probe(Context c, byte[] pcm, int rate) throws IOException, OrtException {
    ShortBuffer s = ByteBuffer.wrap(pcm).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer(); int n = (int) ((long) s.remaining() * RATE / rate); short[] v = new short[n]; double e = 0;
    for (int i = 0; i < n; i++) { v[i] = s.get((int) Math.min(s.remaining() - 1, (long) i * rate / RATE)); e += v[i] * (double) v[i]; } e = Math.sqrt(e / Math.max(1, n));
    Random q = new Random(3); short[] noise = new short[n], mix = new short[n]; double w1 = 0, ph = 0;
    for (int i = 0; i < n; i++) { double f = 95 * (1 + .4 * Math.sin(i / 17000.0)); ph += 2 * Math.PI * f / RATE; double m = 0; for (int k = 1; k < 13; k++) m += Math.sin(k * ph + k) / Math.pow(k, .8); w1 += .06 * (q.nextGaussian() - w1); noise[i] = (short) Math.max(-32000, Math.min(32000, (m * .45 + w1 * 4) * e * .5)); mix[i] = (short) Math.max(-32000, Math.min(32000, v[i] + noise[i])); }
    StringBuilder o = new StringBuilder("{");
    try (Net net = new Net(c)) { String[] nm = {"voz", "barulho", "junto"}; int j = 0; for (short[] x : new short[][]{v, noise, mix}) { net.reset(); int hit = 0, all = 0, ph2 = 0; Cutter cut = new Cutter(); for (int i = 0; i + WIN <= n; i += WIN) { float p = net.voice(x, i, 1); if (p > .6f) hit++; all++; if (cut.push(Arrays.copyOfRange(x, i, i + WIN), p) != null) ph2++; } for (int i = 0; i < 30; i++) if (cut.push(new short[WIN], 0) != null) ph2++; o.append(j > 0 ? "," : "").append('"').append(nm[j++]).append("\":[").append(all == 0 ? 0 : hit * 100 / all).append(',').append(ph2).append(']'); } }
    return o.append('}').toString();
  }
}
