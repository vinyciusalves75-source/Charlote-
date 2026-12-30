package br.scooterslist.app;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.location.*;
import android.os.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** GPS que continua com a tela apagada. Guarda os pontos em arquivo enquanto o app não está visível. */
public class TrackService extends Service implements LocationListener {
  static final String STOP = "br.scooterslist.app.STOP";
  static final long IDLE_MS = 15 * 60_000;
  static volatile boolean running, visible = true;
  static volatile String last;
  static volatile Sink sink;
  interface Sink { void onLoc(String json); }
  private long lastMove;

  static File file(Context c) { return new File(c.getFilesDir(), "track.txt"); }

  static synchronized String take(Context c) {
    File f = file(c);
    if (!f.exists()) return "[]";
    StringBuilder out = new StringBuilder("[");
    try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(f), StandardCharsets.UTF_8))) {
      for (String s; (s = r.readLine()) != null; ) if (s.endsWith("}")) { if (out.length() > 1) out.append(','); out.append(s); }
    } catch (IOException e) { return "[]"; }
    f.delete();
    return out.append(']').toString();
  }

  private static synchronized void append(Context c, String line) {
    File f = file(c);
    if (f.length() > 8_000_000) return;
    try (FileOutputStream o = new FileOutputStream(f, true)) { o.write((line + "\n").getBytes(StandardCharsets.UTF_8)); } catch (IOException ignored) {}
  }

  static String json(Location l) {
    boolean acc = Build.VERSION.SDK_INT >= 26 && l.hasVerticalAccuracy();
    return String.format(Locale.US, "{\"t\":%d,\"la\":%.7f,\"lo\":%.7f,\"ac\":%.1f,\"sp\":%s,\"al\":%s,\"aa\":%s,\"sa\":%s}",
        l.getTime(), l.getLatitude(), l.getLongitude(), l.getAccuracy(),
        l.hasSpeed() ? String.format(Locale.US, "%.2f", l.getSpeed()) : "null",
        l.hasAltitude() ? String.format(Locale.US, "%.1f", l.getAltitude()) : "null",
        acc ? String.format(Locale.US, "%.1f", l.getVerticalAccuracyMeters()) : "null",
        l.hasSpeedAccuracy() ? String.format(Locale.US, "%.2f", l.getSpeedAccuracyMetersPerSecond()) : "null");
  }

  @Override public IBinder onBind(Intent i) { return null; }

  static volatile boolean mic; // escutando a voz: o Android pede que o serviço avise que usa o microfone
  private Notification note;
  private void show() {
    int t = ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION; boolean m = mic && Build.VERSION.SDK_INT >= 30 && checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED;
    try { if (Build.VERSION.SDK_INT >= 29) startForeground(1, note, m ? t | ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE : t); else startForeground(1, note); }
    catch (SecurityException | IllegalStateException e) { if (m) startForeground(1, note, t); else throw e; }
  }
  @Override public int onStartCommand(Intent i, int flags, int id) {
    if (i != null && STOP.equals(i.getAction())) { stopSelf(); return START_NOT_STICKY; }
    if (running) { if (mic) show(); return START_NOT_STICKY; }
    NotificationManager nm = getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel("gps", "Gravação do percurso", NotificationManager.IMPORTANCE_LOW));
    PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
    PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, TrackService.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE);
    Notification n = new Notification.Builder(this, "gps").setSmallIcon(R.drawable.ic_note).setContentTitle("Scooters List")
        .setContentText("Gravando o percurso pelo GPS").setContentIntent(open).setOngoing(true).setGroup("gps")
        .addAction(new Notification.Action.Builder(null, "Parar", stop).build()).build();
    try {
      note = n; show();
      LocationManager lm = getSystemService(LocationManager.class);
      boolean any = false;
      for (String p : new String[]{LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER})
        if (lm.getAllProviders().contains(p)) { lm.requestLocationUpdates(p, p.equals(LocationManager.GPS_PROVIDER) ? 1000 : 5000, 0, this, Looper.getMainLooper()); any = true; }
      if (!any) { stopSelf(); return START_NOT_STICKY; }
      running = true;
      lastMove = SystemClock.elapsedRealtime();
    } catch (SecurityException | IllegalStateException e) { stopSelf(); }
    return START_NOT_STICKY;
  }

  static volatile boolean nav; // navegando: a página recebe o GPS mesmo atrás de outro app, para a voz continuar
  static volatile long movedAt; // última vez que a moto andou
  private long lastGps;
  @Override public void onLocationChanged(Location l) {
    long now = SystemClock.elapsedRealtime();
    if (LocationManager.GPS_PROVIDER.equals(l.getProvider())) lastGps = now;
    else if (lastGps != 0 && now - lastGps < 20_000) return; // rede só enquanto o GPS não responde
    last = json(l);
    if (l.hasSpeed() && l.getSpeed() > 1.2f) { lastMove = now; if (l.getSpeed() > 2.5f) movedAt = now; }
    Sink s = sink;
    if ((visible || nav) && s != null) { lastMove = Math.max(lastMove, now - IDLE_MS + 60_000); s.onLoc(last); }
    else {
      append(this, last); Avisos.late(this);
      if (now - lastMove > IDLE_MS) stopSelf();
    }
  }
  @Override public void onProviderEnabled(String p) {}
  @Override public void onProviderDisabled(String p) {}
  @Override public void onStatusChanged(String p, int s, Bundle b) {}

  @Override public void onDestroy() {
    running = false;
    getSystemService(LocationManager.class).removeUpdates(this);
    super.onDestroy();
  }
}
