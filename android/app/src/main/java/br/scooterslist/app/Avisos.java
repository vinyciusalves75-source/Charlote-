package br.scooterslist.app;

import android.app.*;
import android.content.*;
import android.graphics.BitmapFactory;
import android.os.SystemClock;
import java.util.*;
import org.json.*;

/** Avisos da Charlote: um por vez, só no horário escolhido, em silêncio durante o passeio. */
public class Avisos extends BroadcastReceiver {
  static final String TOCAR = "br.scooterslist.app.AVISO", FECHAR = "br.scooterslist.app.FECHAR";
  private static final int ID = 7;
  // título, texto, tela que abre, botão
  static final String[][] P = {
    {"Charlote", "Oi! Já verificou se a bateria da sua scooter está carregada? 🔋", "bateria", "Ver bateria"},
    {"Vai sair hoje? 🌦️", "Me pergunte sobre o clima antes de ligar a scooter.", "clima", "Ver o clima"},
    {"Pneu murcho gasta mais bateria", "Quando foi a última calibragem? Vamos conferir juntos.", "checklist", "Abrir checklist"},
    {"Capacete no lugar? 🛵", "E bem afivelado? Eu já estou com o meu!", "inicio", ""},
    {"Testou os freios hoje?", "Aperte os dois antes de sair.", "checklist", "Abrir checklist"},
    {"Farol, setas e luz de freio 💡", "Tudo acendendo? Vale um teste rápido.", "checklist", "Abrir checklist"},
    {"Um minuto de checklist evita dor de cabeça", "Vamos conferir juntos? ✅", "checklist", "Abrir checklist"},
    {"Quer ir mais longe?", "Acelere aos poucos, que a carga rende mais.", "inicio", ""},
    {"Chegou de um passeio longo?", "Deixe a bateria esfriar antes de carregar.", "bateria", "Ver bateria"},
    {"Scooter parada há dias também perde carga", "Dê uma olhada na bateria.", "bateria", "Ver bateria"},
    {"Pegou chuva? 🌧️", "Seque a entrada de carga antes de ligar o carregador.", "inicio", ""},
    {"Onde você estacionou? 📍", "Salve o local, que eu te ajudo a voltar até a scooter.", "salvar", "Salvar local"},
    {"Ouviu um barulho estranho?", "Me conta, que eu ajudo a descobrir.", "charlote", "Falar com ela"},
    {"Quantos km você já rodou este mês?", "Eu tenho a resposta! 📊", "historico", "Ver histórico"},
    {"Bora rodar com a sua música preferida?", "Eu dou o play. 🎵", "musica", "Abrir música"},
  };

  static SharedPreferences pref(Context c) { return c.getSharedPreferences("avisos", 0); }

  static void save(Context c, String json) throws JSONException {
    JSONObject j = new JSONObject(json);
    pref(c).edit().putBoolean("on", j.optBoolean("on")).putInt("every", Math.max(10, Math.min(1440, j.optInt("every", 180))))
        .putInt("from", Math.max(0, Math.min(23, j.optInt("from", 8)))).putInt("to", Math.max(1, Math.min(24, j.optInt("to", 21)))).putBoolean("ride", j.optBoolean("ride", true)).apply();
    plan(c, 0);
  }

  /** Próximo horário, sempre dentro da janela escolhida. */
  static long next(long now, int minutes, int from, int to) {
    Calendar k = Calendar.getInstance(); k.setTimeInMillis(now + minutes * 60_000L);
    int h = k.get(Calendar.HOUR_OF_DAY);
    if (h >= from && h < to) return k.getTimeInMillis();
    if (h >= to) k.add(Calendar.DAY_OF_MONTH, 1);
    k.set(Calendar.HOUR_OF_DAY, from); k.set(Calendar.MINUTE, 5); k.set(Calendar.SECOND, 0);
    return k.getTimeInMillis();
  }

  static void plan(Context c, int minutes) {
    SharedPreferences p = pref(c);
    AlarmManager a = c.getSystemService(AlarmManager.class);
    PendingIntent i = PendingIntent.getBroadcast(c, 1, new Intent(c, Avisos.class).setAction(TOCAR), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    a.cancel(i);
    if (!p.getBoolean("on", false)) return;
    a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next(System.currentTimeMillis(), minutes > 0 ? minutes : p.getInt("every", 180), p.getInt("from", 8), p.getInt("to", 21)), i);
  }

  /** Sorteia sem repetir até usar todas. */
  private static int pick(Context c) {
    SharedPreferences p = pref(c);
    List<String> bag = new ArrayList<>(Arrays.asList(p.getString("bag", "").split(",")));
    bag.removeIf(String::isEmpty);
    if (bag.isEmpty()) { for (int i = 0; i < P.length; i++) bag.add(String.valueOf(i)); Collections.shuffle(bag); if (bag.get(0).equals(p.getString("last", ""))) Collections.reverse(bag); }
    String n = bag.remove(0);
    p.edit().putString("bag", String.join(",", bag)).putString("last", n).apply();
    return Integer.parseInt(n);
  }

  static void show(Context c) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel("charlote", "Avisos da Charlote", NotificationManager.IMPORTANCE_DEFAULT));
    String[] m = P[pick(c)];
    PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).putExtra("aviso", m[2]), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    Notification.Builder b = new Notification.Builder(c, "charlote").setSmallIcon(R.drawable.ic_note).setColor(0xFFFF2D8A)
        .setLargeIcon(BitmapFactory.decodeResource(c.getResources(), R.drawable.charlote)).setContentTitle(m[0]).setContentText(m[1])
        .setStyle(new Notification.BigTextStyle().bigText(m[1])).setContentIntent(open).setAutoCancel(true).setGroup("charlote");
    if (!m[3].isEmpty()) b.addAction(new Notification.Action.Builder(null, m[3], open).build())
        .addAction(new Notification.Action.Builder(null, "Agora não", PendingIntent.getBroadcast(c, 3, new Intent(c, Avisos.class).setAction(FECHAR), PendingIntent.FLAG_IMMUTABLE)).build());
    nm.notify(ID, b.build());
  }
  static void clear(Context c) { c.getSystemService(NotificationManager.class).cancel(ID); }

  static boolean moving() { return TrackService.movedAt != 0 && SystemClock.elapsedRealtime() - TrackService.movedAt < 5 * 60_000; }

  @Override public void onReceive(Context c, Intent i) {
    String a = String.valueOf(i.getAction());
    if (a.equals(FECHAR)) { clear(c); return; }
    if (a.equals(TOCAR)) {
      SharedPreferences p = pref(c);
      if (!p.getBoolean("on", false)) return;
      int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
      if (p.getBoolean("ride", true) && moving()) { plan(c, 10); return; }
      if (!TrackService.visible && h >= p.getInt("from", 8) && h < p.getInt("to", 21)) show(c);
    }
    plan(c, 0); // também depois de reiniciar o celular ou atualizar o app
  }
}
