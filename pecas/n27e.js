
// ---- 10. a Charlote dentro do botão azul: ouve, mostra os cartões e abre a rota na mesma página ----
{ const z = node('span', '', 'bz'); z.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 5; i++) z.append(node('i')); $('lv-orb').append(z); }
showEl = (e) => { if (!e) return; $('ai-msgs').append(e); const h = $('ai-msgs').clientHeight, a = e.previousElementSibling; (e.offsetHeight > h * 0.6 && a ? a : e).scrollIntoView({ block: e.offsetHeight > h * 0.6 ? 'start' : 'nearest' }); };
host = () => $('ai-msgs');
// toque num botão de sugestão no meio da conversa: vale como fala, sem encerrar
window.pick27 = () => talk.pick; window.say27 = (t) => { if (!LV) return false; LV.inject = t; if (LV.state === 'hear') { if (LV.stop) LV.stop(); } else hush(); return true; };
{ const f = hear; hear = (o, part) => {
  if (o !== LV || !earOk() || foneLive || !NAT.ouvirMedir) return f(o, part);
  return new Promise((ok) => { let fin = false; const end = (t) => { if (fin) return; fin = true; clearTimeout(tm); live27.cb = live27.part = null; o.stop = null; NAT.ouvirMedir(false); ok(t || ''); }, tm = setTimeout(() => end(''), 25000);
    o.stop = () => end(''); live27.cb = end; live27.part = part; NAT.ouvirMudo(0); NAT.ouvirMedir(true); earSync(); setTimeout(() => { if (!fin && !NAT.ouvindo() && !NAT.ouvir(true)) { fin = true; clearTimeout(tm); live27.cb = live27.part = null; f(o, part).then(ok); } }, 900); }); }; }
{ const f = hear; hear = async (o, part) => { const take = () => { const t = o.inject; o.inject = ''; return t; }; if (o === LV && o.inject) return take(); const r = await f(o, part); return o.inject && o === LV ? take() : r; }; }
// quando a busca vem pela IA, ela espera o resultado e fala as opções, em vez de só dizer “Procurando”
{ const f = ask; ask = async (q) => { late27p = null; const a = await f(q), p = late27p; late27p = null; if (!p) return a; const t = await Promise.race([p, nap(15000)]); if (!t) return a; for (const x of [...$('ai-msgs').querySelectorAll('p')].slice(-6)) if (/^Procurando/.test(x.textContent) && x.textContent.length < 100) x.remove(); return /^Procurando/.test(a || '') ? t : (a ? a + ' ' : '') + t; }; }
// “gostaria de uma pizzaria, me envie opções”: resolve na hora, sem depender da IA
const WANT27 = /\b(gostaria|queria|quero|procuro|procurando|preciso|manda\w*|mande|envi[ae]\w*|mostr\w*|indi(ca|que)\w*|suger\w*|sugest\w*|opco(es|ao)|recomend\w*|passa|ache|achar|encontr(e|ar))\b/, NOFOOD27 = /o que (voce|vc|tu)|receita|como (se )?(faz|fazer)|caloria|histori|engord|\bamo\b|adoro|odeio|gosto (de|muito)|lembr|o que e|quem invent/;
{ const f = guide; guide = async (n, q) => { const r = await f(n, q); if (r) return r; const x = pickFood(n); return x && n.split(' ').length <= 20 && WANT27.test(n) && !NOFOOD27.test(n) && !cityIn(n) ? food(x) : null; }; }
}
