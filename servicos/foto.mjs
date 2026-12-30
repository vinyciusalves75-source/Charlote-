import fs from 'node:fs';
const U = 'https://splendorous-hamster-d0e698.netlify.app', nap = (t) => new Promise((r) => setTimeout(r, t)), out = [], log = (...a) => { console.log(...a); out.push(a.join(' ')); };
const H = { 'user-agent': 'ScootersListTeste/1.0 (github.com/vinyciusalves75-source)' };
const J = (u) => fetch(u, { headers: H }).then((r) => r.json());
async function pic(q, i = 0) { const d = await J('https://commons.wikimedia.org/w/api.php?format=json&action=query&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=1024&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap')); const l = Object.values(d.query?.pages || {}).sort((a, b) => a.index - b.index).filter((x) => x.imageinfo?.[0]?.mime === 'image/jpeg'); const x = l[i]; if (!x) return null; const r = await fetch(x.imageinfo[0].thumburl, { headers: H }); return { t: x.title, b: Buffer.from(await r.arrayBuffer()).toString('base64') }; }
async function send(name, k, b64) { const t = Date.now(); try { const r = await fetch(U + '/api/foto', { method: 'POST', headers: { origin: U, 'content-type': 'application/json' }, body: JSON.stringify({ k, la: -23.42, lo: -51.93, t, img: b64 }) }); log(name, '|', k, '|', r.status, (await r.text()).slice(0, 260), '|', Date.now() - t, 'ms'); } catch (e) { log(name, k, 'ERRO', e.message); } await nap(11000); }
log('saúde', await fetch(U + '/api/health').then(async (r) => r.status + ' ' + await r.text()).catch((e) => e.message));
log('avisos', await fetch(U + '/api/avisos?lat=-23.4&lng=-51.9').then(async (r) => r.status + ' ' + (await r.text()).slice(0, 200)).catch((e) => e.message));
const seen = async (q, k, i) => { const x = await pic(q, i).catch(() => null); if (x) await send(x.t.slice(5, 70), k, x.b); else log('sem foto', q); await nap(2000); };
await seen('car crash collision damaged cars road', 'acidente', 0); await seen('traffic accident motorcycle car', 'acidente', 1); await seen('overturned truck accident', 'acidente', 0);
await seen('crowd of people street', 'acidente', 0); await seen('traffic jam cars street', 'acidente', 0); await seen('ambulance street', 'acidente', 0);
await seen('pothole road', 'acidente', 0); await seen('road closed barrier street', 'fechada', 0);
fs.mkdirSync('saida', { recursive: true }); fs.writeFileSync('saida/foto.txt', out.join('\n'));
