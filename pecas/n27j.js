// ---- a voz da Charlote mora no celular: funciona sem internet e sem custo por frase ----
{
const UN = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'], DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'], CT = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
const ext = (n, f) => { const g = (w) => (f ? w.replace(/^um$/, 'uma').replace(/^dois$/, 'duas').replace(/ e um$/, ' e uma').replace(/ e dois$/, ' e duas').replace(/entos/g, 'entas') : w); if (n < 20) return g(UN[n]); if (n < 100) return g(DZ[Math.floor(n / 10)] + (n % 10 ? ' e ' + UN[n % 10] : '')); if (n === 100) return 'cem'; if (n < 1000) return g(CT[Math.floor(n / 100)] + (n % 100 ? ' e ' + ext(n % 100) : '')); if (n < 1e6) { const m = Math.floor(n / 1000), r = n % 1000; return (m === 1 ? 'mil' : ext(m, f) + ' mil') + (r ? (r < 100 || r % 100 === 0 ? ' e ' : ' ') + ext(r, f) : ''); } return [...String(n)].map((c) => UN[+c]).join(' '); };
const FEM = { test: (s) => { const m = String(s).match(/^\s*([a-zà-ÿ]+)/i); if (!m) return false; const w = m[1].toLowerCase(); return /^(horas?|ruas?|curvas?|pessoas?|vezes|quadras?|noites?|luzes|vias?|paradas?|rota|carga|loja|scooters?|motos?)$/.test(w) || /(ções|sões|gens|dades)$/.test(w) || (/as$/.test(w) && !/^(dias|mapas|problemas|programas|sistemas|temas|motoristas|ciclistas|policiais|gramas|quilogramas|centígradas|mas|cinemas|planetas|metas?)$/.test(w)); } };
// escreve os números por extenso, para ela não tropeçar
const words27 = (t) => String(t).replace(/R\$ ?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{2}))?/g, (x, a, c) => { const n = +a.replace(/\./g, ''); return ext(n) + (n === 1 ? ' real' : ' reais') + (c && +c ? ' e ' + ext(+c) + ' centavos' : ''); })
  .replace(/\b([01]?\d|2[0-3]) ?h(?:([0-5]\d)(?: ?min)?)?(?![\wÀ-ÿ])/g, (x, h, m) => ext(+h, true) + (+h === 1 ? ' hora' : ' horas') + (m && +m ? ' e ' + ext(+m) : ''))
  .replace(/\b([01]?\d|2[0-3]):([0-5]\d)\b/g, (x, h, m) => ext(+h, true) + (+m ? ' e ' + ext(+m) : ' horas')).replace(/\b(\d{4,5})-(\d{4})\b/g, (x, a, b) => [...(a + b)].map((c) => UN[+c]).join(' '))
  .replace(/\b(\d{1,3}(?:\.\d{3})+)\b/g, (x) => x.replace(/\./g, '')).replace(/(\d+),(\d+)/g, (x, a, b) => ext(+a) + ' vírgula ' + (b[0] === '0' ? [...b].map((c) => UN[+c]).join(' ') : ext(+b)))
  .replace(/(\d+)[º°]/g, (x, n) => ext(+n)).replace(/(\d{1,12})/g, (x, n, i, all) => (n.length > 6 || (n.length > 1 && n[0] === '0') ? [...n].map((c) => UN[+c]).join(' ') : ext(+n, FEM.test(all.slice(i + x.length))))).replace(/ ?%/g, ' por cento').replace(/\bkm\b/g, 'quilômetros').replace(/\bkg\b/g, 'quilos').replace(/\bWh\b/g, 'uótis hora').replace(/&/g, ' e ').replace(/\+/g, ' mais ').replace(/=/g, ' igual a ');
