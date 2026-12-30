// Lugares que os pilotos ensinaram: nome, ponto e endereço. Nada sobre quem mandou. Só aparecem depois que duas pessoas diferentes mandam o mesmo.
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
const APK = 'https://appassets.androidplatform.net';
const CORS = { 'access-control-allow-origin': APK, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', vary: 'origin' };
const reply = (status, body) => Response.json(body, { status, headers: { ...CORS, 'cache-control': 'no-store' } });
const cell = (la, lo) => Math.floor(la * 10) + '_' + Math.floor(lo * 10);
const meters = (a, b) => Math.hypot((a.la - b.la) * 111195, (a.lo - b.lo) * 111195 * Math.cos(a.la * Math.PI / 180));
const inBR = (la, lo) => Number.isFinite(la) && Number.isFinite(lo) && la > -34.5 && la < 6 && lo > -74.5 && lo < -28;
const key = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const clean = (t, n) => String(t ?? '').replace(/[<>{}\\\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const BAD = /https?:|www\.|@|\d{7}|\b(casa d[aeo]|minha casa|residencia|apartamento|apto)\b|\b(porra|caralho|puta|buceta|viado|merda|arrombad|vagabund|corn[oa]|ladr[aã]o|golpista|estuprador|assassin)/i;
const who = (ctx, k) => createHash('sha256').update((ctx?.ip || '') + '|' + k).digest('hex').slice(0, 10);

export default async (req, ctx) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url), store = getStore({ name: 'lugares', consistency: 'strong' });
  if (req.method === 'GET') {
    const la = parseFloat(url.searchParams.get('lat')), lo = parseFloat(url.searchParams.get('lng')); if (!inBR(la, lo)) return reply(400, { error: 'Local inválido.' });
    const keys = [-0.1, 0, 0.1].flatMap((a) => [-0.1, 0, 0.1].map((b) => cell(la + a, lo + b))), all = await Promise.all([...new Set(keys)].map((k) => store.get(k, { type: 'json' })));
    return reply(200, { lugares: all.flatMap((l) => l || []).filter((x) => x.v.length > 1).slice(0, 400).map(({ n, la: a, lo: b, a: e }) => ({ n, la: a, lo: b, a: e })) });
  }
  if (req.method !== 'POST') return reply(405, { error: 'Método não permitido.' });
  if (![url.origin, APK].includes(req.headers.get('origin'))) return reply(403, { error: 'Origem não permitida.' });
  let d; try { d = await req.json(); } catch { return reply(400, { error: 'Pedido inválido.' }); }
  const n = clean(d?.n, 60), a = clean(d?.a, 90), la = Number(d?.la), lo = Number(d?.lo), k = key(n);
  if (!inBR(la, lo) || k.length < 3 || BAD.test(n) || BAD.test(a)) return reply(400, { error: 'Lugar inválido.' });
  const at = cell(la, lo), w = who(ctx, k);
  for (let i = 0; i < 4; i++) {
    const now = await store.getWithMetadata(at, { type: 'json' }), list = (now && now.data) || []; let x = list.find((y) => meters(y, { la, lo }) < 200 && (key(y.n) === k || (k.length > 5 && key(y.n).length > 5 && (key(y.n).includes(k) || k.includes(key(y.n))))));
    if (x) { if (x.v.includes(w)) return reply(200, { ok: true }); x.v = [...x.v, w].slice(-10); if (!x.a && a) x.a = a; } else { x = { n, a, la: +la.toFixed(5), lo: +lo.toFixed(5), t: Date.now(), v: [w] }; list.push(x); }
    if ((await store.setJSON(at, list.slice(-1500), now ? { onlyIfMatch: now.etag } : { onlyIfNew: true })).modified) return reply(200, { ok: true });
  }
  return reply(503, { error: 'Tente de novo.' });
};

export const config = { path: '/api/lugares', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
