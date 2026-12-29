// Voz da Charlote pelo Fish Audio. Variaveis no Netlify: FISH_API_KEY, FISH_VOICE_ID e, se quiser, FISH_MODEL.
const APK = 'https://appassets.androidplatform.net'; // endereço interno do app Android
const CORS = { 'access-control-allow-origin': APK, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', vary: 'origin' };
const reply = (status, body) => Response.json(body, { status, headers: CORS });

export default async (req) => {
  const key = process.env.FISH_API_KEY, voice = process.env.FISH_VOICE_ID;
  if (req.method === 'GET') return reply(200, { ready: Boolean(key && voice) });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: 'Metodo nao permitido.' });
  if (![new URL(req.url).origin, APK].includes(req.headers.get('origin'))) return reply(403, { error: 'Origem nao permitida.' });
  if (!key || !voice) return reply(503, { error: 'Voz nao ativada.' });
  let text = '';
  try { text = String((await req.json()).text ?? '').trim().slice(0, 600); } catch { return reply(400, { error: 'Pedido invalido.' }); }
  if (!text) return reply(400, { error: 'Sem texto.' });
  const res = await fetch('https://api.fish.audio/v1/tts', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json', model: process.env.FISH_MODEL || 's3-pro-free' },
    body: JSON.stringify({ text, reference_id: voice, format: 'mp3' })
  });
  if (!res.ok) { console.error(res.status, await res.text()); return reply(502, { error: 'A voz nao respondeu.' }); }
  return new Response(res.body, { headers: { ...CORS, 'content-type': 'audio/mpeg', 'cache-control': 'no-store' } });
};

export const config = { path: '/api/voz', rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
