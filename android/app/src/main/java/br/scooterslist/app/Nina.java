package br.scooterslist.app;

import ai.onnxruntime.*;
import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.os.SystemClock;
import android.util.Base64;
import java.io.*;
import java.nio.*;
import java.nio.channels.FileChannel;
import java.text.Normalizer;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import org.json.*;

/** A voz da Charlote, feita no próprio celular (Supertonic 3, da Supertone Inc.). Usa vários núcleos e atende primeiro o que é para falar agora. */
class Nina {
  interface Out { void event(String name, Object data); }
  static final int RATE = 44100, HOP = 3072, DIM = 144;
  private final Context c; private final Out out; private final AtomicLong seq = new AtomicLong();
  private volatile OrtSession dur, text, som, voz; private OrtEnvironment env; private float[] ttl, dp; private int[] letters; private Thread th; private volatile boolean dead;
  private final PriorityBlockingQueue<Job> q = new PriorityBlockingQueue<>();
  static final class Job implements Comparable<Job> { final int id, steps, late; final String t; final float speed; final long n; Job(int id, String t, float speed, int steps, int late, long n) { this.id = id; this.t = t; this.speed = speed; this.steps = steps; this.late = late; this.n = n; } @Override public int compareTo(Job o) { return late != o.late ? Integer.compare(late, o.late) : Long.compare(n, o.n); } }
  Nina(Context c, Out out) { this.c = c.getApplicationContext(); this.out = out; }

  synchronized void start() { if (th != null) return; dead = false; th = new Thread(this::loop, "nina"); th.start(); }
  void say(int id, String t, float speed, int steps, boolean later) { start(); q.add(new Job(id, t, speed, steps, later ? 1 : 0, seq.incrementAndGet())); }
  /** Esquece o que estava só sendo adiantado. */
  void forget() { q.removeIf(j -> j.late == 1); }
  synchronized void close() { dead = true; if (th != null) th.interrupt(); th = null; }

