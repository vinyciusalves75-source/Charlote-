// Avisos dos pilotos: rua interditada, acidente, buraco... Guarda só o tipo, o ponto e a hora. Nada sobre quem avisou.
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
const APK = 'https://appassets.androidplatform.net';
const CORS = { 'access-control-allow-origin': APK, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', vary: 'origin' };
const reply = (status, body) => Response.json(body, { status, headers: { ...CORS, 'cache-control': 'no-store' } });
// horas no mapa: confirmado por foto ou por mais de uma pessoa, e sem confirmação. O buraco fica até alguém dizer que resolveu
const SURE = { fechada: 24, acidente: 6, semdef: 18, buraco: 1440, agua: 6, perigo: 6 }, ALONE = { fechada: 10, acidente: 3, semdef: 8, buraco: 120, agua: 3, perigo: 3 };
const cell = (la, lo) => Math.floor(la * 10) + '_' + Math.floor(lo * 10);
const meters = (a, b) => Math.hypot((a.la - b.la) * 111195, (a.lo - b.lo) * 111195 * Math.cos(a.la * Math.PI / 180));
const alive = (l) => l.filter((x) => Date.now() - x.t < (x.f || x.ok > 1 ? SURE : ALONE)[x.k] * 36e5 && x.no < 2);
const valid = (la, lo) => Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180;

// cada pessoa conta uma vez por aviso; guarda só um código que não volta a ser endereço
const who = (ctx, id) => createHash('sha256').update((ctx?.ip || '') + '|' + id).digest('hex').slice(0, 10);

export default async (req, ctx) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url), store = getStore({ name: 'avisos', consistency: 'strong' });
  if (req.method === 'GET') {
    const la = parseFloat(url.searchParams.get('lat')), lo = parseFloat(url.searchParams.get('lng'));
    if (!valid(la, lo)) return reply(400, { error: 'Local inválido.' });
    const keys = [-0.1, 0, 0.1].flatMap((a) => [-0.1, 0, 0.1].map((b) => cell(la + a, lo + b)));
    const all = await Promise.all([...new Set(keys)].map((k) => store.get(k, { type: 'json' })));
    return reply(200, { avisos: alive(all.flatMap((l) => l || [])).slice(0, 300).map(({ id, k, la: a, lo: b, t, t0, ok, no, f, d }) => ({ id, k, la: a, lo: b, t, t0: t0 || t, ok, no, ...(f ? { f: 1, d } : {}) })) });
  }
  if (req.method !== 'POST') return reply(405, { error: 'Método não permitido.' });
  if (![url.origin, APK].includes(req.headers.get('origin'))) return reply(403, { error: 'Origem não permitida.' });
  let d; try { d = await req.json(); } catch { return reply(400, { error: 'Pedido inválido.' }); }
  const la = Number(d?.la), lo = Number(d?.lo);
  if (!valid(la, lo) || (!d.id && !Object.hasOwn(SURE, d.k))) return reply(400, { error: 'Aviso inválido.' });
  const key = cell(la, lo);
  for (let i = 0; i < 4; i++) { // dois pilotos ao mesmo tempo: tenta de novo sem perder nenhum aviso
    const now = await store.getWithMetadata(key, { type: 'json' }), list = alive((now && now.data) || []);
    let item;
    if (d.id) { item = list.find((x) => x.id === String(d.id)); if (!item) return reply(200, { ok: true }); const w = who(ctx, item.id), seen = item.v || []; if (d.ok) { if (!seen.includes('s' + w)) item.ok += 1; item.no = 0; item.t = Date.now(); item.v = [...seen.filter((x) => x !== 'n' + w && x !== 's' + w), 's' + w].slice(-30); } else if (!seen.includes('n' + w)) { item.no += d.meu && seen.includes('s' + w) && item.ok < 2 ? 2 : 1; item.v = [...seen, 'n' + w].slice(-30); } }
    else {
      item = list.find((x) => x.k === d.k && meters(x, { la, lo }) < 70);
      if (item) { const w = who(ctx, item.id); if (!(item.v || []).includes('s' + w)) { item.ok += 1; item.v = [...(item.v || []), 's' + w].slice(-30); } item.no = 0; item.t = Date.now(); } else { item = { id: crypto.randomUUID().slice(0, 12), k: d.k, la: +la.toFixed(5), lo: +lo.toFixed(5), t: Date.now(), t0: Date.now(), ok: 1, no: 0 }; item.v = ['s' + who(ctx, item.id)]; list.push(item); }
    }
    const r = await store.setJSON(key, alive(list).slice(-400), now ? { onlyIfMatch: now.etag } : { onlyIfNew: true });
    if (r.modified) return reply(200, { id: item.id });
  }
  return reply(503, { error: 'Tente de novo.' });
};

export const config = { path: '/api/avisos', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
