package br.scooterslist.app;

import ai.onnxruntime.*;
import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.os.SystemClock;
import android.util.Base64;
import java.io.*;
import java.nio.*;
import java.nio.channels.FileChannel;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.*;
import org.json.*;

/** A voz da Charlote (Mel), feita no próprio celular com o modelo Kokoro (Apache 2.0). Recebe os sons já prontos e atende primeiro o que é para falar agora. */
class Nina {
  interface Out { void event(String name, Object data); }
  // o modelo faz 24000 por segundo; tocar a 25680 deixa a voz um pouco mais jovem
  static final int RAW = 24000, RATE = 25680; static final float YOUNG = RATE / (float) RAW;
  private final Context c; private final Out out; private final AtomicLong seq = new AtomicLong();
  private volatile OrtSession net; private OrtEnvironment env; private float[] style; private final Map<Character, Integer> sounds = new HashMap<>(); private Thread th; private volatile boolean dead;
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
    // celular com pouca memória: usa a voz do próprio aparelho, para o aplicativo não fechar
    android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo(); ((android.app.ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(mi); if (mi.totalMem < 1_800_000_000L || mi.availMem < 550_000_000L) throw new IOException("memória");
    FloatBuffer v = map("mel.bin").order(ByteOrder.LITTLE_ENDIAN).asFloatBuffer(); style = new float[v.remaining()]; v.get(style);
    try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getAssets().open("www/voz/sons.txt"), java.nio.charset.StandardCharsets.UTF_8))) { for (String l; (l = r.readLine()) != null; ) { int k = l.lastIndexOf(' '); if (k < 0) continue; String a = l.substring(0, k); sounds.put(a.isEmpty() ? ' ' : a.charAt(0), Integer.parseInt(l.substring(k + 1).trim())); } }
    OrtSession.SessionOptions o = new OrtSession.SessionOptions(); o.setIntraOpNumThreads(strong(cores)); o.addConfigEntry("session.force_spinning_stop", "1"); o.setInterOpNumThreads(1); o.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.ALL_OPT); o.setCPUArenaAllocator(mi.totalMem > 7_000_000_000L); o.addConfigEntry("session.use_device_allocator_for_initializers", "1");
    net = env.createSession(map("mel.onnx"), o);
  }
  /** Quantos núcleos fortes o celular tem: os fracos atrasariam os outros. */
  private static int strong(int cores) {
    long[] f = new long[cores]; long top = 0;
    for (int i = 0; i < cores; i++) try (BufferedReader r = new BufferedReader(new FileReader("/sys/devices/system/cpu/cpu" + i + "/cpufreq/cpuinfo_max_freq"))) { f[i] = Long.parseLong(r.readLine().trim()); top = Math.max(top, f[i]); } catch (IOException | RuntimeException ignored) {}
    if (top == 0) return Math.max(2, Math.min(4, cores / 2)); int n = 0; for (long x : f) if (x >= top * .72) n++; return Math.max(2, Math.min(6, Math.min(n, cores - 1)));
  }
  private void loop() {
    android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_URGENT_DISPLAY); long t0 = SystemClock.elapsedRealtime();
    try { load(); make("ˈoɪ!", 1); out.event("ninaOk", String.valueOf(SystemClock.elapsedRealtime() - t0)); }
    catch (IOException | OrtException | RuntimeException | OutOfMemoryError e) { dead = true; out.event("ninaNao", JSONObject.quote(String.valueOf(e))); return; }
    while (!dead) {
      Job j; try { j = q.take(); } catch (InterruptedException e) { break; } long a = SystemClock.elapsedRealtime();
      try { byte[] w = wav(make(j.t, j.speed)); out.event("nina", new JSONObject().put("id", j.id).put("ms", SystemClock.elapsedRealtime() - a).put("wav", Base64.encodeToString(w, Base64.NO_WRAP))); }
      catch (OrtException | JSONException | RuntimeException | OutOfMemoryError e) { try { out.event("nina", new JSONObject().put("id", j.id).put("erro", String.valueOf(e))); } catch (JSONException ignored) {} }
    }
    try { if (net != null) net.close(); } catch (OrtException ignored) {}
  }

  /** Uma frase por vez, com a respiração entre elas. */
  private float[] make(String t, float speed) throws OrtException {
    List<float[]> l = new ArrayList<>(); int n = 0; Matcher m = Pattern.compile("[^.!?…]+[.!?…]*").matcher(t);
    while (m.find()) { String p = m.group().trim(); while (!p.isEmpty()) { int cut = p.length(); if (cut > 330) { cut = p.lastIndexOf(' ', 330); if (cut < 1) cut = 330; } float[] w = trim(one(p.substring(0, cut), speed)); p = p.substring(cut).trim(); if (w.length < 400) continue; if (n > 0) { float[] z = new float[(int) (RATE * .34f)]; l.add(z); n += z.length; } l.add(w); n += w.length; } }
    float[] o = new float[n]; int k = 0; for (float[] w : l) { System.arraycopy(w, 0, o, k, w.length); k += w.length; } return o;
  }
  private float[] one(String t, float speed) throws OrtException {
    long[] ids = new long[t.length() + 2]; int n = 1; for (int i = 0; i < t.length(); i++) { Integer k = sounds.get(t.charAt(i)); if (k != null) ids[n++] = k; } if (n == 1) return new float[0]; ids = Arrays.copyOf(ids, n + 1);
    float[] st = Arrays.copyOfRange(style, Math.min(509, n - 1) * 256, Math.min(509, n - 1) * 256 + 256);
    try (OnnxTensor I = OnnxTensor.createTensor(env, LongBuffer.wrap(ids), new long[] {1, ids.length}); OnnxTensor S = OnnxTensor.createTensor(env, FloatBuffer.wrap(st), new long[] {1, 256}); OnnxTensor V = OnnxTensor.createTensor(env, FloatBuffer.wrap(new float[] {.98f / YOUNG * speed}), new long[] {1}); OrtSession.Result r = net.run(Map.of("tokens", I, "style", S, "speed", V))) { FloatBuffer f = ((OnnxTensor) r.get(0)).getFloatBuffer(); float[] w = new float[f.remaining()]; f.get(w); return w; }
  }
  /** Corta o silêncio das pontas e suaviza a entrada e a saída, para não estalar. */
  private static float[] trim(float[] w) {
    int a = 0, b = w.length - 1; while (a < b && Math.abs(w[a]) < .012f) a++; while (b > a && Math.abs(w[b]) < .012f) b--; if (b - a < 400) return new float[0]; a = Math.max(0, a - 1400); b = Math.min(w.length, b + 1400); float[] o = Arrays.copyOfRange(w, a, b);
    for (int i = 0; i < 480 && i < o.length; i++) o[i] *= i / 480f; for (int i = 0; i < 1200 && i < o.length; i++) o[o.length - 1 - i] *= i / 1200f; return o;
  }
  /** Nivela e devolve um WAV. */
  static byte[] wav(float[] w) {
    int a = 0, b = w.length; float top = .05f; for (int i = a; i < b; i++) top = Math.max(top, Math.abs(w[i]));
    ByteBuffer d = ByteBuffer.allocate((b - a) * 2).order(ByteOrder.LITTLE_ENDIAN); for (int i = a; i < b; i++) d.putShort((short) (Math.max(-1, Math.min(1, w[i] / top * .92f)) * 32767)); return Voz.wav(d.array(), RATE);
  }
}
