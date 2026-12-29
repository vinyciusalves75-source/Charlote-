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

  private List<MediaController> sessions() {
    List<MediaController> out = new ArrayList<>();
    if (!access()) return out;
    try {
      for (MediaController m : c.getSystemService(MediaSessionManager.class).getActiveSessions(new ComponentName(c, MediaAccess.class)))
        if (!m.getPackageName().equals(c.getPackageName())) out.add(m);
    } catch (SecurityException ignored) {}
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
    return all.isEmpty() ? null : all.get(0);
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
    long now = SystemClock.uptimeMillis();
    am.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_DOWN, k, 0));
    am.dispatchMediaKeyEvent(new KeyEvent(now, now, KeyEvent.ACTION_UP, k, 0));
    return true;
  }

  void volume(int pct) {
    int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
    try { am.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(Math.max(0, Math.min(100, pct)) * max / 100f), 0); } catch (SecurityException ignored) {}
  }
}
