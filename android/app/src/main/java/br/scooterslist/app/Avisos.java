package br.scooterslist.app;

import android.app.*;
import android.content.*;
import android.graphics.BitmapFactory;
import android.os.SystemClock;
import java.util.*;
import org.json.*;

/** Avisos da Charlote: um por vez, só no horário escolhido, em silêncio durante o passeio. */
public class Avisos extends BroadcastReceiver {
  static final String TOCAR = "br.scooterslist.app.AVISO", FECHAR = "br.scooterslist.app.FECHAR", CERTO = "br.scooterslist.app.CERTO";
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

  /** true só enquanto a tela do app está aberta. Num processo novo, acordado pelo Android, começa em false. */
  static volatile boolean open;

  static SharedPreferences pref(Context c) { return c.getSharedPreferences("avisos", 0); }

  static void save(Context c, String json) throws JSONException {
    JSONObject j = new JSONObject(json); SharedPreferences p = pref(c);
    boolean on = j.optBoolean("on"); int every = Math.max(10, Math.min(1440, j.optInt("every", 180))), from = Math.max(0, Math.min(23, j.optInt("from", 8))), to = Math.max(1, Math.min(24, j.optInt("to", 21)));
    boolean same = p.contains("on") && p.getBoolean("on", false) == on && p.getInt("every", 0) == every && p.getInt("from", -1) == from && p.getInt("to", -1) == to;
    p.edit().putBoolean("on", on).putInt("every", every).putInt("from", from).putInt("to", to).putBoolean("ride", j.optBoolean("ride", true)).apply();
    // abrir o app não pode recomeçar a contagem: só uma escolha nova recomeça
    planSmart(c);
    if (same) ensure(c); else plan(c, p.contains("at") && on ? 0 : Math.min(every, 20));
  }