// ---- pronúncia do Brasil: transforma o texto nos sons que a voz da Charlote lê ----
const PR = { t: '', c: new Map() };
const LETRA = { a: 'ˈa', b: 'bˈe', c: 'sˈe', d: 'dˈe', e: 'ˈɛ', f: 'ˈɛfy', g: 'ʒˈe', h: 'aɡˈa', i: 'ˈi', j: 'ʒˈɔtæ', k: 'kˈa', l: 'ˈɛly', m: 'ˈemy', n: 'ˈeny', o: 'ˈɔ', p: 'pˈe', q: 'kˈe', r: 'ˈɛxy', s: 'ˈɛsy', t: 'tˈe', u: 'ˈu', v: 'vˈe', w: 'dˈabliʊ', x: 'ʃˈis', y: 'ˈipsiloŋ', z: 'zˈe' };
const VG = /[aeiouáàâãéêíóôõúü]/;
// palavra que não está no dicionário: lê pelas regras do português do Brasil
const regra27 = (w) => {
  w = w.replace(/y/g, 'i').replace(/w/g, 'v').replace(/ph/g, 'f').replace(/th/g, 't').replace(/ck/g, 'k').replace(/([^crslnaeiouáéíóú])\1/g, '$1').replace(/ll/g, 'l').replace(/nn/g, 'n').replace(/cc(?=[ao])/g, 'c').replace(/sh/g, 'ch').replace(/k(?=[ei])/g, 'qu').replace(/k/g, 'c'); const n = w.length;
  // onde cai a sílaba forte
  const nu = []; for (let i = 0; i < n; i++) if (VG.test(w[i])) { const p = nu.at(-1); if (/[iu]/.test(w[i]) && p === i - 1 && /[aeoáéóâêôãõ]/.test(w[i - 1]) && !(w[i] === 'i' && /^(n[hdt]|nh|l$|r$|m$|z$)/.test(w.slice(i + 1)))) continue; if (/[uü]/.test(w[i]) && /[qg]/.test(w[i - 1] || '') && /[aeoiáéíóêãõ]/.test(w[i + 1] || '')) continue; if (/[eo]/.test(w[i]) && /[ãõ]/.test(w[i - 1] || '')) continue; nu.push(i); }
  let st = nu.find((i) => /[áàâéêíóôú]/.test(w[i])); if (st === undefined) st = nu.find((i) => /[ãõ]/.test(w[i])); if (st === undefined) { const end = /(?:[aeo]s?|[ae]m|ens)$/.test(w) && !/[aeiou][iu]s?$/.test(w); st = end ? nu.at(-2) ?? nu.at(-1) : nu.at(-1); } if (st === undefined) return '';
  let o = ''; const vog = (i) => i >= 0 && i < n && VG.test(w[i]);
  for (let i = 0; i < n; i++) { const c = w[i], x = w[i + 1] || '', y = w[i + 2] || '', p = w[i - 1] || '', fim = i === n - 1 || (i === n - 2 && x === 's'), soft = /[eiéêí]/.test(x);
    if (vog(i)) { const S = i === st ? 'ˈ' : i < st && nu.indexOf(i) === 0 && nu.indexOf(st) > 1 ? 'ˌ' : '', nas = (x === 'm' || x === 'n') && !vog(i + 2) && y !== 'h';
      if (c === 'ã' || (c === 'a' && x === 'm' && i === n - 2)) { if (x === 'o' || x === 'm') { o += S + 'ɐ̃ʊ̃'; i++; continue; } if (x === 'e') { o += S + 'ɐ̃ɪ̃'; i++; continue; } o += S + 'ɐ̃'; continue; }
      if (c === 'õ') { o += S + 'õ'; if (x === 'e') { o += 'ɪ̃'; i++; } continue; }
      if (nas) { const m = { a: 'ɐ̃', â: 'ɐ̃', á: 'ɐ̃', e: 'A', ê: 'A', é: 'A', i: 'i', í: 'i', o: 'o', ó: 'o', ô: 'o', u: 'ũ', ú: 'ũ' }[c] || c; o += S + m + (/[pb]/.test(y) ? 'm' : 'ŋ'); i++; continue; }
      const di = c + x; if (/^[aá]i$/.test(di) && !vog(i + 2) && nu.indexOf(i + 1) < 0) { o += S + 'I'; i++; continue; } if (/^[aá][ul]$/.test(di) && (x === 'u' || !vog(i + 2)) && y !== 'h' && nu.indexOf(i + 1) < 0) { o += S + 'W'; i++; continue; } if (/^[eêé]i$/.test(di) && nu.indexOf(i + 1) < 0) { o += S + (c === 'é' ? 'ɛɪ' : 'A'); i++; continue; } if (di === 'ou') { o += S + ('ow'); i++; continue; } if (di === 'oi') { o += S + 'oɪ'; i++; continue; } if (di === 'eu') { o += S + 'eʊ'; i++; continue; }
      if (!S && fim) { o += { a: 'æ', e: 'y', o: 'ʊ' }[c] || c; if (x === 's' && c === 'e') { o = o.slice(0, -1) + 'y'; } continue; }
      o += S + ({ á: 'a', à: 'a', â: 'ɐ̃', é: 'ɛ', ê: 'e', í: 'i', ó: 'ɔ', ô: 'o', ú: 'u', ü: 'w' }[c] || (c === 'o' && S === 'ˈ' && /^o(s[ao]|r[ae]|l[ae]|t[ae]|d[ae]|c[ae])s?$/.test(w.slice(i)) ? 'ɔ' : c === 'e' && S === 'ˈ' && /^e(l[ao]|rr[ao]|t[ae]|st[ae]|rn[ao])s?$/.test(w.slice(i)) ? 'ɛ' : c)); continue; }
    if (c === 'c') { if (x === 'h') { o += 'ʃ'; i++; } else o += soft ? 's' : 'k'; } else if (c === 'ç') o += 's'; else if (c === 'g') { if (x === 'u' && /[eiéêí]/.test(y)) { o += 'ɡ'; i++; } else if (x === 'u' && vog(i + 2)) { o += 'ɡw'; i++; } else o += soft ? 'ʒ' : 'ɡ'; }
    else if (c === 'q') { o += /[eiéêí]/.test(y) ? 'k' : 'kw'; if (x === 'u') i++; } else if (c === 'h') continue; else if (c === 'j') o += 'ʒ'; else if (c === 'l') { if (x === 'h') { o += 'lj'; i++; } else o += vog(i + 1) ? 'l' : 'ʊ'; }
    else if (c === 'n' && x === 'h') { o += 'ɲ'; i++; } else if (c === 'n' && !vog(i + 1) && i) o += 'ŋ'; else if (c === 'r') { if (x === 'r') { o += 'x'; i++; } else if (!i || /[nls]/.test(p)) o += 'x'; else o += i === n - 1 || (/[ptkbdgfv]/.test(p) && vog(i + 1)) ? 'r' : vog(i + 1) ? 'ɾ' : /^[ptkbdgfv]$/.test(p) ? 'r' : 'ɾə'; }
    else if (c === 's') { if (x === 's') { o += 's'; i++; } else if (x === 'c' && /[ei]/.test(y)) { o += 's'; i++; } else o += (vog(i - 1) && vog(i + 1)) || /[bdgvmnlr]/.test(x) ? 'z' : 's'; } else if (c === 'x') o += !i || p === 'n' || /[aeo]i$/.test(w.slice(0, i)) ? 'ʃ' : /^e?x?/.test(w) && i === 1 && vog(2) ? 'z' : 'ʃ'; else if (c === 'z') o += i === n - 1 ? 's' : 'z';
    else if ((c === 't' || c === 'd') && (/[ií]/.test(x) || (x === 'e' && !(i + 1 === st) && (i + 2 === n || (i + 3 === n && y === 's'))))) o += c === 't' ? 'ʧ' : 'ʤ'; else o += c; }
  return o;
};
const som27 = (w) => { let r = PR.c.get(w); if (r !== undefined) return r; const i = PR.t.indexOf('\n' + w + '\t'); if (i >= 0) { const a = i + w.length + 2; r = PR.t.slice(a, PR.t.indexOf('\n', a)); } else r = regra27(w) || [...w].map((l) => LETRA[l] || '').join(' '); PR.c.set(w, r); return r; };
const FORTE = /^[ˈˌ]?[aeiouɛɔɐæʊIAWOY]/;
const sons27 = (t) => {
  const P = []; for (const m of String(t).normalize('NFC').replace(/[“”"()[\]*_]/g, ' ').replace(/…|\.{2,}/g, '…').replace(/\s[-–—]\s/g, ', ').replace(/;(?=\s+[A-ZÀ-Ý]|\s*$)/g, '.').replace(/\bS\/?\s?N\b/g, 'sem número').match(/[A-Za-zÀ-ÿ]+|[.,!?;:…]/g) || []) {
    if (/^[.,!?;:…]$/.test(m)) { if (P.length) { const l = P.length - 1; P[l] = P[l].replace(/[.,!?;:…]+$/, '') + (/[.!?]$/.test(P[l]) ? P[l].slice(-1) : m); } continue; }
    if (/^[A-ZÀ-Ý]{2,4}$/.test(m) && (!VG.test(m.toLowerCase()) || /^(IA|IPVA|CEP|GPS|UPA|UBS|SUS|CNH|USB)$/.test(m)) && m !== 'CEP' && m !== 'SUS' && m !== 'UPA') { for (const l of m.toLowerCase()) P.push(LETRA[l]); continue; }
    const s = som27(m.toLowerCase()); if (s) P.push(s); }
  for (let i = 0; i + 1 < P.length; i++) { if (!FORTE.test(P[i + 1])) continue; if (/[^aeiouæɛɔ]ʊ$/.test(P[i])) P[i] = LIGA(P[i], 'ʊ', P[i + 1]); else if (/y$/.test(P[i])) P[i] = LIGA(P[i], 'y', P[i + 1]); }
  for (let i = 0; i + 1 < P.length; i++) { if (/s$/.test(P[i]) && /^[ˈˌ]?[aeiouɛɔɐæʊIAWOYbdɡvʒzmnlrʤw]/.test(P[i + 1])) P[i] = P[i].slice(0, -1) + 'z'; else if (/r$/.test(P[i]) && FORTE.test(P[i + 1])) P[i] = P[i].slice(0, -1) + 'ɾ'; }
  return P.join(' ');
};
const LIGA = (p, v, n) => (/^[ˈˌ]/.test(n) ? (v === 'y' ? p.slice(0, -1) + 'i' : p) : p.slice(0, -1) + (v === 'y' ? 'j' : 'w'));
const NV = { st: '', id: 0, q: new Map(), up: null, low: new Set() };
const wants = () => { try { const v = localStorage.getItem('scooters-voz-pt'); return v === null || v === '__fish'; } catch (e) { return true; } };
if (NAT && NAT.ninaSay) natOn('nina', (d) => { const j = NV.q.get(d.id); NV.q.delete(d.id); if (!j) return; if (d.erro) return j.no(new Error(d.erro)); NV.last = d.ms; const b = atob(d.wav), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); NV.dur = (u.length - 44) / 51360; if ($('voice-note') && NV.dur > 0.5) $('voice-note').textContent = 'A voz da Charlote funciona no próprio celular, mesmo sem internet. Voz: Kokoro (Apache 2.0). Última frase: ' + num(NV.dur, 1) + ' s de fala, preparada em ' + num(d.ms / 1000, 1) + ' s.'; j.ok(URL.createObjectURL(new Blob([u], { type: 'audio/wav' }))); });
const start = () => NV.up || (NV.up = (async () => {
  if (!NAT || !NAT.ninaSay || lang === 'en') throw new Error('sem voz'); NV.st = 'vindo'; if (!PR.t) PR.t = await (await fetch('voz/pronuncia.txt')).text();
  // se o celular não aguentou carregar a voz duas vezes seguidas, usa a voz simples e não insiste
  const tries = +read('scooters-ninafalha') || 0; if (tries >= 2) throw new Error('memória'); write('scooters-ninafalha', tries + 1);
  await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('tempo')), 90000); natOn('ninaOk', (ms) => { clearTimeout(t); NV.ms = ms; ok(); }); natOn('ninaNao', (e) => { clearTimeout(t); no(new Error(e)); }); NAT.ninaStart(); });
  NV.st = 'pronta'; write('scooters-ninafalha', 0); fishOk = true; clips.clear(); aheadNo = 0; fillVoices(); setTimeout(() => window.aquece27 && aquece27(), 1500); $('voice-note').textContent = 'A voz da Charlote funciona no próprio celular, mesmo sem internet. Voz: Kokoro (Apache 2.0).';
})().catch((e) => { NV.st = 'nao'; NV.err = String(e && e.message || e); if (NV.err !== 'memória') write('scooters-ninafalha', 0); checkFish(); throw e; }));
window.nina27 = { st: () => NV.st, busy: () => NV.q.size > 0, on: () => NV.st === 'pronta' || NV.st === 'vindo', info: () => [NV.st, NV.ms, NV.last, NV.err], words: words27, sons: (t) => sons27(words27(t)), dic: (t) => { PR.t = t; PR.c.clear(); }, start: () => start().catch(() => {}), later: (t) => NV.low.add(t), say: async (t, road) => { await start(); return new Promise((ok, no) => { const id = ++NV.id, low = NV.low.delete(t); NV.q.set(id, { ok, no }); NAT.ninaSay(id, sons27(words27(t)), 1, NV.last > 2500 ? 5 : road ? 8 : 6, low); setTimeout(() => { if (NV.q.delete(id)) no(new Error('tempo')); }, 60000); }); } };
// a pessoa escolheu esta voz para a Charlote: quem estava na voz simples passa para ela uma vez; depois vale o que cada um escolher
if (NAT && NAT.ninaSay && read('scooters-27mel') !== 1) { write('scooters-27mel', 1); write('scooters-ninafalha', 0); try { localStorage.setItem('scooters-voz-pt', '__fish'); } catch (e) {} setTimeout(() => { fillVoices(); nina27.start(); }, 1200); }
else if (NAT && NAT.ninaSay && wants()) setTimeout(() => { if (lang !== 'en') nina27.start(); }, 1200);
{ const f = fillVoices; fillVoices = () => { f(); if (NV.st !== 'nao' && wants() && NAT && NAT.ninaSay && NV.up === null && read('scooters-27mel') === 1 && lang !== 'en') nina27.start(); }; }
}
