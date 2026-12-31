package br.scooterslist.app;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.hardware.biometrics.*;
import android.location.LocationManager;
import android.media.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.speech.*;
import android.speech.tts.*;
import android.view.*;
import android.webkit.*;
import androidx.webkit.WebViewAssetLoader;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.json.*;

public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/assets/www/index.html";
  private static final int FILES = 10, SAVE = 11, PERM = 20;
  WebView web;
  private Audio audio; private Ble ble; private TextToSpeech tts; private boolean ttsOk;
  private SpeechRecognizer sr; private ValueCallback<Uri[]> files; private String toSave;
  private AudioFocusRequest focus; private Voz voz; private Fone fone; private Ouvido ouvido; private Nina nina;
  private final HandlerThread falaT = new HandlerThread("fala"); private Handler fala; // o serviço de voz pode demorar: nunca usar na tela principal

  void event(String name, Object data) {
    String js = "window.__nat&&__nat(" + JSONObject.quote(name) + "," + data + ")";
    runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
  }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    // 60 quadros por segundo bastam para o mapa e poupam bateria nas telas de 120
    { android.view.WindowManager.LayoutParams lp = getWindow().getAttributes(); lp.preferredRefreshRate = 60f; getWindow().setAttributes(lp); }
    falaT.start(); fala = new Handler(falaT.getLooper());
    audio = new Audio(this);
    ble = new Ble(this, this::event);
    fone = new Fone(this, this::event, this::called, k -> audio.media(k, ""));
    voz = new Voz(this, (n, d) -> {
      if (n.equals("txtProbe")) getSharedPreferences("vozes", 0).edit().putBoolean("texto13", ((JSONObject) (d instanceof JSONObject ? d : new JSONObject())).optString("text").length() > 5).apply();
      event(n, d);
    });
    nina = new Nina(this, this::event);
    ouvido = new Ouvido(this, this::event, new Ouvido.Phrase() {
      private Voz.Live l;
      @Override public void begin() { l = voz.live("pt-BR", "ouv"); }
      @Override public void more(short[] w) { if (l != null) l.more(w); }
      @Override public void end(boolean keep) { if (l != null) l.close(keep); l = null; }
    });
    setVolumeControlStream(AudioManager.STREAM_MUSIC); // os botões de volume mexem na voz e na música
    focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
        .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANT).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()).build();
    web = new WebView(this);
    web.setBackgroundColor(0); // deixa ver o logo da abertura até a página aparecer
    web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    s.setUserAgentString(s.getUserAgentString() + " ScootersList/2.7");
    WebViewAssetLoader loader = new WebViewAssetLoader.Builder().addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return loader.shouldInterceptRequest(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        external(r.getUrl()); return true;
      }
      // só nos testes: o Android simulado não tem placa de vídeo para os efeitos
      @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap i) {
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) v.evaluateJavascript("(function f(){if(!document.documentElement)return setTimeout(f,50);const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;filter:none!important;backdrop-filter:none!important;box-shadow:none!important}';document.documentElement.append(s)})()", null);
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (files != null) files.onReceiveValue(null);
        files = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
        String[] t = p.getAcceptTypes();
        i.setType(t.length > 0 && t[0].contains("/") ? t[0] : "*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        try { startActivityForResult(i, FILES); } catch (ActivityNotFoundException e) { files = null; return false; }
        return true;
      }
      // a câmera só abre para a própria página do app, para a foto de um perigo na pista
      @Override public void onPermissionRequest(PermissionRequest r) {
        runOnUiThread(() -> { if (HOST.equals(r.getOrigin().getHost()) && has(Manifest.permission.CAMERA) && Arrays.equals(r.getResources(), new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE})) r.grant(r.getResources()); else r.deny(); });
      }
    });
    web.addJavascriptInterface(new Bridge(), "ScootersNative");
    TrackService.sink = j -> event("loc", j);
    aviso(getIntent()); byVoice(getIntent());
    web.loadUrl(HOME);
  }

  /** O botão do fone, ou o comando de voz do Android, chamou a Charlote. */
  private volatile boolean calling;
  private void called() { calling = true; event("call", true); }
  private boolean byVoice(Intent i) {
    String a = i == null ? null : i.getAction();
    if (!Intent.ACTION_VOICE_COMMAND.equals(a) && !Intent.ACTION_ASSIST.equals(a) && !"android.speech.action.VOICE_SEARCH_HANDS_FREE".equals(a)) return false;
    i.setAction(Intent.ACTION_MAIN);
    if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); } // celular no bolso
    called(); return true;
  }
  /** Tecla do fone com fio: vem direto para a tela aberta. Com música tocando, continua sendo da música. */
  @Override public boolean dispatchKeyEvent(android.view.KeyEvent k) { return !fone.music() && fone.key(k) || super.dispatchKeyEvent(k); }
  private volatile String notice = "";
  private void aviso(Intent i) {
    String k = i == null ? null : i.getStringExtra("aviso");
    if (k == null) return;
    i.removeExtra("aviso"); notice = k; Avisos.clear(this); event("notice", true);
  }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); aviso(i); byVoice(i); }

  private void external(Uri u) {
    String k = u.getScheme();
    if (!Arrays.asList("https", "http", "tel", "geo", "market", "mailto", "sms").contains(k)) return;
    try { startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException ignored) {}
  }
  private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
  private void open(Intent i) { try { startActivity(i); } catch (ActivityNotFoundException e) { startActivity(new Intent(Settings.ACTION_SETTINGS)); } }

  @Override protected void onStart() { super.onStart(); TrackService.visible = true; Avisos.open = true; fone.visible(true); }
  @Override protected void onStop() { TrackService.visible = false; fone.visible(false); if (Build.VERSION.SDK_INT >= 27) setShowWhenLocked(false); Avisos.open = false; Avisos.ensure(this); super.onStop(); }
  @Override protected void onDestroy() {
    TrackService.sink = null; TrackService.visible = false; Avisos.open = false; TrackService.nav = false;
    ble.scan(false); ble.close(); audio.close(); ouvido.stop(); voz.close(); fone.shut();
    if (sr != null) sr.destroy();
    nina.close();
    fala.post(() -> { if (tts != null) tts.shutdown(); try { if (boost != null) boost.release(); } catch (RuntimeException ignored) {} falaT.quitSafely(); });
    WebView w = web; web = null; w.destroy();
    super.onDestroy();
  }
  @SuppressWarnings("deprecation") @Override public void onBackPressed() {
    web.evaluateJavascript("window.nativeBack?nativeBack():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
  }
  @Override protected void onActivityResult(int rq, int rs, Intent d) {
    super.onActivityResult(rq, rs, d);
    if (rq == FILES && files != null) {
      List<Uri> l = new ArrayList<>();
      if (rs == RESULT_OK && d != null) {
        if (d.getClipData() != null) for (int i = 0; i < d.getClipData().getItemCount(); i++) l.add(d.getClipData().getItemAt(i).getUri());
        else if (d.getData() != null) l.add(d.getData());
      }
      files.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0])); files = null;
    } else if (rq == SAVE) {
      boolean ok = false;
      if (rs == RESULT_OK && d != null && d.getData() != null && toSave != null)
        try (OutputStream o = getContentResolver().openOutputStream(d.getData())) { o.write(toSave.getBytes(StandardCharsets.UTF_8)); ok = true; } catch (IOException | NullPointerException ignored) {}
      toSave = null; event("saved", ok);
    }
  }
  @Override public void onRequestPermissionsResult(int rq, String[] p, int[] g) {
    super.onRequestPermissionsResult(rq, p, g);
    if (rq == PERM) { event("perm", true); }
  }

  private boolean online() {
    android.net.ConnectivityManager cm = getSystemService(android.net.ConnectivityManager.class); android.net.NetworkCapabilities n = cm.getNetworkCapabilities(cm.getActiveNetwork());
    return n != null && n.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED);
  }

  private void listen(String lang) {
    if (!has(Manifest.permission.RECORD_AUDIO)) { event("sr", "{\"type\":\"error\",\"error\":\"not-allowed\"}"); return; }
    if (!SpeechRecognizer.isRecognitionAvailable(this)) { event("sr", "{\"type\":\"error\",\"error\":\"service-not-allowed\"}"); return; }
    if (sr != null) sr.destroy();
    sr = SpeechRecognizer.createSpeechRecognizer(this);
    sr.setRecognitionListener(new RecognitionListener() {
      @Override public void onResults(Bundle b) {
        ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        event("sr", "{\"type\":\"result\",\"text\":" + JSONObject.quote(l == null || l.isEmpty() ? "" : l.get(0)) + "}");
      }
      @Override public void onError(int e) {
        String k = e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "not-allowed" : e == SpeechRecognizer.ERROR_AUDIO ? "audio-capture" : e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? "network" : "no-speech";
        event("sr", "{\"type\":\"error\",\"error\":\"" + k + "\"}");
      }
      @Override public void onReadyForSpeech(Bundle b) {} @Override public void onBeginningOfSpeech() {} @Override public void onRmsChanged(float v) { event("lvl", Math.max(0, Math.min(100, Math.round((v + 2) * 8)))); }
      @Override public void onBufferReceived(byte[] b) {} @Override public void onEndOfSpeech() { event("srEnd", true); }
      @Override public void onPartialResults(Bundle b) { ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); if (l != null && !l.isEmpty()) event("part", JSONObject.quote(l.get(0))); } @Override public void onEvent(int t, Bundle b) {}
    });
    sr.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true).putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName()));
  }

  private void bio(int id, String title) {
    if (Build.VERSION.SDK_INT < 28) { bioDone(id, false); return; }
    BiometricPrompt.Builder b = new BiometricPrompt.Builder(this).setTitle(title).setSubtitle("Use a digital ou o rosto cadastrado no celular")
        .setNegativeButton("Usar senha", getMainExecutor(), (d, w) -> bioDone(id, false));
    if (Build.VERSION.SDK_INT >= 30) b.setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK);
    b.build().authenticate(new CancellationSignal(), getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
      @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) { bioDone(id, true); }
      @Override public void onAuthenticationError(int e, CharSequence m) { bioDone(id, false); }
    });
  }
  private void bioDone(int id, boolean ok) { event("bio", "{\"id\":" + id + ",\"ok\":" + ok + "}"); }

  private void voices() {
    JSONArray a = new JSONArray();
    try {
      if (ttsOk) for (Voice v : tts.getVoices()) {
        String l = v.getLocale().toLanguageTag();
        if (l.startsWith("pt-BR") || l.startsWith("en-US")) a.put(new JSONObject().put("name", v.getName()).put("lang", l).put("net", v.isNetworkConnectionRequired()).put("off", !Voz.ready(v)).put("hz", Math.round(voz.hz(v.getName()))));
      }
    } catch (Exception ignored) {}
    event("voices", a);
  }
  /** Muitas vozes do celular saem baixas mesmo com o volume no máximo: aqui elas ganham um reforço, sem estourar. */
  private volatile int gain = 1300; private int voiceSession; private android.media.audiofx.LoudnessEnhancer boost;
  private Bundle loud() {
    Bundle b = new Bundle(); b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1f); b.putInt(TextToSpeech.Engine.KEY_PARAM_STREAM, AudioManager.STREAM_MUSIC);
    try {
      if (voiceSession == 0) { voiceSession = getSystemService(AudioManager.class).generateAudioSessionId(); boost = new android.media.audiofx.LoudnessEnhancer(voiceSession); boost.setTargetGain(gain); boost.setEnabled(true); }
      if (boost != null) boost.setTargetGain(gain);
      if (boost != null) b.putInt(TextToSpeech.Engine.KEY_PARAM_SESSION_ID, voiceSession);
    } catch (RuntimeException e) { boost = null; }
    return b;
  }
  boolean boosted() { try { return boost != null && boost.getEnabled(); } catch (RuntimeException e) { return false; } }
  private void speechEnd(String id) { getSystemService(AudioManager.class).abandonAudioFocusRequest(focus); event("tts", JSONObject.quote(id)); }

  /** Só a página do próprio app usa esta ponte: links externos abrem no navegador. */
  class Bridge {
    @JavascriptInterface public String version() { return "2.8.5"; }
    @JavascriptInterface public void ready() { runOnUiThread(() -> { if (web != null) { web.setBackgroundColor(0xFF090D16); getWindow().setBackgroundDrawableResource(R.color.bg); } }); }
    @JavascriptInterface public String audio() { try { return audio.state().toString(); } catch (JSONException e) { return "{}"; } }
    @JavascriptInterface public boolean media(String cmd, String pkg) { return audio.media(cmd, pkg); }
    @JavascriptInterface public void prefer(String pkg) { if (known(pkg)) audio.prefer = pkg; }
    @JavascriptInterface public void playApp(String pkg) {
      if (!known(pkg)) return;
      runOnUiThread(() -> {
        audio.prefer = pkg;
        if (getPackageManager().getLaunchIntentForPackage(pkg) == null) { event("play", "{\"ok\":false,\"how\":\"falta\"}"); return; }
        audio.playApp(pkg, ok -> { if (ok) event("play", "{\"ok\":true,\"how\":\"fundo\"}"); else event("play", "{\"ok\":false}"); });
      });
    }
    private boolean known(String pkg) { return Arrays.asList(Audio.APPS).contains(pkg) || pkg.equals("br.scooterslist.player") && (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0; }
    @JavascriptInterface public String fone() { return fone.name(); }
    @JavascriptInterface public boolean foneMic() { return fone.hasMic(); }
    @JavascriptInterface public void foneOpen() { runOnUiThread(fone::open); }
    @JavascriptInterface public void foneClose() { runOnUiThread(fone::close); }
    @JavascriptInterface public boolean foneBusy() { return fone.busy(); }
    @JavascriptInterface public boolean takeCall() { boolean k = calling; calling = false; return k; }
    @JavascriptInterface public void openVoice() { runOnUiThread(() -> open(new Intent(Settings.ACTION_VOICE_INPUT_SETTINGS))); }
    @JavascriptInterface public boolean recStart() { return has("mic") && voz.start(); }
    @JavascriptInterface public void recStop(boolean keep) { voz.stop(keep); }
    @JavascriptInterface public void recText(String lang) { voz.text(lang); }
    /** "sim", "nao" ou "" quando ainda não foi conferido. */
    @JavascriptInterface public String recOk() { SharedPreferences p = getSharedPreferences("vozes", 0); return p.contains("texto13") ? p.getBoolean("texto13", false) ? "sim" : "nao" : ""; }
    /** Confere de novo se este celular transforma áudio em texto: a primeira conferência pode falhar com o celular ocupado. */
    @JavascriptInterface public void recDeNovo() { voz.sample((d, r) -> { if (d.length > 8000) voz.text(d, r, "pt-BR", "txtProbe"); }); }
    @JavascriptInterface public void measureVoices(String lang) { voz.measure(lang, () -> fala.post(MainActivity.this::voices)); }
    /** Escutar o tempo todo: começa com o app na tela e continua com a tela apagada durante a rota. */
    @JavascriptInterface public boolean ouvir(boolean on) {
      if (!on) { ouvido.stop(); TrackService.mic = false; return true; }
      if (!MainActivity.this.has(Manifest.permission.RECORD_AUDIO)) return false;
      boolean y = ouvido.start(); TrackService.mic = y;
      if (y && TrackService.running) runOnUiThread(() -> { try { startForegroundService(new Intent(MainActivity.this, TrackService.class)); } catch (RuntimeException ignored) {} });
      return y;
    }
    @JavascriptInterface public boolean ouvindo() { return ouvido.live(); }
    @JavascriptInterface public void ouvirMudo(int ms) { ouvido.mute(ms); }
    @JavascriptInterface public void ouvirMedir(boolean on) { ouvido.meter = on; }
    @JavascriptInterface public void ganho(int mb) { gain = Math.max(0, Math.min(2800, mb)); }
    /** Sobe o som do celular enquanto ela fala (nível 1 ou 2) e devolve depois (0). */
    @JavascriptInterface public int somAgora() { return audio.now(); }
    /** Conferência: passa uma frase falada pelo caminho inteiro, na velocidade de uma pessoa falando. */
    @JavascriptInterface public void ouvirAoVivo() { voz.sample((d, r) -> new Thread(() -> {
      java.nio.ShortBuffer s = java.nio.ByteBuffer.wrap(d).order(java.nio.ByteOrder.LITTLE_ENDIAN).asShortBuffer(); int n = (int) ((long) s.remaining() * Ouvido.RATE / r); Voz.Live l = voz.live("pt-BR", "ouvAo"); if (l == null) return;
      for (int i = 0; i + 512 <= n; i += 512) { short[] w = new short[512]; for (int k = 0; k < 512; k++) w[k] = s.get((int) Math.min(s.remaining() - 1, (long) (i + k) * r / Ouvido.RATE)); l.more(w); SystemClock.sleep(32); } l.close(true);
    }).start()); }
    @JavascriptInterface public void ouvirTeste() { voz.sample((d, r) -> { String o; try { o = Ouvido.probe(MainActivity.this, d, r); } catch (Exception e) { o = "{\"erro\":" + JSONObject.quote(String.valueOf(e)) + "}"; } event("ouvTeste", o); }); }
    @JavascriptInterface public void volume(int v) { audio.volume(v); }
    @JavascriptInterface public void openApp(String pkg) {
      if (!Arrays.asList(Audio.APPS).contains(pkg)) return;
      Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
      runOnUiThread(() -> { if (i != null) open(i); else external(Uri.parse("https://play.google.com/store/apps/details?id=" + pkg)); });
    }
    @JavascriptInterface public void openBluetooth() { runOnUiThread(() -> open(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS))); }
    @JavascriptInterface public void openAccess() { runOnUiThread(() -> open(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))); }
    @JavascriptInterface public void openAppInfo() { runOnUiThread(() -> open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())))); }
    // clima medido: boletins das estações dos aeroportos num quadro de uns 70 km em volta (serviço público, sem chave)
    @JavascriptInterface public void clima(double la, double lo) {
      if (!(Math.abs(la) <= 89 && Math.abs(lo) <= 179)) return;
      new Thread(() -> { String out = "[]"; HttpURLConnection c = null;
        try {
          c = (HttpURLConnection) new URL(String.format(Locale.US, "https://aviationweather.gov/api/data/metar?bbox=%.1f,%.1f,%.1f,%.1f&format=json&hours=2", la - 0.7, lo - 0.7, la + 0.7, lo + 0.7)).openConnection();
          c.setConnectTimeout(8000); c.setReadTimeout(8000); c.setInstanceFollowRedirects(false); c.setRequestProperty("User-Agent", "ScootersList/" + version() + " (Android)");
          if (c.getResponseCode() == 200) try (InputStream in = c.getInputStream()) { ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] k = new byte[8192]; int n; while ((n = in.read(k)) > 0 && b.size() < 400000) b.write(k, 0, n); out = new JSONArray(b.toString("UTF-8")).toString(); }
        } catch (Exception ignored) { } finally { if (c != null) c.disconnect(); }
        event("clima", out); }, "clima").start();
    }
    @JavascriptInterface public void openUrl(String u) { runOnUiThread(() -> external(Uri.parse(u))); }
    @JavascriptInterface public boolean has(String k) {
      switch (k) {
        case "loc": return MainActivity.this.has(Manifest.permission.ACCESS_FINE_LOCATION);
        case "mic": return MainActivity.this.has(Manifest.permission.RECORD_AUDIO);
        case "cam": return MainActivity.this.has(Manifest.permission.CAMERA);
        case "bt": return audio.btPerm() && (Build.VERSION.SDK_INT < 31 ? MainActivity.this.has(Manifest.permission.ACCESS_FINE_LOCATION) : MainActivity.this.has(Manifest.permission.BLUETOOTH_SCAN));
        case "notif": return (Build.VERSION.SDK_INT < 33 || MainActivity.this.has(Manifest.permission.POST_NOTIFICATIONS)) && getSystemService(android.app.NotificationManager.class).areNotificationsEnabled();
        default: return false;
      }
    }
    @JavascriptInterface public void ask(String k) {
      List<String> l = new ArrayList<>();
      switch (k) {
        case "loc": l.add(Manifest.permission.ACCESS_FINE_LOCATION); l.add(Manifest.permission.ACCESS_COARSE_LOCATION); if (Build.VERSION.SDK_INT >= 33) l.add(Manifest.permission.POST_NOTIFICATIONS); break;
        case "mic": l.add(Manifest.permission.RECORD_AUDIO); break;
        case "cam": l.add(Manifest.permission.CAMERA); break;
        case "bt": if (Build.VERSION.SDK_INT >= 31) { l.add(Manifest.permission.BLUETOOTH_CONNECT); l.add(Manifest.permission.BLUETOOTH_SCAN); } else l.add(Manifest.permission.ACCESS_FINE_LOCATION); break;
        case "notif": if (Build.VERSION.SDK_INT < 33) { event("perm", true); return; } l.add(Manifest.permission.POST_NOTIFICATIONS); break;
        default: return;
      }
      runOnUiThread(() -> requestPermissions(l.toArray(new String[0]), PERM));
    }
    @JavascriptInterface public void gps(boolean on) {
      runOnUiThread(() -> {
        Intent i = new Intent(MainActivity.this, TrackService.class);
        if (!on) { stopService(i); return; }
        if (!has("loc") || TrackService.running) return;
        try { startForegroundService(i); } catch (IllegalStateException ignored) {}
      });
    }
    @JavascriptInterface public void nav(boolean on) { TrackService.nav = on; }
    @JavascriptInterface public boolean gpsOn() { return getSystemService(LocationManager.class).isProviderEnabled(LocationManager.GPS_PROVIDER); }
    @JavascriptInterface public String lastLoc() { String l = TrackService.last; return l == null ? "" : l; }
    @JavascriptInterface public String takeTrack() { return TrackService.take(MainActivity.this); }
    @JavascriptInterface public void keepOn(boolean on) { runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }
    @JavascriptInterface public void bio(int id, String title) { runOnUiThread(() -> MainActivity.this.bio(id, title)); }
    @JavascriptInterface public void listen(String lang) { runOnUiThread(() -> MainActivity.this.listen(lang)); }
    @JavascriptInterface public void stopListen() { runOnUiThread(() -> { if (sr != null) { sr.destroy(); sr = null; } }); }
    @JavascriptInterface public void ttsInit() {
      fala.post(() -> {
        if (tts != null) { MainActivity.this.voices(); return; }
        tts = new TextToSpeech(MainActivity.this, st -> { ttsOk = st == TextToSpeech.SUCCESS; fala.post(MainActivity.this::voices); });
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
          @Override public void onStart(String i) {}
          @Override public void onDone(String i) { if (i.startsWith("c:")) fala.post(() -> clear(i.substring(2))); else speechEnd(i); }
          @Override public void onError(String i) { if (i.startsWith("c:")) fala.post(() -> plain(i.substring(2))); else again(i); }
          @Override public void onStop(String i, boolean x) { speechEnd(i.startsWith("c:") ? i.substring(2) : i); }
        });
      });
    }
    /** A voz escolhida falhou (sem internet, por exemplo): fala a mesma frase com uma voz que está no celular. */
    private volatile String saying = "", words = "", tongue = "pt-BR"; private volatile boolean second;
    private void again(String id) {
      fala.post(() -> {
        if (tts == null || second || !id.equals(saying)) { speechEnd(id); return; }
        second = true; Voice pick = null;
        try { for (Voice v : tts.getVoices()) if (v.getLocale().toLanguageTag().startsWith(tongue) && !v.isNetworkConnectionRequired() && Voz.ready(v) && (pick == null || voz.hz(v.getName()) > voz.hz(pick.getName()))) pick = v; } catch (RuntimeException ignored) {}
        if (pick != null) tts.setVoice(pick); else tts.setLanguage(Locale.forLanguageTag(tongue));
        if (tts.speak(words, TextToSpeech.QUEUE_FLUSH, loud(), id) != TextToSpeech.SUCCESS) speechEnd(id);
      });
    }
    /** A voz da Charlote, feita no celular. agora = é para falar já; senão, só adianta. */
    @JavascriptInterface public void ninaStart() { nina.start(); }
    @JavascriptInterface public void ninaSay(int id, String t, float speed, int steps, boolean later) { if (t != null && t.length() < 1600) nina.say(id, t, speed, Math.max(2, Math.min(12, steps)), later); }
    @JavascriptInterface public void ninaForget() { nina.forget(); }
    /** Voz nítida: o celular escreve a frase num arquivo, a Clara trata o som e só então ele toca. Se algo falhar, fala direto. */
    private MediaPlayer clip; private boolean started; private File raw() { return new File(getCacheDir(), "fala.wav"); }
    private void quiet() { MediaPlayer m = clip; clip = null; if (m != null) try { m.release(); } catch (RuntimeException ignored) {} }
    private void plain(String id) { if (tts == null || started || !id.equals(saying)) return; started = true; if (tts.speak(words, TextToSpeech.QUEUE_FLUSH, loud(), id) != TextToSpeech.SUCCESS) again(id); }
    private void clear(String id) {
      if (started || !id.equals(saying)) return;
      try {
        byte[] w = java.nio.file.Files.readAllBytes(raw().toPath()); int[] h = Clara.head(w); if (h == null || h[3] < h[0] / 4) { plain(id); return; }
        short[] s = Clara.make(Clara.pcm(w, h), h[0], gain >= 2400 ? 2 : gain >= 1700 ? 1 : 0, audio.bt()); java.nio.ByteBuffer b = java.nio.ByteBuffer.allocate(s.length * 2).order(java.nio.ByteOrder.LITTLE_ENDIAN); for (short v : s) b.putShort(v);
        File f = new File(getCacheDir(), "clara.wav"); java.nio.file.Files.write(f.toPath(), Voz.wav(b.array(), h[0]));
        quiet(); MediaPlayer m = clip = new MediaPlayer(); m.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        m.setOnCompletionListener(x -> fala.post(() -> { if (clip == x) { quiet(); speechEnd(id); } }));
        m.setOnErrorListener((x, a, c) -> { fala.post(() -> { if (clip == x) { quiet(); started = false; plain(id); } }); return true; });
        m.setDataSource(f.getPath()); m.prepare(); started = true; m.start(); clears++;
      } catch (IOException | RuntimeException e) { quiet(); started = false; plain(id); }
    }
    private volatile int clears; @JavascriptInterface public int claras() { return clears; }
    /** O serviço de voz do celular caiu: liga de novo. */
    @JavascriptInterface public void vozDeNovo() { fala.post(() -> { if (tts != null) { try { tts.shutdown(); } catch (RuntimeException ignored) {} tts = null; ttsOk = false; } }); ttsInit(); }
    /** Volume, por onde o som sai e se o celular está calando tudo. */
    @JavascriptInterface public String somEstado() { return audio.sound(); }
    @JavascriptInterface public void say(String id, String text, String lang, String voice, float pitch, float rate) {
      fala.post(() -> {
        String old = saying; if (clip != null) { quiet(); speechEnd(old); }
        saying = id; words = text; tongue = lang; second = false; started = false;
        for (int i = 0; i < 25 && !ttsOk && tts != null; i++) SystemClock.sleep(100);
        if (!ttsOk) { speechEnd(id); return; }
        tts.setLanguage(Locale.forLanguageTag(lang));
        String want = voice.endsWith("-network") && !online() ? voice.replace("-network", "-local") : voice;
        try { for (Voice v : tts.getVoices()) if (v.getName().equals(want)) tts.setVoice(v); } catch (Exception ignored) {}
        tts.setPitch(pitch); tts.setSpeechRate(rate);
        getSystemService(AudioManager.class).requestAudioFocus(focus);
        if (text.length() > 260) { plain(id); return; }
        tts.stop(); if (tts.synthesizeToFile(text, new Bundle(), raw(), "c:" + id) != TextToSpeech.SUCCESS) { plain(id); return; }
        fala.postDelayed(() -> { if (!started && id.equals(saying)) { plain(id); } }, 3000);
      });
    }
    @JavascriptInterface public void notices(String json) { try { Avisos.save(MainActivity.this, json); } catch (JSONException ignored) {} }
    /** Marcas que bloqueiam avisos de app fechado até a pessoa ligar o início automático. */
    @JavascriptInterface public String autoStart() { String[] k = auto(); return k == null ? "" : k[0]; }
    @JavascriptInterface public void openAutoStart() {
      runOnUiThread(() -> { String[] k = auto(); if (k != null) for (int i = 1; i + 1 < k.length; i += 2) try { startActivity(new Intent().setComponent(new ComponentName(k[i], k[i + 1]))); return; } catch (RuntimeException ignored) {} openAppInfo(); });
    }
    private String[] auto() {
      String b = (Build.MANUFACTURER + " " + Build.BRAND).toLowerCase(Locale.ROOT);
      if (b.contains("xiaomi") || b.contains("redmi") || b.contains("poco")) return new String[] {"Xiaomi", "com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"};
      if (b.contains("oppo") || b.contains("realme") || b.contains("oneplus")) return new String[] {"seu celular", "com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity", "com.oplus.safecenter", "com.oplus.safecenter.permission.startup.StartupAppListActivity"};
      if (b.contains("vivo")) return new String[] {"seu celular", "com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"};
      if (b.contains("huawei") || b.contains("honor")) return new String[] {"seu celular", "com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"};
      return null;
    }
    @JavascriptInterface public void smart(String json) { if (json != null && json.length() < 20000) Avisos.smart(MainActivity.this, json); }
    @JavascriptInterface public long smartAt() { return Avisos.pref(MainActivity.this).getLong("smartAt", 0); }
    @JavascriptInterface public long noticeAt() { return Avisos.pref(MainActivity.this).getLong("at", 0); }
    @JavascriptInterface public String noticeTest() { return Avisos.show(MainActivity.this); }
    @JavascriptInterface public String takeNotice() { String k = notice; notice = ""; return k; }
    @JavascriptInterface public boolean boosted() { return MainActivity.this.boosted(); }
    @JavascriptInterface public void hush() { fala.post(() -> { String id = saying; saying = ""; if (tts != null) tts.stop(); if (clip != null) quiet(); if (!id.isEmpty()) speechEnd(id); }); }
    @JavascriptInterface public void save(String name, String text) {
      runOnUiThread(() -> { toSave = text; try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), SAVE); } catch (ActivityNotFoundException e) { event("saved", false); } });
    }
    @JavascriptInterface public void copy(String t) { runOnUiThread(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Scooters List", t))); }
    @JavascriptInterface public void scan(boolean on) { runOnUiThread(() -> { if (has("bt")) ble.scan(on); else event("ble", "{\"op\":\"scan\",\"ok\":false,\"value\":\"permissão\"}"); }); }
    @JavascriptInterface public void bleConnect(String a) { runOnUiThread(() -> { if (has("bt")) ble.connect(a); else event("ble", "{\"op\":\"connect\",\"ok\":false,\"value\":\"permissão\"}"); }); }
    @JavascriptInterface public void bleClose() { runOnUiThread(ble::close); }
    @JavascriptInterface public void bleRead(String s, String x) { runOnUiThread(() -> ble.read(s, x)); }
    @JavascriptInterface public void bleWrite(String s, String x, String d, boolean n) { runOnUiThread(() -> ble.write(s, x, d, n)); }
    @JavascriptInterface public void bleNotify(String s, String x) { runOnUiThread(() -> ble.notifyOn(s, x)); }
  }
}