  private ByteBuffer map(String f) throws IOException {
    try (AssetFileDescriptor a = c.getAssets().openFd("www/voz/" + f); FileInputStream i = new FileInputStream(a.getFileDescriptor())) { return i.getChannel().map(FileChannel.MapMode.READ_ONLY, a.getStartOffset(), a.getLength()); }
    catch (FileNotFoundException e) { // guardado comprimido: lê inteiro
      try (InputStream i = c.getAssets().open("www/voz/" + f)) { ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] t = new byte[1 << 16]; for (int n; (n = i.read(t)) > 0; ) b.write(t, 0, n); ByteBuffer d = ByteBuffer.allocateDirect(b.size()).order(ByteOrder.nativeOrder()); d.put(b.toByteArray()); d.flip(); return d; }
    }
  }
  private void load() throws IOException, OrtException {
    env = OrtEnvironment.getEnvironment(); int cores = Runtime.getRuntime().availableProcessors();
    ByteBuffer v = map("nina.bin").order(ByteOrder.LITTLE_ENDIAN); ttl = new float[12800]; dp = new float[128]; FloatBuffer fb = v.asFloatBuffer(); fb.get(ttl); fb.get(dp);
    IntBuffer ib = map("letras.bin").order(ByteOrder.LITTLE_ENDIAN).asIntBuffer(); letters = new int[ib.remaining()]; ib.get(letters);
    OrtSession.SessionOptions o = new OrtSession.SessionOptions(); o.setIntraOpNumThreads(Math.max(2, Math.min(4, cores / 2))); o.setInterOpNumThreads(1); o.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT);
    dur = env.createSession(map("duracao.onnx"), o); text = env.createSession(map("texto.onnx"), o); som = env.createSession(map("som.onnx"), o); voz = env.createSession(map("voz.onnx"), o);
  }
  private void loop() {
    android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_DISPLAY); long t0 = SystemClock.elapsedRealtime();
    try { load(); make("Oi.", 1, 2); out.event("ninaOk", String.valueOf(SystemClock.elapsedRealtime() - t0)); }
    catch (IOException | OrtException | RuntimeException | OutOfMemoryError e) { dead = true; out.event("ninaNao", JSONObject.quote(String.valueOf(e))); return; }
    while (!dead) {
      Job j; try { j = q.take(); } catch (InterruptedException e) { break; } long a = SystemClock.elapsedRealtime();
      try { byte[] w = wav(make(j.t, j.speed, j.steps)); out.event("nina", new JSONObject().put("id", j.id).put("ms", SystemClock.elapsedRealtime() - a).put("wav", Base64.encodeToString(w, Base64.NO_WRAP))); }
      catch (OrtException | JSONException | RuntimeException | OutOfMemoryError e) { try { out.event("nina", new JSONObject().put("id", j.id).put("erro", String.valueOf(e))); } catch (JSONException ignored) {} }
    }
    try { for (OrtSession s : new OrtSession[] {dur, text, som, voz}) if (s != null) s.close(); } catch (OrtException ignored) {}
  }

  static String prep(String t) {
    t = Normalizer.normalize(t, Normalizer.Form.NFKD).replaceAll("[\u2013\u2014\u2011]", "-").replaceAll("[\u201C\u201D]", "\"").replaceAll("[\u2018\u2019\u00B4`]", "'").replaceAll("[\\[\\]|/#_\\\\<>]", " ").replaceAll(" ([,.!?;:])", "$1").replaceAll("\\s+", " ").trim();
    if (!t.matches("(?s).*[.!?;:,'\")}\u2026]")) t += "."; return "<pt>" + t + "</pt>";
  }
  private float[] make(String raw, float speed, int steps) throws OrtException {
    String t = prep(raw); int n = t.length(); long[] ids = new long[n]; for (int i = 0; i < n; i++) { int ch = t.charAt(i); ids[i] = ch < letters.length ? letters[ch] : -1; }
    float[] one = new float[n]; Arrays.fill(one, 1); long[] sn = {1, n}, sm = {1, 1, n};
    try (OnnxTensor I = OnnxTensor.createTensor(env, LongBuffer.wrap(ids), sn); OnnxTensor M = OnnxTensor.createTensor(env, FloatBuffer.wrap(one), sm); OnnxTensor D = OnnxTensor.createTensor(env, FloatBuffer.wrap(dp), new long[] {1, 8, 16}); OnnxTensor T = OnnxTensor.createTensor(env, FloatBuffer.wrap(ttl), new long[] {1, 50, 256})) {
      float sec; try (OrtSession.Result r = dur.run(Map.of("text_ids", I, "style_dp", D, "text_mask", M))) { sec = ((OnnxTensor) r.get(0)).getFloatBuffer().get(0) / speed; }
      int len = (int) (sec * RATE), L = Math.max(1, (len + HOP - 1) / HOP); float[] x = new float[DIM * L], lm = new float[L]; Arrays.fill(lm, 1); Random rnd = new Random(raw.hashCode()); for (int i = 0; i < x.length; i++) x[i] = (float) rnd.nextGaussian();
      try (OrtSession.Result e = text.run(Map.of("text_ids", I, "style_ttl", T, "text_mask", M)); OnnxTensor K = OnnxTensor.createTensor(env, FloatBuffer.wrap(lm), new long[] {1, 1, L}); OnnxTensor S = OnnxTensor.createTensor(env, FloatBuffer.wrap(new float[] {steps}), new long[] {1})) {
        OnnxTensor emb = (OnnxTensor) e.get(0);
        for (int k = 0; k < steps; k++) try (OnnxTensor X = OnnxTensor.createTensor(env, FloatBuffer.wrap(x), new long[] {1, DIM, L}); OnnxTensor C = OnnxTensor.createTensor(env, FloatBuffer.wrap(new float[] {k}), new long[] {1}); OrtSession.Result r = som.run(Map.of("noisy_latent", X, "text_emb", emb, "style_ttl", T, "latent_mask", K, "text_mask", M, "current_step", C, "total_step", S))) { ((OnnxTensor) r.get(0)).getFloatBuffer().get(x); }
      }
      try (OnnxTensor X = OnnxTensor.createTensor(env, FloatBuffer.wrap(x), new long[] {1, DIM, L}); OrtSession.Result r = voz.run(Map.of("latent", X))) { FloatBuffer f = ((OnnxTensor) r.get(0)).getFloatBuffer(); float[] w = new float[Math.min(len, f.remaining())]; f.get(w); return w; }
    }
  }
  /** Tira o silêncio das pontas, nivela e devolve um WAV. */
  static byte[] wav(float[] w) {
    int a = 0, b = w.length - 1; while (a < b && Math.abs(w[a]) < .012f) a++; while (b > a && Math.abs(w[b]) < .012f) b--; a = Math.max(0, a - 900); b = Math.min(w.length, b + 4500); float top = .05f; for (int i = a; i < b; i++) top = Math.max(top, Math.abs(w[i]));
    ByteBuffer d = ByteBuffer.allocate((b - a) * 2).order(ByteOrder.LITTLE_ENDIAN); for (int i = a; i < b; i++) d.putShort((short) (Math.max(-1, Math.min(1, w[i] / top * .92f)) * 32767)); return Voz.wav(d.array(), RATE);
  }
}
