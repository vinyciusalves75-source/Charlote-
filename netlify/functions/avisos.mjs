// Avisos dos pilotos: rua interditada, acidente, buraco... Guarda só o tipo, o ponto e a hora. Nada sobre quem avisou.
import { getStore } from '@netlify/blobs';
const APK = 'https://appassets.androidplatform.net';
const CORS = { 'access-control-allow-origin': APK, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', vary: 'origin' };
const reply = (status, body) => Response.json(body, { status, headers: { ...CORS, 'cache-control': 'no-store' } });
const HOURS = { fechada: 12, acidente: 3, semdef: 12, buraco: 720, agua: 5, perigo: 3 }; // quanto tempo cada aviso vale
const cell = (la, lo) => Math.floor(la * 10) + '_' + Math.floor(lo * 10);
const meters = (a, b) => Math.hypot((a.la - b.la) * 111195, (a.lo - b.lo) * 111195 * Math.cos(a.la * Math.PI / 180));
const alive = (l) => l.filter((x) => Date.now() - x.t < HOURS[x.k] * 36e5 && !(x.no >= 2 && x.no > x.ok));
const valid = (la, lo) => Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180;

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url), store = getStore({ name: 'avisos', consistency: 'strong' });
  if (req.method === 'GET') {
    const la = parseFloat(url.searchParams.get('lat')), lo = parseFloat(url.searchParams.get('lng'));
    if (!valid(la, lo)) return reply(400, { error: 'Local inválido.' });
    const keys = [-0.1, 0, 0.1].flatMap((a) => [-0.1, 0, 0.1].map((b) => cell(la + a, lo + b)));
    const all = await Promise.all([...new Set(keys)].map((k) => store.get(k, { type: 'json' })));
    return reply(200, { avisos: alive(all.flatMap((l) => l || [])).slice(0, 300).map(({ id, k, la: a, lo: b, t, ok }) => ({ id, k, la: a, lo: b, t, ok })) });
  }
  if (req.method !== 'POST') return reply(405, { error: 'Método não permitido.' });
  if (![url.origin, APK].includes(req.headers.get('origin'))) return reply(403, { error: 'Origem não permitida.' });
  let d; try { d = await req.json(); } catch { return reply(400, { error: 'Pedido inválido.' }); }
  const la = Number(d?.la), lo = Number(d?.lo);
  if (!valid(la, lo) || (!d.id && !Object.hasOwn(HOURS, d.k))) return reply(400, { error: 'Aviso inválido.' });
  const key = cell(la, lo);
  for (let i = 0; i < 4; i++) { // dois pilotos ao mesmo tempo: tenta de novo sem perder nenhum aviso
    const now = await store.getWithMetadata(key, { type: 'json' }), list = alive((now && now.data) || []);
    let item;
    if (d.id) { item = list.find((x) => x.id === String(d.id)); if (!item) return reply(200, { ok: true }); if (d.ok) { item.ok += 1; item.t = Date.now(); } else item.no += 1; }
    else {
      item = list.find((x) => x.k === d.k && meters(x, { la, lo }) < 70);
      if (item) { item.ok += 1; item.t = Date.now(); } else { item = { id: crypto.randomUUID().slice(0, 12), k: d.k, la: +la.toFixed(5), lo: +lo.toFixed(5), t: Date.now(), ok: 1, no: 0 }; list.push(item); }
    }
    const r = await store.setJSON(key, alive(list).slice(-400), now ? { onlyIfMatch: now.etag } : { onlyIfNew: true });
    if (r.modified) return reply(200, { id: item.id });
  }
  return reply(503, { error: 'Tente de novo.' });
};

export const config = { path: '/api/avisos', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
