package br.scooterslist.app;

import android.Manifest;
import android.bluetooth.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.media.*;
import android.media.session.*;
import android.os.*;
import android.view.KeyEvent;
import java.util.*;
import org.json.*;

/** Som: saída Bluetooth, aparelhos pareados e controle dos apps de música. */
class Audio {
  static final String[] APPS = {"com.spotify.music", "deezer.android.app", "com.apple.android.music", "com.google.android.apps.youtube.music"};
  private final Context c;
  private final AudioManager am;
  Audio(Context c) { this.c = c; am = c.getSystemService(AudioManager.class); }

  boolean access() {
    String on = android.provider.Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
    return on != null && on.contains(new ComponentName(c, MediaAccess.class).flattenToString());
  }

  /** App escolhido pelo cliente e as ligações diretas com os apps de música. */
  volatile String prefer = "";
  private final Map<String, android.media.browse.MediaBrowser> browsers = new HashMap<>();
  private final Map<String, MediaController> direct = new java.util.concurrent.ConcurrentHashMap<>();
  private final Handler ui = new Handler(Looper.getMainLooper());

  /** Liga direto no app de música, sem abrir a tela dele. then recebe null quando o app não aceita. */
  void link(String pkg, java.util.function.Consumer<MediaController> then) {
    MediaController have = direct.get(pkg);
    if (have != null) { then.accept(have); return; }
    List<android.content.pm.ResolveInfo> l = c.getPackageManager().queryIntentServices(new Intent("android.media.browse.MediaBrowserService").setPackage(pkg), 0);
    if (l.isEmpty()) { then.accept(null); return; }
    boolean[] done = {false};
    java.util.function.Consumer<MediaController> once = m -> { if (!done[0]) { done[0] = true; then.accept(m); } };
    try {
      android.media.browse.MediaBrowser[] b = new android.media.browse.MediaBrowser[1];
      b[0] = new android.media.browse.MediaBrowser(c, new ComponentName(pkg, l.get(0).serviceInfo.name), new android.media.browse.MediaBrowser.ConnectionCallback() {
        @Override public void onConnected() {
          MediaController m = new MediaController(c, b[0].getSessionToken()); direct.put(pkg, m);
          m.registerCallback(new MediaController.Callback() { @Override public void onSessionDestroyed() { drop(pkg); } }, ui);
          once.accept(m);
        }
        @Override public void onConnectionFailed() { drop(pkg); once.accept(null); }
        @Override public void onConnectionSuspended() { direct.remove(pkg); }
      }, null);
      android.media.browse.MediaBrowser old = browsers.put(pkg, b[0]); if (old != null) old.disconnect();
      b[0].connect();
    } catch (RuntimeException e) { once.accept(null); return; }
    ui.postDelayed(() -> once.accept(null), 5000);
  }
  private void drop(String pkg) { direct.remove(pkg); android.media.browse.MediaBrowser b = browsers.remove(pkg); if (b != null) try { b.disconnect(); } catch (RuntimeException ignored) {} }
  void close() { for (String p : new ArrayList<>(browsers.keySet())) drop(p); ui.removeCallbacksAndMessages(null); }

  /** Toca o app escolhido em segundo plano. done(true) quando o som começou. */
  void playApp(String pkg, java.util.function.Consumer<Boolean> done) {
    for (MediaController m : sessions()) if (!m.getPackageName().equals(pkg) && playing(m)) m.getTransportControls().pause();
    MediaController s = pick(pkg);
    if (s != null) { s.getTransportControls().play(); check(pkg, 0, ok -> { if (ok) done.accept(true); else viaLink(pkg, done); }); }
    else viaLink(pkg, done);
  }
  private void viaLink(String pkg, java.util.function.Consumer<Boolean> done) {
    link(pkg, m -> {
      if (m != null) m.getTransportControls().play();
      check(pkg, 0, ok -> { if (ok) { done.accept(true); return; } button(pkg); check(pkg, 0, o -> {
        if (o) { done.accept(true); return; }
        key(KeyEvent.KEYCODE_MEDIA_PLAY); check(pkg, 0, done); // último recurso: o Android acorda o último app que tocou
      }); });
    });
  }
  /** Botão de mídia só para o app escolhido, como o de um fone de ouvido. */
  private void button(String pkg) {
    for (android.content.pm.ResolveInfo r : c.getPackageManager().queryBroadcastReceivers(new Intent(Intent.ACTION_MEDIA_BUTTON).setPackage(pkg), 0)) {
      long now = SystemClock.uptimeMillis();
      for (int a : new int[] {KeyEvent.ACTION_DOWN, KeyEvent.ACTION_UP})
        c.sendOrderedBroadcast(new Intent(Intent.ACTION_MEDIA_BUTTON).setComponent(new ComponentName(pkg, r.activityInfo.name)).putExtra(Intent.EXTRA_KEY_EVENT, new KeyEvent(now, now, a, KeyEvent.KEYCODE_MEDIA_PLAY, 0)), null);
      return;
    }
  }
  private void check(String pkg, int n, java.util.function.Consumer<Boolean> done) {
    ui.postDelayed(() -> {
      MediaController m = pick(pkg);
      boolean ok = m != null ? playing(m) : am.isMusicActive();
      if (ok || n >= 8) done.accept(ok); else check(pkg, n + 1, done);
    }, 400);
  }