  /** Próximo horário, sempre dentro da janela escolhida. */
  static long next(long now, int minutes, int from, int to) {
    Calendar k = Calendar.getInstance(); k.setTimeInMillis(now + minutes * 60_000L);
    int h = k.get(Calendar.HOUR_OF_DAY);
    if (h >= from && h < to) return k.getTimeInMillis();
    if (h >= to) k.add(Calendar.DAY_OF_MONTH, 1);
    k.set(Calendar.HOUR_OF_DAY, from); k.set(Calendar.MINUTE, 5); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0);
    return k.getTimeInMillis();
  }

  private static void set(Context c, long at) {
    AlarmManager a = c.getSystemService(AlarmManager.class);
    PendingIntent i = PendingIntent.getBroadcast(c, 1, new Intent(c, Avisos.class).setAction(TOCAR), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    a.cancel(i); pref(c).edit().putLong("at", at).apply();
    if (at > 0) a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, i);
  }
  static void plan(Context c, int minutes) {
    SharedPreferences p = pref(c);
    set(c, !p.getBoolean("on", false) ? 0 : next(System.currentTimeMillis(), minutes > 0 ? minutes : p.getInt("every", 180), p.getInt("from", 8), p.getInt("to", 21)));
  }
  /** Garante o alarme sem mexer no horário já marcado. Se o horário passou com o celular desligado, avisa logo. */
  static void ensure(Context c) {
    planSmart(c); SharedPreferences p = pref(c); if (!p.getBoolean("on", false)) { set(c, 0); return; }
    long at = p.getLong("at", 0), now = System.currentTimeMillis();
    if (at > now && at <= next(now, p.getInt("every", 180), p.getInt("from", 8), p.getInt("to", 21)) + 1000) set(c, at); else plan(c, at > 0 ? 2 : Math.min(20, p.getInt("every", 180)));
  }
  /** Chegou a hora: mostra, ou deixa para daqui a pouco se a pessoa está no app ou pilotando. */
  static void fire(Context c) {
    SharedPreferences p = pref(c); if (!p.getBoolean("on", false)) return;
    int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
    if (open || p.getBoolean("ride", true) && moving()) { plan(c, 10); return; }
    if (h >= p.getInt("from", 8) && h < p.getInt("to", 21)) show(c);
    plan(c, 0);
  }
  /** Chamado pelo GPS em segundo plano: se o Android atrasou o alarme, avisa mesmo assim. */
  static void late(Context c) { long s = pref(c).getLong("smartAt", 0); if (s > 0 && System.currentTimeMillis() - s > 90_000) fireSmart(c); long at = pref(c).getLong("at", 0); if (at > 0 && System.currentTimeMillis() - at > 90_000) fire(c); }

  // ---- avisos com hora certa (carga, chuva, manutenção, resumo): o app calcula, o Android entrega ----
  static void smart(Context c, String json) { pref(c).edit().putString("smart", json).apply(); planSmart(c); }
  private static JSONArray smartList(Context c) { try { return new JSONArray(pref(c).getString("smart", "[]")); } catch (JSONException e) { return new JSONArray(); } }
  private static boolean told(Context c, String key) { return Arrays.asList(pref(c).getString("told", "").split("\n")).contains(key); }
  private static void setSmart(Context c, long at) {
    AlarmManager a = c.getSystemService(AlarmManager.class);
    PendingIntent i = PendingIntent.getBroadcast(c, 5, new Intent(c, Avisos.class).setAction(CERTO), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    a.cancel(i); pref(c).edit().putLong("smartAt", at).apply();
    if (at > 0) a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, i);
  }
  static void planSmart(Context c) { planSmart(c, 0); }
  private static void planSmart(Context c, long notBefore) {
    long best = 0, now = System.currentTimeMillis(); JSONArray l = smartList(c);
    if (pref(c).getBoolean("on", false)) for (int i = 0; i < l.length(); i++) {
      JSONObject o = l.optJSONObject(i); if (o == null || o.optLong("until") <= now || told(c, o.optString("key"))) continue;
      long at = Math.max(o.optLong("at"), Math.max(notBefore, now + 1000)); if (at < o.optLong("until") && (best == 0 || at < best)) best = at;
    }
    setSmart(c, best);
  }
  /** Um aviso por vez. Com o app aberto ou a scooter andando, espera dez minutos. */
  static void fireSmart(Context c) {
    long now = System.currentTimeMillis(); SharedPreferences p = pref(c); if (!p.getBoolean("on", false)) { setSmart(c, 0); return; }
    if (open || p.getBoolean("ride", true) && moving()) { planSmart(c, now + 600_000); return; }
    JSONArray l = smartList(c);
    for (int i = 0; i < l.length(); i++) {
      JSONObject o = l.optJSONObject(i); if (o == null || o.optLong("at") > now + 2000 || o.optLong("until") <= now || told(c, o.optString("key"))) continue;
      List<String> t = new ArrayList<>(Arrays.asList(p.getString("told", "").split("\n"))); t.add(o.optString("key")); while (t.size() > 40) t.remove(0);
      p.edit().putString("told", String.join("\n", t)).apply();
      post(c, 40 + i, o.optString("title"), o.optString("text"), o.optString("screen"), "Ver");
      break;
    }
    planSmart(c, now + 600_000);
  }
  private static void channel(Context c) { c.getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("charlote", "Avisos da Charlote", NotificationManager.IMPORTANCE_DEFAULT)); }
  private static void post(Context c, int id, String title, String text, String screen, String button) {
    channel(c);
    PendingIntent open = PendingIntent.getActivity(c, 100 + id, new Intent(c, MainActivity.class).putExtra("aviso", screen), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    c.getSystemService(NotificationManager.class).notify(id, new Notification.Builder(c, "charlote").setSmallIcon(R.drawable.ic_note).setColor(0xFFFF2D8A)
        .setLargeIcon(BitmapFactory.decodeResource(c.getResources(), R.drawable.charlote)).setContentTitle(title).setContentText(text)
        .setStyle(new Notification.BigTextStyle().bigText(text)).setContentIntent(open).setAutoCancel(true).setShowWhen(true)
        .addAction(new Notification.Action.Builder(null, button, open).build()).build());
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

  static String show(Context c) {
    NotificationManager nm = c.getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel("charlote", "Avisos da Charlote", NotificationManager.IMPORTANCE_DEFAULT));
    // cada aviso sai como novo: alguns celulares não trocam o texto de um aviso que já está na barra
    clear(c); int k = pick(c); String[] m = P[k];
    PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).putExtra("aviso", m[2]), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    Notification.Builder b = new Notification.Builder(c, "charlote").setSmallIcon(R.drawable.ic_note).setColor(0xFFFF2D8A)
        .setLargeIcon(BitmapFactory.decodeResource(c.getResources(), R.drawable.charlote)).setContentTitle(m[0]).setContentText(m[1])
        .setStyle(new Notification.BigTextStyle().bigText(m[1])).setContentIntent(open).setAutoCancel(true).setWhen(System.currentTimeMillis()).setShowWhen(true);
    if (!m[3].isEmpty()) b.addAction(new Notification.Action.Builder(null, m[3], open).build())
        .addAction(new Notification.Action.Builder(null, "Agora não", PendingIntent.getBroadcast(c, 3, new Intent(c, Avisos.class).setAction(FECHAR), PendingIntent.FLAG_IMMUTABLE)).build());
    nm.notify(ID + 1 + k, b.build());
    return m[0] + " " + m[1];
  }
  static void clear(Context c) { NotificationManager nm = c.getSystemService(NotificationManager.class); for (int i = 0; i <= P.length; i++) nm.cancel(ID + i); }

  static boolean moving() { return TrackService.movedAt != 0 && SystemClock.elapsedRealtime() - TrackService.movedAt < 5 * 60_000; }

  @Override public void onReceive(Context c, Intent i) {
    String a = String.valueOf(i.getAction());
    if (a.equals(FECHAR)) { clear(c); return; }
    if (a.equals(TOCAR)) { fire(c); return; }
    if (a.equals(CERTO)) { fireSmart(c); return; }
    ensure(c); // depois de reiniciar o celular ou atualizar o app
  }
}
