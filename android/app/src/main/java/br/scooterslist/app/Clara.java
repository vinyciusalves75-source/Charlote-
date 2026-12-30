package br.scooterslist.app;

import java.nio.*;

/** Deixa a voz do celular nítida na rua: tira o grave que o vento cobre, realça as consoantes e nivela o volume. Só conta, sem Android, para poder ser conferida fora do celular. */
final class Clara {
  private Clara() {}
  private static double[] filter(char t, double hz, double q, double db, int rate) {
    double a = Math.pow(10, db / 40), w = 2 * Math.PI * hz / rate, c = Math.cos(w), al = Math.sin(w) / 2 / q, k = 2 * Math.sqrt(a) * al, b0, b1, b2, a0, a1, a2;
    if (t == 'h') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (t == 'p') { b0 = 1 + al * a; b1 = -2 * c; b2 = 1 - al * a; a0 = 1 + al / a; a1 = b1; a2 = 1 - al / a; }
    else { b0 = a * ((a + 1) + (a - 1) * c + k); b1 = -2 * a * ((a - 1) + (a + 1) * c); b2 = a * ((a + 1) + (a - 1) * c - k); a0 = (a + 1) - (a - 1) * c + k; a1 = 2 * ((a - 1) - (a + 1) * c); a2 = (a + 1) - (a - 1) * c - k; }
    return new double[] {b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0};
  }
  private static void pass(double[] x, double[] f) { double x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (int i = 0; i < x.length; i++) { double v = x[i], y = f[0] * v + f[1] * x1 + f[2] * x2 - f[3] * y1 - f[4] * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y; } }
  private static double top(double[] x) { double m = 1e-9; for (double v : x) m = Math.max(m, Math.abs(v)); return m; }

  /** Recebe o som de 16 bits e devolve do mesmo tamanho. nivel: 0 normal, 1 alto, 2 máximo. bt: caixa Bluetooth, com menos agudo para não chiar. */
  static short[] make(short[] in, int rate, int level, boolean bt) {
    double[] x = new double[in.length]; for (int i = 0; i < x.length; i++) x[i] = in[i] / 32768d; if (top(x) < 0.001) return in;
    double[][] f = {filter('h', 260, .707, 0, rate), filter('h', 260, .707, 0, rate), filter('p', 420, .9, -7, rate), filter('p', 2700, .7, bt ? 8.5 : 11.5, rate), filter('s', bt ? 3800 : 4200, .7, bt ? 5.5 : 10.5, rate), filter('s', 7000, .7, bt ? -9 : 0, rate)};
    for (double[] g : f) pass(x, g);
    double k = .7 / top(x), e = 0, g1 = 1, ca = Math.exp(-1 / (.004 * rate)), cr = Math.exp(-1 / (.09 * rate));
    for (int i = 0; i < x.length; i++) { double v = x[i] * k, a = Math.abs(v), c = a > e ? ca : cr; e = c * e + (1 - c) * a; if ((i & 15) == 0) { double d = 20 * Math.log10(e + 1e-9) + 24; g1 = d > 0 ? Math.pow(10, -d * (1 - 1 / 3.5) / 20) : 1; } x[i] = v * g1; }
    double push = (level >= 2 ? (bt ? 1.15 : 1.6) : level == 1 ? (bt ? 1 : 1.25) : .9) / top(x); short[] out = new short[x.length];
    for (int i = 0; i < x.length; i++) out[i] = (short) Math.round(Math.tanh(x[i] * push) * .97 * 32767);
    return out;
  }
  /** Lê um WAV de 16 bits; null quando é outro formato. Devolve {taxa, canais, início, tamanho}. */
  static int[] head(byte[] w) {
    if (w.length < 46 || w[0] != 'R' || w[8] != 'W') return null; ByteBuffer b = ByteBuffer.wrap(w).order(ByteOrder.LITTLE_ENDIAN); int p = 12, rate = 0, ch = 0, bits = 0, kind = 0;
    while (p + 8 <= w.length) {
      int id = b.getInt(p), n = b.getInt(p + 4);
      if (id == 0x20746d66) { kind = b.getShort(p + 8); ch = b.getShort(p + 10); rate = b.getInt(p + 12); bits = b.getShort(p + 22); }
      else if (id == 0x61746164) { int len = n <= 0 || p + 8L + n > w.length ? w.length - p - 8 : n; return (kind == 1 || kind == -2) && bits == 16 && rate > 0 && (ch == 1 || ch == 2) ? new int[] {rate, ch, p + 8, len} : null; }
      if (n < 0) return null; p += 8 + n + (n & 1);
    }
    return null;
  }
  static short[] pcm(byte[] w, int[] h) { short[] s = new short[h[3] / 2]; ByteBuffer.wrap(w, h[2], s.length * 2).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer().get(s); if (h[1] == 1) return s; short[] m = new short[s.length / 2]; for (int i = 0; i < m.length; i++) m[i] = (short) ((s[2 * i] + s[2 * i + 1]) / 2); return m; }
}