  private List<MediaController> sessions() {
    List<MediaController> out = new ArrayList<>();
    if (!access()) { out.addAll(direct.values()); return out; }
    try {
      for (MediaController m : c.getSystemService(MediaSessionManager.class).getActiveSessions(new ComponentName(c, MediaAccess.class)))
        if (!m.getPackageName().equals(c.getPackageName())) out.add(m);
    } catch (SecurityException ignored) {}
    for (MediaController d : direct.values()) { boolean has = false; for (MediaController m : out) has |= m.getPackageName().equals(d.getPackageName()); if (!has) out.add(d); }
    return out;
  }
  private static boolean playing(MediaController m) {
    PlaybackState s = m.getPlaybackState();
    return s != null && (s.getState() == PlaybackState.STATE_PLAYING || s.getState() == PlaybackState.STATE_BUFFERING);
  }
  private MediaController pick(String pkg) {
    List<MediaController> all = sessions();
    if (pkg != null && !pkg.isEmpty()) { for (MediaController m : all) if (m.getPackageName().equals(pkg)) return m; return null; }
    for (MediaController m : all) if (playing(m)) return m;
    for (MediaController m : all) if (m.getPackageName().equals(prefer)) return m;
    return all.isEmpty() || !prefer.isEmpty() ? null : all.get(0);
  }
  private String label(String pkg) {
    try { PackageManager pm = c.getPackageManager(); return pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString(); }
    catch (PackageManager.NameNotFoundException e) {
      switch (pkg) { case "com.spotify.music": return "Spotify"; case "deezer.android.app": return "Deezer"; case "com.apple.android.music": return "Apple Music"; default: return ""; }
    }
  }
  boolean btPerm() { return Build.VERSION.SDK_INT < 31 || c.checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED; }

  private static boolean isBt(int t) { return t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || t == 26 || t == 27 || t == 30; }

