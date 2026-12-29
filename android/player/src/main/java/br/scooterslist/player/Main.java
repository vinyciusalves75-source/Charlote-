package br.scooterslist.player;

import android.app.Activity;
import android.media.*;
import android.media.session.*;
import android.os.Bundle;
import android.util.Log;

public class Main extends Activity {
  private static MediaSession s;
  private static AudioTrack t;
  private static int song = 1;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    if (s != null) return;
    AudioAttributes at = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    short[] pcm = new short[44100];
    for (int i = 0; i < pcm.length; i++) pcm[i] = (short) (Math.sin(i * 0.05) * 3000);
    t = new AudioTrack.Builder().setAudioAttributes(at).setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(pcm.length * 2)
        .setAudioFormat(new AudioFormat.Builder().setSampleRate(44100).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()).build();
    t.write(pcm, 0, pcm.length); t.setLoopPoints(0, pcm.length, -1);
    s = new MediaSession(getApplicationContext(), "teste");
    s.setCallback(new MediaSession.Callback() {
      @Override public void onPlay() { Log.i("TOCADOR", "PLAY"); t.play(); state(true); }
      @Override public void onPause() { Log.i("TOCADOR", "PAUSE"); t.pause(); state(false); }
      @Override public void onSkipToNext() { Log.i("TOCADOR", "NEXT"); song++; meta(); }
      @Override public void onSkipToPrevious() { Log.i("TOCADOR", "PREV"); song--; meta(); }
    });
    s.setActive(true); meta(); t.play(); state(true);
  }
  static void meta() { s.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, "Musica " + song).putString(MediaMetadata.METADATA_KEY_ARTIST, "Artista de teste").build()); }
  static void state(boolean on) {
    s.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS)
        .setState(on ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, 0, 1).build());
  }
}
