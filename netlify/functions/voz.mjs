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
  let text = '', rota = false;
  try { const d = await req.json(); text = String(d.text ?? '').trim().slice(0, 600); rota = Boolean(d.rota); } catch { return reply(400, { error: 'Pedido invalido.' }); }
  if (!text) return reply(400, { error: 'Sem texto.' });
  // se demorar, o app usa na hora a voz feminina do celular
  const stop = AbortSignal.timeout(Number(process.env.FISH_LIMIT_MS) || 9000);
  try {
  const ask = (more) => fetch('https://api.fish.audio/v1/tts', {
    method: 'POST', signal: stop,
    headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json', model: process.env.FISH_MODEL || 's2.1-pro-free' },
    body: JSON.stringify({ text, reference_id: voice, format: 'mp3', ...more })
  });
  // no caminho: mais devagar, mais firme e com a melhor qualidade, porque a frase é pedida antes da curva
  const plain = { latency: process.env.FISH_LATENCY || 'low' };
  let res = await ask(rota ? { latency: 'normal', mp3_bitrate: 192, temperature: 0.4, prosody: { speed: Number(process.env.FISH_ROTA_SPEED) || 0.88 } } : plain);
  if (rota && !res.ok && res.status < 500 && res.status !== 402 && res.status !== 429) res = await ask(plain);
  if (!res.ok) { console.error(res.status, await res.text()); return reply(502, { error: 'A voz nao respondeu.' }); }
  const sound = await res.arrayBuffer();
  return new Response(sound, { headers: { ...CORS, 'content-type': 'audio/mpeg', 'cache-control': 'no-store' } });
  } catch (e) { console.error(e.name); return reply(504, { error: 'A voz demorou.' }); }
};

export const config = { path: '/api/voz', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
