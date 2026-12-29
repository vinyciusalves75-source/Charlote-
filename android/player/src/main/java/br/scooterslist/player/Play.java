package br.scooterslist.player;

import android.app.*;
import android.content.Intent;
import android.media.*;
import android.media.browse.MediaBrowser;
import android.media.session.*;
import android.os.Bundle;
import android.util.Log;
import java.util.*;

/** Imita um app de música comum: sessão, serviço em segundo plano e foco de áudio. */
public class Play extends android.service.media.MediaBrowserService {
  private MediaSession s; private AudioTrack t; private int song = 1; private AudioFocusRequest fr; private boolean back;
  @Override public void onCreate() {
    super.onCreate();
    AudioAttributes at = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    short[] pcm = new short[44100];
    for (int i = 0; i < pcm.length; i++) pcm[i] = (short) (Math.sin(i * 0.05) * 3000);
    t = new AudioTrack.Builder().setAudioAttributes(at).setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(pcm.length * 2)
        .setAudioFormat(new AudioFormat.Builder().setSampleRate(44100).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()).build();
    t.write(pcm, 0, pcm.length); t.setLoopPoints(0, pcm.length, -1);
    fr = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(at).setOnAudioFocusChangeListener(f -> {
      Log.i("TOCADOR", "FOCO " + f);
      if (f == AudioManager.AUDIOFOCUS_GAIN) { if (back) { back = false; t.play(); state(true); } }
      else if (f != AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK && s.getController().getPlaybackState().getState() == PlaybackState.STATE_PLAYING) { back = f == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT; t.pause(); state(false); Log.i("TOCADOR", "PAROU"); }
    }).build();
    s = new MediaSession(this, "teste");
    s.setCallback(new MediaSession.Callback() {
      @Override public void onPlay() { Log.i("TOCADOR", "PLAY"); go(); }
      @Override public void onPause() { Log.i("TOCADOR", "PAUSE"); t.pause(); state(false); }
      @Override public void onSkipToNext() { Log.i("TOCADOR", "NEXT"); song++; meta(); }
      @Override public void onSkipToPrevious() { Log.i("TOCADOR", "PREV"); song--; meta(); }
    });
    s.setActive(true); meta(); state(false); setSessionToken(s.getSessionToken());
  }
  private void go() {
    getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("t", "t", NotificationManager.IMPORTANCE_LOW));
    startForegroundService(new Intent(this, Play.class).putExtra("ja", true));
    getSystemService(AudioManager.class).requestAudioFocus(fr); t.play(); state(true);
  }
  @Override public int onStartCommand(Intent i, int f, int id) {
    getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("t", "t", NotificationManager.IMPORTANCE_LOW));
    startForeground(1, new Notification.Builder(this, "t").setSmallIcon(android.R.drawable.ic_media_play).setContentTitle("teste").build());
    if (i != null && !i.hasExtra("ja")) go();
    return START_NOT_STICKY;
  }
  @Override public BrowserRoot onGetRoot(String p, int uid, Bundle b) { return getSharedPreferences("t", 0).getBoolean("recusa", false) ? null : new BrowserRoot("r", null); }
  @Override public void onLoadChildren(String p, Result<List<MediaBrowser.MediaItem>> r) { r.sendResult(new ArrayList<>()); }
  private void meta() { s.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, "Musica " + song).putString(MediaMetadata.METADATA_KEY_ARTIST, "Artista de teste").build()); }
  private void state(boolean on) {
    s.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS)
        .setState(on ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, 0, 1).build());
  }
}
