package br.scooterslist.app;

import android.content.*;
import android.media.*;
import android.os.*;
import android.speech.*;
import android.speech.tts.*;
import android.util.Base64;
import java.io.*;
import java.nio.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

/** Mensagem de áudio (gravar e transformar em texto) e medição das vozes do celular. */
class Voz {
  interface Out { void event(String name, Object data); }
  static final int RATE = 16000, MAX = 60;
  private final Context c; private final Out out; private final Handler ui = new Handler(Looper.getMainLooper());
  private volatile boolean on; private Thread th; private byte[] pcm = new byte[0];
  private SpeechRecognizer sr; private AudioFocusRequest focus;
  Voz(Context c, Out out) { this.c = c; this.out = out; }

  // ---- gravar ----
  @SuppressWarnings("MissingPermission")
  boolean start() {
    if (on) return true;
    int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
    AudioRecord r;
    try { r = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, RATE)); } catch (RuntimeException e) { return false; }
    if (r.getState() != AudioRecord.STATE_INITIALIZED) { r.release(); return false; }
    focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANT).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()).build();
    c.getSystemService(AudioManager.class).requestAudioFocus(focus);
    try { r.startRecording(); } catch (IllegalStateException e) { r.release(); free(); return false; }
    on = true;
    th = new Thread(() -> {
      ByteArrayOutputStream b = new ByteArrayOutputStream(); short[] s = new short[RATE / 12]; long last = 0;
      while (on && b.size() < RATE * 2 * MAX) {
        int n = r.read(s, 0, s.length); if (n <= 0) break;
        ByteBuffer bb = ByteBuffer.allocate(n * 2).order(ByteOrder.LITTLE_ENDIAN); double e = 0;
        for (int i = 0; i < n; i++) { bb.putShort(s[i]); e += s[i] * (double) s[i]; }
        b.write(bb.array(), 0, n * 2);
        if (SystemClock.uptimeMillis() - last > 75) { last = SystemClock.uptimeMillis(); out.event("lvl", Math.min(100, Math.round(Math.sqrt(e / n) / 45))); }
      }
      try { r.stop(); } catch (IllegalStateException ignored) {}
      r.release(); pcm = b.toByteArray();
      if (on) { on = false; out.event("recMax", true); }
    });
    th.start();
    return true;
  }
  private void free() { if (focus != null) { c.getSystemService(AudioManager.class).abandonAudioFocusRequest(focus); focus = null; } }
  /** Para e devolve {ms, wav}. */
  void stop(boolean keep) {
    on = false; Thread t = th; th = null;
    new Thread(() -> {
      try { if (t != null) t.join(1500); } catch (InterruptedException ignored) {}
      ui.post(this::free);
      if (!keep) { pcm = new byte[0]; return; }
      try { out.event("rec", new JSONObject().put("ms", pcm.length / (RATE * 2) * 1000L + pcm.length % (RATE * 2) * 1000L / (RATE * 2)).put("wav", Base64.encodeToString(wav(pcm, RATE), Base64.NO_WRAP))); } catch (JSONException ignored) {}
    }).start();
  }
  static byte[] wav(byte[] d, int rate) {
    ByteBuffer h = ByteBuffer.allocate(44 + d.length).order(ByteOrder.LITTLE_ENDIAN);
    h.put("RIFF".getBytes()).putInt(36 + d.length).put("WAVEfmt ".getBytes()).putInt(16).putShort((short) 1).putShort((short) 1).putInt(rate).putInt(rate * 2).putShort((short) 2).putShort((short) 16).put("data".getBytes()).putInt(d.length).put(d);
    return h.array();
  }

  // ---- transformar em texto ----
  void text(String lang) { text(pcm, RATE, lang, "txt"); }
  /** Fala uma frase para dentro de um arquivo: serve para conferir o ouvido sem usar o microfone. */
  void sample(java.util.function.BiConsumer<byte[], Integer> got) {
    new Thread(() -> {
      CountDownLatch up = new CountDownLatch(1), end = new CountDownLatch(1); File f = new File(c.getCacheDir(), "ouv.wav"); TextToSpeech t = new TextToSpeech(c, s -> up.countDown());
      try {
        up.await(15, TimeUnit.SECONDS); t.setLanguage(Locale.forLanguageTag("pt-BR"));
        t.setOnUtteranceProgressListener(new UtteranceProgressListener() { @Override public void onStart(String i) {} @Override public void onDone(String i) { end.countDown(); } @Override public void onError(String i) { end.countDown(); } });
        t.synthesizeToFile("Charlote, qual é a próxima curva?", new Bundle(), f, "ouv"); end.await(20, TimeUnit.SECONDS);
        byte[] w = java.nio.file.Files.readAllBytes(f.toPath()); got.accept(Arrays.copyOfRange(w, 44, w.length), ByteBuffer.wrap(w).order(ByteOrder.LITTLE_ENDIAN).getInt(24));
      } catch (InterruptedException | IOException | RuntimeException e) { got.accept(new byte[0], RATE); } finally { t.shutdown(); }
    }).start();
  }
  // ---- texto enquanto a pessoa fala: o áudio vai para o Android na hora, sem esperar a frase acabar ----
  private Live open, wait; private final Object lock = new Object();
  static final String[] KNOWN = {"Charlote", "Oi Charlote", "Charlote, me leva para", "Charlote, qual a próxima curva", "scooter", "Marialva", "Sarandi", "Maringá", "supermercado", "farmácia", "oficina", "pizzaria"};
  class Live {
    final LinkedBlockingQueue<byte[]> q = new LinkedBlockingQueue<>(); final byte[] end = new byte[0]; volatile boolean drop, done; SpeechRecognizer r; ParcelFileDescriptor[] p; final StringBuilder all = new StringBuilder(); String part = ""; final String lang, ev; long t0 = SystemClock.elapsedRealtime(), tEnd;
    Live(String lang, String ev) { this.lang = lang; this.ev = ev; }
    void more(short[] w) { if (done || drop) return; ByteBuffer b = ByteBuffer.allocate(w.length * 2).order(ByteOrder.LITTLE_ENDIAN); for (short v : w) b.putShort(v); q.add(b.array()); }
    void close(boolean keep) { tEnd = SystemClock.elapsedRealtime(); if (!keep) { drop = true; q.add(end); ui.post(() -> finish("")); return; } q.add(new byte[RATE / 2]); q.add(end); ui.postDelayed(() -> finish("tempo"), 6000); }
    void finish(String why) {
      if (done) return; done = true; String t = all.toString().trim(); if (t.isEmpty()) t = part.trim();
      if (!drop) try { out.event(ev, new JSONObject().put("ok", !t.isEmpty()).put("text", t).put("why", why).put("ms", tEnd > 0 ? SystemClock.elapsedRealtime() - tEnd : 0)); } catch (JSONException ignored) {}
      q.clear(); q.add(end); SpeechRecognizer x = r; r = null; if (x != null) try { x.destroy(); } catch (RuntimeException ignored) {} if (p != null) try { p[0].close(); } catch (IOException ignored) {}
      Live n; synchronized (lock) { if (open == this) open = null; n = open == null ? wait : null; if (n != null) { wait = null; open = n; } } if (n != null) n.go();
    }
    void go() {
      if (done) return; if (drop) { finish(""); return; } try { p = ParcelFileDescriptor.createPipe(); } catch (IOException e) { finish("pipe"); return; }
      SpeechRecognizer me = r = SpeechRecognizer.createSpeechRecognizer(c);
      me.setRecognitionListener(new RecognitionListener() {
        private String one(Bundle b) { ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); return l == null || l.isEmpty() || l.get(0) == null ? "" : l.get(0); }
        @Override public void onResults(Bundle b) { String t = one(b); if (!t.isEmpty()) all.append(' ').append(t); finish("ok"); }
        @Override public void onSegmentResults(Bundle b) { String t = one(b); if (!t.isEmpty()) { all.append(' ').append(t); part = ""; } }
        @Override public void onEndOfSegmentedSession() { finish("ok"); }
        @Override public void onError(int e) { finish("erro " + e); }
        @Override public void onPartialResults(Bundle b) { String t = one(b); if (!t.isEmpty() && !done) { part = t; out.event(ev + "Parte", JSONObject.quote((all + " " + t).trim())); } }
        @Override public void onReadyForSpeech(Bundle b) {} @Override public void onBeginningOfSpeech() {} @Override public void onRmsChanged(float v) {} @Override public void onBufferReceived(byte[] b) {} @Override public void onEndOfSpeech() {} @Override public void onEvent(int t, Bundle b) {}
      });
      me.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
          .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, p[0]).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, RATE)
          .putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_AUDIO_SOURCE).putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS, new ArrayList<>(Arrays.asList(KNOWN))));
      ParcelFileDescriptor w = p[1]; new Thread(() -> { try (OutputStream o = new ParcelFileDescriptor.AutoCloseOutputStream(w)) { for (;;) { byte[] b = q.take(); if (b == end) break; o.write(b); } } catch (IOException | InterruptedException ignored) {} }, "texto").start();
      ui.postDelayed(() -> finish("tempo"), 25000);
    }
  }
  /** Começa a transformar em texto uma fala que ainda está acontecendo. */
  Live live(String lang, String ev) {
    if (Build.VERSION.SDK_INT < 33) return null; Live l = new Live(lang, ev), old = null; boolean first; synchronized (lock) { first = open == null; if (first) open = l; else { old = wait; wait = l; } } if (old != null) { old.drop = true; old.done = true; } if (first) ui.post(l::go); return l;
  }
  void text(byte[] data, int rate, String lang, String ev) {
    if (Build.VERSION.SDK_INT < 33 || !SpeechRecognizer.isRecognitionAvailable(c)) { out.event(ev, "{\"ok\":false,\"why\":\"sem suporte\"}"); return; }
    ui.post(() -> {
      if (sr != null) sr.destroy();
      SpeechRecognizer me = sr = SpeechRecognizer.createSpeechRecognizer(c);
      ParcelFileDescriptor[] p;
      try { p = ParcelFileDescriptor.createPipe(); } catch (IOException e) { out.event(ev, "{\"ok\":false,\"why\":\"pipe\"}"); return; }
      StringBuilder all = new StringBuilder(); boolean[] done = {false};
      java.util.function.BiConsumer<Boolean, String> end = (ok, why) -> {
        if (done[0]) return; done[0] = true;
        String t = all.toString().trim();
        try { out.event(ev, new JSONObject().put("ok", ok || !t.isEmpty()).put("text", t).put("why", why)); } catch (JSONException ignored) {}
        ui.post(() -> { me.destroy(); if (sr == me) sr = null; try { p[0].close(); } catch (IOException ignored) {} });
      };
      ui.postDelayed(() -> end.accept(false, "tempo"), 20000);
      me.setRecognitionListener(new RecognitionListener() {
        private void add(Bundle b) { ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); if (l != null && !l.isEmpty() && !l.get(0).isEmpty()) all.append(' ').append(l.get(0)); }
        @Override public void onResults(Bundle b) { add(b); end.accept(true, "ok"); }
        @Override public void onSegmentResults(Bundle b) { add(b); }
        @Override public void onEndOfSegmentedSession() { end.accept(true, "ok"); }
        @Override public void onError(int e) { end.accept(e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT, "erro " + e); }
        @Override public void onReadyForSpeech(Bundle b) {} @Override public void onBeginningOfSpeech() {} @Override public void onRmsChanged(float v) {}
        @Override public void onBufferReceived(byte[] b) {} @Override public void onEndOfSpeech() {} @Override public void onPartialResults(Bundle b) {} @Override public void onEvent(int t, Bundle b) {}
      });
      me.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
          .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, p[0]).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT)
          .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, rate).putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_AUDIO_SOURCE));
      new Thread(() -> { try (OutputStream o = new ParcelFileDescriptor.AutoCloseOutputStream(p[1])) { o.write(data); o.write(new byte[rate]); } catch (IOException ignored) {} }).start();
    });
  }

  // ---- vozes: mede a altura de cada voz para achar as femininas, em qualquer celular ----
  private volatile boolean measuring;
  void measure(String lang, Runnable after) {
    if (measuring) return; measuring = true;
    new Thread(() -> {
      android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_BACKGROUND);
      SharedPreferences sp = c.getSharedPreferences("vozes", 0); SharedPreferences.Editor ed = sp.edit();
      CountDownLatch up = new CountDownLatch(1); int[] st = {-1};
      TextToSpeech t = new TextToSpeech(c, s -> { st[0] = s; up.countDown(); });
      try {
        up.await(15, TimeUnit.SECONDS);
        if (st[0] != TextToSpeech.SUCCESS) return;
        Map<String, CountDownLatch> wait = new ConcurrentHashMap<>(); Set<String> good = ConcurrentHashMap.newKeySet();
        t.setOnUtteranceProgressListener(new UtteranceProgressListener() {
          @Override public void onStart(String i) {} @Override public void onDone(String i) { good.add(i); wait.get(i).countDown(); } @Override public void onError(String i) { wait.get(i).countDown(); }
        });
        boolean pt = lang.startsWith("pt"); byte[] probe = null; int probeRate = 0;
        List<Voice> todo = new ArrayList<>(), later = new ArrayList<>(); boolean any = false;
        for (Voice v : t.getVoices()) if (v.getLocale().toLanguageTag().startsWith(lang)) { if (ready(v)) { any = true; todo.add(v); } else later.add(v); }
        if (!any) todo = later; // o Android baixa a voz quando ela é usada
        for (Voice v : todo) {
          if (sp.contains(v.getName())) continue;
          File f = new File(c.getCacheDir(), "voz.wav"); String id = v.getName(); wait.put(id, new CountDownLatch(1));
          t.setVoice(v);
          t.synthesizeToFile(pt ? "Oi, eu sou a Charlote. Vamos rodar juntas hoje?" : "Hi, I am Charlote. Shall we ride together today?", new Bundle(), f, id);
          final boolean came = wait.get(id).await(12, TimeUnit.SECONDS);
          if (!came || !good.contains(id)) { if (any && !v.isNetworkConnectionRequired()) ed.putFloat(id, 0); continue; }
          byte[] w = java.nio.file.Files.readAllBytes(f.toPath()); f.delete();
          if (w.length < 8000) continue;
          int rate = ByteBuffer.wrap(w).order(ByteOrder.LITTLE_ENDIAN).getInt(24);
          byte[] d = Arrays.copyOfRange(w, 44, w.length);
          ed.putFloat(id, (float) pitch(d, rate));
          if (probe == null) { probe = d; probeRate = rate; }
        }
        ed.apply();
        // confere uma vez se este celular transforma áudio gravado em texto, sem usar o microfone
        if (pt && probe != null && !sp.contains("texto13")) text(probe, probeRate, "pt-BR", "txtProbe");
      } catch (InterruptedException | IOException | RuntimeException ignored) {
      } finally { t.shutdown(); measuring = false; after.run(); }
    }).start();
  }
  static boolean ready(Voice v) { Set<String> f = v.getFeatures(); return f == null || !f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED); }
  float hz(String name) { return c.getSharedPreferences("vozes", 0).getFloat(name, -1); }
  /** Frequência mediana da voz (Hz), por autocorrelação. */
  static double pitch(byte[] d, int rate) {
    ShortBuffer s = ByteBuffer.wrap(d).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer(); int n = s.remaining(), w = rate / 20; List<Double> f = new ArrayList<>();
    for (int i = 0; i + w * 2 < n; i += w) {
      double e = 0; for (int k = 0; k < w; k++) e += s.get(i + k) * (double) s.get(i + k);
      if (Math.sqrt(e / w) < 500) continue;
      double[] v = new double[rate / 75 + 2]; double top = 0;
      for (int lag = rate / 420; lag <= rate / 75; lag++) {
        double x = 0, y = 0; for (int k = 0; k < w; k += 2) { x += s.get(i + k) * (double) s.get(i + k + lag); y += s.get(i + k + lag) * (double) s.get(i + k + lag); }
        v[lag] = x * 2 / Math.sqrt(e * y * 2 + 1); top = Math.max(top, v[lag]);
      }
      if (top < 0.6) continue;
      for (int lag = rate / 420; lag <= rate / 75; lag++) if (v[lag] > top * 0.92) { while (lag < rate / 75 && v[lag + 1] > v[lag]) lag++; f.add((double) rate / lag); break; }
    }
    if (f.isEmpty()) return 0; Collections.sort(f); return f.get(f.size() / 2);
  }
  void close() { on = false; if (sr != null) { sr.destroy(); sr = null; } free(); }
}
