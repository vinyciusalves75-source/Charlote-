package br.scooterslist.player;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;

public class Main extends Activity {
  @Override protected void onCreate(Bundle b) { super.onCreate(b); at(getIntent()); }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); at(i); }
  private void at(Intent i) {
    if (i.hasExtra("recusa")) getSharedPreferences("t", 0).edit().putBoolean("recusa", i.getBooleanExtra("recusa", false)).commit();
    startForegroundService(new Intent(this, Play.class));
  }
}
