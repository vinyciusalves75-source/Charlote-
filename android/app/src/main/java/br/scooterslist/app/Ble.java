package br.scooterslist.app;

import android.annotation.SuppressLint;
import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.Context;
import android.os.*;
import android.util.Base64;
import java.util.*;
import org.json.*;

/** Bluetooth de dados (BLE), para painéis de moto compatíveis. Uma operação por vez, controlada pela página. */
@SuppressLint("MissingPermission")
class Ble extends BluetoothGattCallback {
  interface Out { void event(String name, JSONObject data); }
  private static final UUID CCC = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
  private final Context c; private final Out out; private final Handler h = new Handler(Looper.getMainLooper());
  private final BluetoothAdapter ad;
  private BluetoothGatt gatt; private ScanCallback scan;
  private String addr; private int tries; private boolean ready; // a 1ª tentativa logo depois da busca costuma falhar no Android: repete aqui, sem incomodar
  Ble(Context c, Out out) { this.c = c; this.out = out; BluetoothManager m = c.getSystemService(BluetoothManager.class); ad = m == null ? null : m.getAdapter(); }

  private void send(String op, boolean ok, Object value) {
    try { out.event("ble", new JSONObject().put("op", op).put("ok", ok).put("value", value == null ? JSONObject.NULL : value)); } catch (JSONException ignored) {}
  }
  private static String b64(byte[] b) { return b == null ? "" : Base64.encodeToString(b, Base64.NO_WRAP); }

  void scan(boolean on) {
    BluetoothLeScanner s = ad == null || !ad.isEnabled() ? null : ad.getBluetoothLeScanner();
    if (!on || scan != null) { if (s != null && scan != null) s.stopScan(scan); scan = null; if (!on) return; }
    if (s == null) { send("scan", false, "desligado"); return; }
    scan = new ScanCallback() {
      @Override public void onScanResult(int t, ScanResult r) {
        String n = r.getScanRecord() == null ? null : r.getScanRecord().getDeviceName();
        if (n == null) n = r.getDevice().getName();
        try { out.event("scan", new JSONObject().put("id", r.getDevice().getAddress()).put("name", n == null ? "" : n).put("rssi", r.getRssi())); } catch (JSONException ignored) {}
      }
      @Override public void onScanFailed(int e) { send("scan", false, "erro " + e); }
    };
    s.startScan(null, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), scan);
  }
  void connect(String addr) {
    scan(false);
    if (ad == null || !BluetoothAdapter.checkBluetoothAddress(addr)) { send("connect", false, "aparelho inválido"); return; }
    close(); this.addr = addr; tries = 0; h.postDelayed(open, 400); // o rádio precisa de um instante para sair da busca
  }
  private final Runnable open = this::openNow;
  private void openNow() { if (addr == null || ad == null) return; ready = false; tries++; gatt = ad.getRemoteDevice(addr).connectGatt(c, false, this, BluetoothDevice.TRANSPORT_LE); if (gatt == null) send("connect", false, "aparelho inválido"); }
  void close() { h.removeCallbacks(open); addr = null; if (gatt != null) { gatt.disconnect(); gatt.close(); gatt = null; } }

  @Override public void onConnectionStateChange(BluetoothGatt g, int st, int state) {
    h.post(() -> {
      if (g != gatt) return;
      if (state == BluetoothProfile.STATE_CONNECTED) { g.requestConnectionPriority(BluetoothGatt.CONNECTION_PRIORITY_HIGH); h.postDelayed(() -> { if (g == gatt && !ready && !g.discoverServices()) send("connect", false, "serviços"); }, 350); }
      else if (state == BluetoothProfile.STATE_DISCONNECTED) { g.close(); gatt = null; if (!ready && addr != null && tries < 3) { h.postDelayed(open, 500L * tries); return; } send("connect", false, "código " + st); out.event("bleLost", new JSONObject()); }
    });
  }
  @Override public void onServicesDiscovered(BluetoothGatt g, int st) {
    JSONArray all = new JSONArray();
    try {
      for (BluetoothGattService s : g.getServices()) {
        JSONArray cs = new JSONArray();
        for (BluetoothGattCharacteristic x : s.getCharacteristics()) cs.put(new JSONObject().put("uuid", x.getUuid().toString()).put("p", x.getProperties()));
        all.put(new JSONObject().put("uuid", s.getUuid().toString()).put("chars", cs));
      }
    } catch (JSONException ignored) {}
    ready = st == 0; send("connect", st == 0, all);
  }
  private BluetoothGattCharacteristic find(String s, String x) {
    if (gatt == null) return null;
    BluetoothGattService v = gatt.getService(UUID.fromString(s));
    return v == null ? null : v.getCharacteristic(UUID.fromString(x));
  }
  void read(String s, String x) { BluetoothGattCharacteristic k = find(s, x); if (k == null || !gatt.readCharacteristic(k)) send("read", false, null); }
  void write(String s, String x, String data, boolean noReply) {
    BluetoothGattCharacteristic k = find(s, x);
    if (k == null) { send("write", false, null); return; }
    k.setWriteType(noReply ? BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE : BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT);
    k.setValue(Base64.decode(data, Base64.NO_WRAP));
    if (!gatt.writeCharacteristic(k)) send("write", false, null);
  }
  void notifyOn(String s, String x) {
    BluetoothGattCharacteristic k = find(s, x);
    BluetoothGattDescriptor d = k == null ? null : k.getDescriptor(CCC);
    if (d == null || !gatt.setCharacteristicNotification(k, true)) { send("notify", false, null); return; }
    d.setValue((k.getProperties() & BluetoothGattCharacteristic.PROPERTY_NOTIFY) != 0 ? BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE : BluetoothGattDescriptor.ENABLE_INDICATION_VALUE);
    if (!gatt.writeDescriptor(d)) send("notify", false, null);
  }
  @Override public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic x, int st) { send("read", st == 0, b64(x.getValue())); }
  @Override public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic x, int st) { send("write", st == 0, null); }
  @Override public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int st) { send("notify", st == 0, null); }
  @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic x) {
    try { out.event("bleData", new JSONObject().put("uuid", x.getUuid().toString()).put("value", b64(x.getValue()))); } catch (JSONException ignored) {}
  }
}
