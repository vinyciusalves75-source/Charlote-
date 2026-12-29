// Ponte com o Android: dá ao app, dentro do APK, os recursos que o Chrome daria.
(() => {
  const N = window.ScootersNative;
  if (!N) return;
  document.documentElement.classList.add('native');
  const on = {};
  window.__nat = (name, data) => { for (const f of [...(on[name] || [])]) f(data); };
  window.natOn = (name, f) => { (on[name] = on[name] || []).push(f); };
  window.natOff = (name, f) => { on[name] = (on[name] || []).filter((x) => x !== f); };
  window.natOnce = (name, ms) => new Promise((ok) => { const f = (d) => { clearTimeout(t); natOff(name, f); ok(d); }, t = setTimeout(() => f(null), ms); natOn(name, f); });
  const once = (name) => new Promise((ok) => { const f = (d) => { on[name] = on[name].filter((x) => x !== f); ok(d); }; natOn(name, f); });
  const def = (o, k, v) => Object.defineProperty(o, k, { value: v, configurable: true, writable: true });

  // permissões: pede uma de cada vez
  let queue = Promise.resolve();
  const asked = new Set();
  window.natAsk = (k) => { queue = queue.then(async () => { if (N.has(k) || asked.has(k)) return N.has(k); asked.add(k); const p = once('perm'); N.ask(k); await p; return N.has(k); }); return queue; };

  // GPS
  const pos = (j) => ({ timestamp: j.t, coords: { latitude: j.la, longitude: j.lo, accuracy: j.ac, speed: j.sp, altitude: j.al, altitudeAccuracy: j.aa, speedAccuracy: j.sa, heading: null } });
  window.natPos = pos;
  const watchers = new Map();
  let wid = 0, last = null;
  natOn('loc', (j) => { last = pos(j); for (const f of [...watchers.values()]) f(last); });
  const start = async () => { if (!await natAsk('loc')) return false; if (!N.gpsOn()) return false; N.gps(true); return true; };
  def(navigator, 'geolocation', {
    watchPosition(ok, no) { const id = ++wid; watchers.set(id, ok); start().then((y) => { if (!y && no) no({ code: 1, message: 'GPS' }); }); return id; },
    clearWatch(id) { watchers.delete(id); },
    getCurrentPosition(ok, no, o = {}) {
      if (!last && N.lastLoc()) last = pos(JSON.parse(N.lastLoc()));
      if (last && Date.now() - last.timestamp <= Math.max(o.maximumAge || 0, 2000)) { setTimeout(() => ok(last), 0); return; }
      const id = ++wid; let done = false;
      const end = (f, v) => { if (done) return; done = true; watchers.delete(id); clearTimeout(t); if (f) f(v); };
      const t = setTimeout(() => end(no, { code: 3, message: 'tempo' }), o.timeout || 20000);
      watchers.set(id, (p) => end(ok, p));
      start().then((y) => { if (!y) end(no, { code: 1, message: 'GPS' }); });
    }
  });

  // tela ligada, digital ou rosto, copiar
  def(navigator, 'wakeLock', { request: async () => { N.keepOn(true); return { release: async () => N.keepOn(false) }; } });
  let bid = 0;
  const bio = async (title) => { const id = ++bid; const r = new Promise((ok) => natOn('bio', (d) => { if (d.id === id) ok(d.ok); })); N.bio(id, title); if (!await r) throw new Error('biometria'); };
  def(navigator, 'credentials', {
    create: async () => { await bio('Ativar bloqueio'); return { rawId: crypto.getRandomValues(new Uint8Array(16)).buffer }; },
    get: async () => { await bio('Abrir o Scooters List'); return {}; }
  });
  def(navigator, 'clipboard', { writeText: async (t) => N.copy(t) });
  window.open = (u) => { N.openUrl(String(u)); return null; };

  // ouvir
  let hearing = null;
  natOn('sr', (d) => {
    const r = hearing; hearing = null;
    if (!r) return;
    if (d.type === 'result') { if (r.onresult) r.onresult({ results: [[{ transcript: d.text }]] }); } else if (r.onerror) r.onerror({ error: d.error });
    if (r.onend) r.onend();
  });
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() { hearing = this; natAsk('mic').then((y) => { if (hearing !== this) return; if (y) N.listen(this.lang || 'pt-BR'); else __nat('sr', { type: 'error', error: 'not-allowed' }); }); }
    stop() { this.abort(); }
    abort() { if (hearing !== this) return; hearing = null; N.stopListen(); if (this.onend) setTimeout(() => this.onend(), 0); }
  };

  // falar
  let list = [], uid = 0; const live = new Map();
  const synth = {
    onvoiceschanged: null, getVoices: () => list,
    speak(u) { const id = 'u' + ++uid; live.set(id, u); N.say(id, u.text, u.lang || 'pt-BR', u.voice ? u.voice.name : '', u.pitch || 1, u.rate || 1); },
    cancel() { N.hush(); }
  };
  natOn('voices', (v) => { list = v; if (synth.onvoiceschanged) synth.onvoiceschanged(); });
  natOn('tts', (id) => { const u = live.get(id); live.delete(id); if (u && u.onend) u.onend(); });
  def(window, 'speechSynthesis', synth);
  def(window, 'SpeechSynthesisUtterance', class { constructor(t) { this.text = t; this.pitch = 1; this.rate = 1; } });
  N.ttsInit();

  // Bluetooth de dados (BLE)
  const full = (u) => { const names = { battery_service: 0x180f, device_information: 0x180a }; if (names[u]) u = names[u]; return typeof u === 'number' ? '0000' + u.toString(16).padStart(4, '0') + '-0000-1000-8000-00805f9b34fb' : u; };
  const bytes = (b) => new DataView(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer);
  let chain = Promise.resolve(), chars = new Map(), nowDev = null;
  const op = (name, run, ms = 12000) => {
    const p = chain.then(() => new Promise((ok, no) => {
      const f = (d) => { if (d.op !== name) return; end(); if (d.ok) ok(d.value); else no(new Error(String(d.value || 'falhou'))); };
      const t = setTimeout(() => { end(); no(new Error('tempo esgotado')); }, ms);
      const end = () => { clearTimeout(t); on.ble = on.ble.filter((x) => x !== f); };
      natOn('ble', f); run();
    }));
    chain = p.catch(() => {});
    return p;
  };
  natOn('bleData', (d) => { const c = chars.get(d.uuid); if (!c) return; c.value = bytes(d.value); for (const f of c.fs) f({ target: c }); });
  natOn('bleLost', () => { const d = nowDev; nowDev = null; if (d) { const was = d.gatt.connected; d.gatt.connected = false; if (was && d.ongattserverdisconnected) d.ongattserverdisconnected(); } });
  function makeDevice(id, name) {
    const d = { id, name, ongattserverdisconnected: null };
    d.gatt = {
      connected: false, list: [],
      async connect() {
        if (!await natAsk('bt')) throw new Error('permita o Bluetooth para o app');
        nowDev = d; chars = new Map();
        this.list = (await op('connect', () => N.bleConnect(id), 20000)).map((s) => {
          const sv = { uuid: s.uuid };
          sv.list = s.chars.map((c) => {
            const ch = { uuid: c.uuid, fs: [], value: null, properties: { read: !!(c.p & 2), writeWithoutResponse: !!(c.p & 4), write: !!(c.p & 8), notify: !!(c.p & 16), indicate: !!(c.p & 32) },
              addEventListener(_, f) { this.fs.push(f); },
              async startNotifications() { await op('notify', () => N.bleNotify(s.uuid, c.uuid)); return this; },
              async readValue() { return (this.value = bytes(await op('read', () => N.bleRead(s.uuid, c.uuid)))); },
              writeValueWithoutResponse(v) { return op('write', () => N.bleWrite(s.uuid, c.uuid, btoa(String.fromCharCode(...new Uint8Array(v.buffer || v))), true)); },
              writeValue(v) { return op('write', () => N.bleWrite(s.uuid, c.uuid, btoa(String.fromCharCode(...new Uint8Array(v.buffer || v))), false)); } };
            chars.set(c.uuid, ch); return ch;
          });
          sv.getCharacteristics = async () => sv.list;
          sv.getCharacteristic = async (u) => { const c = sv.list.find((x) => x.uuid === full(u)); if (!c) throw new Error('sem ' + u); return c; };
          return sv;
        });
        this.connected = true; return this;
      },
      disconnect() { const was = this.connected; this.connected = false; if (nowDev === d) nowDev = null; N.bleClose(); if (was && d.ongattserverdisconnected) setTimeout(() => d.ongattserverdisconnected(), 0); },
      async getPrimaryServices() { return this.list; },
      async getPrimaryService(u) { const s = this.list.find((x) => x.uuid === full(u)); if (!s) throw new Error('sem ' + u); return s; }
    };
    return d;
  }
  def(navigator, 'bluetooth', {
    addEventListener() {},
    async getDevices() { try { const id = localStorage.getItem('scooters-last'); return id && N.has('bt') ? [makeDevice(id, localStorage.getItem('scooters-last-name') || '')] : []; } catch (e) { return []; } },
    requestDevice() {
      return new Promise(async (ok, no) => {
        if (!await natAsk('bt')) { no(new Error('permita o Bluetooth para o app')); return; }
        const box = document.createElement('dialog'), found = new Map();
        box.className = 'sheet'; box.id = 'ble-pick';
        box.innerHTML = '<div class="trip-head"><h2>Escolha o painel da scooter</h2><button type="button" class="x" aria-label="Fechar">✕</button></div><p class="note">Procurando aparelhos de dados por perto...</p><div></div><details><summary>Aparelhos sem nome</summary></details>';
        const rows = box.querySelector('p + div'), rest = box.lastElementChild;
        const seen = (d) => {
          if (found.has(d.id)) { if (d.name) { const b = found.get(d.id); b.firstChild.textContent = d.name; rows.prepend(b); } return; }
          const b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('small');
          b.type = 'button'; n.textContent = d.name || 'Aparelho sem nome'; s.textContent = d.id; b.append(n, s);
          b.onclick = () => end(() => { try { localStorage.setItem('scooters-last-name', n.textContent); } catch (e) {} ok(makeDevice(d.id, n.textContent)); });
          found.set(d.id, b); if (d.name) rows.prepend(b); else rest.append(b);
        };
        const fail = (d) => { if (d.op === 'scan' && !d.ok) box.querySelector('p').textContent = d.value === 'desligado' ? 'O Bluetooth do celular está desligado. Ligue e tente de novo.' : 'Não consegui procurar: ' + d.value; };
        const end = (f) => { N.scan(false); on.scan = (on.scan || []).filter((x) => x !== seen); on.ble = on.ble.filter((x) => x !== fail); box.remove(); f(); };
        const cancel = () => end(() => no(new DOMException('cancelado', 'NotFoundError')));
        box.querySelector('.x').onclick = cancel; box.oncancel = cancel;
        natOn('scan', seen); natOn('ble', fail);
        document.body.append(box); box.showModal(); N.scan(true);
      });
    }
  });
  on.ble = on.ble || [];
  addEventListener('load', () => requestAnimationFrame(() => requestAnimationFrame(() => N.ready())));
})();
