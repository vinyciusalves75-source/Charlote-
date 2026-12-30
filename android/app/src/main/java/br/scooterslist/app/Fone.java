package br.scooterslist.app;

import android.content.*;
import android.media.*;
import android.media.session.*;
import android.os.*;
import android.view.KeyEvent;

/** Fones de ouvido de qualquer marca: microfone por Bluetooth e o botão que chama a Charlote. */
class Fone {
  interface Out { void event(String name, Object data); }
  private final Context c; private final AudioManager am; private final Out out; private final Runnable call; private final java.util.function.Consumer<String> skip;
  private final Handler ui = new Handler(Looper.getMainLooper());
  private volatile boolean on, linked; private volatile long offAt; private Runnable waiting; private MediaSession ms;
  private final BroadcastReceiver sco = new BroadcastReceiver() {
    @Override public void onReceive(Context x, Intent i) {
      int s = i.getIntExtra(AudioManager.EXTRA_SCO_AUDIO_STATE, -1);
      if (s == AudioManager.SCO_AUDIO_STATE_CONNECTED) { linked = true; ready(); }
      else if (s == AudioManager.SCO_AUDIO_STATE_DISCONNECTED) { if (linked) offAt = SystemClock.uptimeMillis(); linked = false; }
    }
  };
  private final AudioDeviceCallback plug = new AudioDeviceCallback() {
    @Override public void onAudioDevicesAdded(AudioDeviceInfo[] a) { changed(); }
    @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] a) { if (on && mic() == null) close(); changed(); }
  };
  Fone(Context c, Out out, Runnable call, java.util.function.Consumer<String> skip) {
    this.c = c; this.out = out; this.call = call; this.skip = skip; am = c.getSystemService(AudioManager.class);
    IntentFilter f = new IntentFilter(AudioManager.ACTION_SCO_AUDIO_STATE_UPDATED);
    if (Build.VERSION.SDK_INT >= 33) c.registerReceiver(sco, f, Context.RECEIVER_EXPORTED); else c.registerReceiver(sco, f);
    am.registerAudioDeviceCallback(plug, ui);
  }
  private void changed() { ui.removeCallbacks(tell); ui.postDelayed(tell, 700); }
  private final Runnable tell = this::told;
  private void told() { out.event("fone", org.json.JSONObject.quote(name())); claim(); }

  /** Microfone Bluetooth: comum (7) ou de baixa energia (26). Fone com fio ou USB o Android já usa sozinho. */
  private AudioDeviceInfo mic() {
    if (Build.VERSION.SDK_INT >= 31) { for (AudioDeviceInfo d : am.getAvailableCommunicationDevices()) if (d.getType() == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || d.getType() == 26) return d; return null; }
    if (!am.isBluetoothScoAvailableOffCall()) return null;
    for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_INPUTS)) if (d.getType() == AudioDeviceInfo.TYPE_BLUETOOTH_SCO) return d;
    return null;
  }
  boolean hasMic() { return mic() != null; }
  /** Nome do fone ligado, ou vazio. */
  String name() {
    AudioDeviceInfo m = mic(); if (m != null) return String.valueOf(m.getProductName());
    for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) { int t = d.getType(); if (t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || t == AudioDeviceInfo.TYPE_USB_HEADSET) return "Fone com fio"; if (t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP) return String.valueOf(d.getProductName()); }
    return "";
  }

  /** Liga o microfone do fone. Avisa "foneOk" quando está pronto, ou em 2,5 s para seguir com o do celular. */
  @SuppressWarnings("deprecation") void open() {
    AudioDeviceInfo m = mic();
    if (m == null || on && linked) { out.event("foneOk", on); return; }
    on = true; offAt = 0;
    waiting = () -> out.event("foneOk", linked);
    ui.postDelayed(this::ready, 2500);
    try {
      if (Build.VERSION.SDK_INT >= 31) { if (!am.setCommunicationDevice(m)) { on = false; ready(); } else if (m.getType() == 26) { linked = true; ui.postDelayed(this::ready, 600); } }
      else { am.setMode(AudioManager.MODE_IN_COMMUNICATION); am.startBluetoothSco(); am.setBluetoothScoOn(true); }
    } catch (RuntimeException e) { on = false; ready(); }
  }
  private void ready() { Runnable r = waiting; waiting = null; if (r != null) ui.postDelayed(r, 120); }
  /** Devolve o fone para o som bom da música. */
  @SuppressWarnings("deprecation") void close() {
    if (!on) return;
    on = false; offAt = SystemClock.uptimeMillis();
    try { if (Build.VERSION.SDK_INT >= 31) am.clearCommunicationDevice(); else { am.setBluetoothScoOn(false); am.stopBluetoothSco(); am.setMode(AudioManager.MODE_NORMAL); } } catch (RuntimeException ignored) {}
    ready();
  }
  /** true enquanto o fone ainda está trocando do microfone para o som normal. */
  boolean busy() { return on || linked && SystemClock.uptimeMillis() - offAt < 1500 || SystemClock.uptimeMillis() - offAt < 450; }

  // ---- botão do fone ----
  private volatile boolean visible;
  void visible(boolean v) { visible = v; if (v) ui.postDelayed(this::claim, 900); else { if (ms != null) ms.setActive(false); close(); } }
  /** Com a tela do app aberta e sem música tocando ou pausada em outro app, o botão do fone chama a Charlote. */
  private void claim() {
    if (!visible || name().isEmpty() || am.isMusicActive()) return;
    if (ms == null) {
      ms = new MediaSession(c, "Charlote");
      ms.setCallback(new MediaSession.Callback() {
        @Override public boolean onMediaButtonEvent(Intent i) { KeyEvent k = i.getParcelableExtra(Intent.EXTRA_KEY_EVENT); return k != null && key(k); }
      });
      ms.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS).setState(PlaybackState.STATE_PAUSED, 0, 0).build());
    }
    if (ms.isActive()) return;
    ms.setActive(true);
    // um instante de silêncio: é assim que o Android sabe para qual app mandar o botão
    try {
      int n = 8820; AudioTrack t = new AudioTrack(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build(),
          new AudioFormat.Builder().setSampleRate(44100).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build(), n * 2, AudioTrack.MODE_STATIC, AudioManager.AUDIO_SESSION_ID_GENERATE);
      t.write(new short[n], 0, n); t.play(); ui.postDelayed(t::release, 600);
    } catch (RuntimeException ignored) {}
  }
  private long last;
  /** Trata a tecla do fone. Devolve true quando ela foi usada aqui. */
  boolean key(KeyEvent k) {
    int code = k.getKeyCode();
    boolean mine = code == KeyEvent.KEYCODE_HEADSETHOOK || code == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE || code == KeyEvent.KEYCODE_MEDIA_PLAY || code == KeyEvent.KEYCODE_MEDIA_PAUSE;
    if (code == KeyEvent.KEYCODE_MEDIA_NEXT || code == KeyEvent.KEYCODE_MEDIA_PREVIOUS) { if (k.getAction() == KeyEvent.ACTION_DOWN && k.getRepeatCount() == 0) skip.accept(code == KeyEvent.KEYCODE_MEDIA_NEXT ? "next" : "prev"); return true; }
    if (!mine) return false;
    if (k.getAction() == KeyEvent.ACTION_DOWN && k.getRepeatCount() == 0 && SystemClock.uptimeMillis() - last > 500) { last = SystemClock.uptimeMillis(); call.run(); }
    return true;
  }
  boolean music() { return am.isMusicActive(); }
  void shut() { close(); ui.removeCallbacksAndMessages(null); if (ms != null) ms.release(); am.unregisterAudioDeviceCallback(plug); try { c.unregisterReceiver(sco); } catch (RuntimeException ignored) {} }
}