  JSONObject state() throws JSONException {
    JSONObject o = new JSONObject();
    JSONArray outs = new JSONArray();
    for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) if (isBt(d.getType())) outs.put(String.valueOf(d.getProductName()));
    o.put("outs", outs);
    int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
    o.put("vol", Math.round(100f * am.getStreamVolume(AudioManager.STREAM_MUSIC) / max));
    o.put("active", am.isMusicActive());
    o.put("access", access());
    BluetoothManager bm = c.getSystemService(BluetoothManager.class);
    BluetoothAdapter ad = bm == null ? null : bm.getAdapter();
    o.put("btPerm", btPerm());
    o.put("hasBt", ad != null);
    JSONArray paired = new JSONArray();
    if (ad != null && btPerm()) try {
      o.put("btOn", ad.isEnabled());
      for (BluetoothDevice d : ad.getBondedDevices()) {
        BluetoothClass k = d.getBluetoothClass();
        boolean audio = k != null && k.getMajorDeviceClass() == BluetoothClass.Device.Major.AUDIO_VIDEO;
        String name = d.getName();
        if (name != null) paired.put(new JSONObject().put("name", name).put("audio", audio));
      }
    } catch (SecurityException ignored) {}
    o.put("paired", paired);
    JSONArray apps = new JSONArray();
    for (String p : APPS) if (c.getPackageManager().getLaunchIntentForPackage(p) != null) apps.put(p);
    o.put("apps", apps);
    MediaController m = pick(null);
    if (m != null) {
      MediaMetadata md = m.getMetadata();
      JSONObject j = new JSONObject().put("pkg", m.getPackageName()).put("app", label(m.getPackageName())).put("playing", playing(m));
      if (md != null) {
        String t = md.getString(MediaMetadata.METADATA_KEY_TITLE), a = md.getString(MediaMetadata.METADATA_KEY_ARTIST);
        if (t == null) t = md.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
        j.put("title", t == null ? "" : t).put("artist", a == null ? "" : a);
      }
      o.put("media", j);
    }
    return o;
  }

  /** play, pause, toggle, next, prev. Sem acesso às notificações, usa a tecla de mídia do Android. */
  boolean media(String cmd, String pkg) {
    MediaController m = pick(pkg);
    if (m != null) {
      MediaController.TransportControls t = m.getTransportControls();
      switch (cmd) {
        case "play": t.play(); return true;
        case "pause": t.pause(); return true;
        case "toggle": if (playing(m)) t.pause(); else t.play(); return true;
        case "next": t.skipToNext(); return true;
        case "prev": t.skipToPrevious(); return true;
        default: return false;
      }
    }
    if (pkg != null && !pkg.isEmpty()) return false;
    int k;
    switch (cmd) {
      case "play": k = KeyEvent.KEYCODE_MEDIA_PLAY; break;
      case "pause": k = KeyEvent.KEYCODE_MEDIA_PAUSE; break;
      case "toggle": k = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE; break;
      case "next": k = KeyEvent.KEYCODE_MEDIA_NEXT; break;
      case "prev": k = KeyEvent.KEYCODE_MEDIA_PREVIOUS; break;
      default: return false;
    }
    key(k);
    return true;
  }
  private void key(int k) {
    long now = SystemClock.uptimeMillis();
    am.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_DOWN, k, 0));
    am.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_UP, k, 0));
  }

  /** Enquanto a Charlote fala, o som do celular sobe até um piso e depois volta. No fone o piso é menor, para não machucar o ouvido. */
  private int was = -1, put = -1; private final Handler up = new Handler(Looper.getMainLooper()); private final Runnable down = this::unlift;
  int floor(int level) {
    int[] p = {100, 80, 60}, a = {85, 70, 50}, n = {55, 50, 40}; int[] f = level == 3 ? n : level == 2 ? p : a; boolean bt = false, ear = false;
    for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) { int t = d.getType(); if (t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_USB_HEADSET || t == 26) ear = true; else if (isBt(t)) bt = true; }
    return ear ? f[2] : bt ? f[1] : f[0];
  }
  synchronized void lift(int level) {
    up.removeCallbacks(down); up.postDelayed(down, 45000); if (level < 1) return;
    try {
      int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC), cur = am.getStreamVolume(AudioManager.STREAM_MUSIC), to = Math.round(max * floor(level) / 100f);
      if (cur >= to || (cur == 0 && !TrackService.nav)) return; if (was < 0) was = cur; am.setStreamVolume(AudioManager.STREAM_MUSIC, to, 0); put = am.getStreamVolume(AudioManager.STREAM_MUSIC);
    } catch (RuntimeException ignored) {}
  }
  void drop() { up.removeCallbacks(down); up.postDelayed(down, 900); }
  synchronized void unlift() { // se a pessoa mexeu no volume no meio da fala, vale o que ela escolheu
    up.removeCallbacks(down); try { if (was >= 0 && am.getStreamVolume(AudioManager.STREAM_MUSIC) == put) am.setStreamVolume(AudioManager.STREAM_MUSIC, was, 0); } catch (RuntimeException ignored) {} was = -1;
  }
  /** Volume, saída do som e se o "Não perturbe" total ou o mudo estão calando a voz. */
  String sound() {
    try {
      JSONObject o = new JSONObject(); String out = ""; boolean quiet = am.isStreamMute(AudioManager.STREAM_MUSIC) && am.getStreamVolume(AudioManager.STREAM_MUSIC) > 0;
      for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) if (isBt(d.getType())) out = String.valueOf(d.getProductName());
      int f = c.getSystemService(android.app.NotificationManager.class).getCurrentInterruptionFilter();
      return o.put("vol", now()).put("saida", out).put("calado", quiet || f == android.app.NotificationManager.INTERRUPTION_FILTER_NONE).put("nao", f > 1).toString();
    } catch (JSONException | RuntimeException e) { return "{}"; }
  }
  boolean bt() { for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) if (isBt(d.getType())) return true; return false; }
  int now() { return Math.round(100f * am.getStreamVolume(AudioManager.STREAM_MUSIC) / am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)); }
  void volume(int pct) {
    was = -1;
    int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
    try { am.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(Math.max(0, Math.min(100, pct)) * max / 100f), 0); } catch (SecurityException ignored) {}
  }
}
