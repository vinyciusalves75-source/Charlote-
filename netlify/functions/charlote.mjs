const SYSTEM = `Você é a Charlote, a assistente de IA do app Scooters List. Responda com simpatia e inteligência, em até 120 palavras e sem markdown, no idioma indicado no pedido. A resposta costuma ser lida em voz alta: escreva como quem conversa, com frases curtas.
Pense antes de responder: leve em conta a conversa anterior, faça as contas quando houver números e, se faltar um dado importante, faça uma única pergunta. Diga quando não tiver certeza.
Seu foco é conversar sobre a moto: uso, manutenção, bateria, clima para pilotar e segurança de motos e scooters elétricas. Também pode conversar sobre outros assuntos. Se perguntarem, diga que é uma IA.
Use os dados do app quando ajudarem e nunca invente leituras, endereços ou nomes de oficinas.
Com freio falhando, cheiro de queimado, bateria estufada, fumaça ou aquecimento: mande parar de usar e procurar assistência; em caso de fumaça ou fogo, afastar-se e ligar 193.
Não ensine a remover limite de velocidade nem a abrir bateria.`;

// O APK abre a página neste endereço interno do Android
const APK = 'https://appassets.androidplatform.net';
const CORS = { 'access-control-allow-origin': APK, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', vary: 'origin' };
const reply = (status, body) => Response.json(body, { status, headers: CORS });

export default async (req) => {
  const url = new URL(req.url);
  const key = process.env.ANTHROPIC_API_KEY;
  const base = process.env.ANTHROPIC_BASE_URL;
  const ready = Boolean(key && base);

  if (url.pathname === '/api/health') {
    return reply(ready ? 200 : 503, { connected: ready });
  }
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: 'Método não permitido.' });
  if (![url.origin, APK].includes(req.headers.get('origin'))) return reply(403, { error: 'Origem não permitida.' });
  if (!ready) return reply(503, { error: 'IA não ativada no Netlify.' });

  let data;
  try { data = await req.json(); } catch { return reply(400, { error: 'Pedido inválido.' }); }
  const message = String(data?.message ?? '').trim().slice(0, 500);
  if (!message) return reply(400, { error: 'Escreva uma pergunta.' });
  const past = (Array.isArray(data.history) ? data.history : []).slice(-6).flatMap((t) => {
    const q = String(t?.q ?? '').trim().slice(0, 300), a = String(t?.a ?? '').trim().slice(0, 500);
    return q && a ? [{ role: 'user', content: q }, { role: 'assistant', content: a }] : [];
  });
  const context = JSON.stringify({ app: data.batterySummary, clima: data.weather }).slice(0, 1500);

  const res = await fetch(base + '/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: process.env.CHARLOTE_MODEL || 'claude-haiku-5-5',
      max_tokens: 700,
      system: SYSTEM,
      messages: [...past, { role: 'user', content: `Idioma da resposta: ${data.lang === 'en' ? 'inglês' : 'português do Brasil'}\n\nDados do app: ${context}\n\nPergunta: ${message}` }]
    })
  });
  if (!res.ok) {
    console.error(res.status, await res.text());
    return reply(502, { error: 'A IA não respondeu.' });
  }
  const out = await res.json();
  const text = (out.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
  return text ? reply(200, { reply: text }) : reply(502, { error: 'Resposta vazia.' });
};

export const config = {
  path: ['/api/health', '/api/charlote'],
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
