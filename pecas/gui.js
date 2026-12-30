
// ---- a Charlote acha o lugar, mostra os cartões, abre a rota e já guia ----
const lvb = document.createElement('div'); lvb.id = 'lv-cards'; $('live').querySelector('.ctl2').before(lvb);
const host = () => (LV ? lvb : $('ai-msgs')), clearLive = () => { for (const c of [...lvb.children]) $('ai-msgs').append(c); $('live').classList.remove('wc'); };
{ const f = endTalk; endTalk = () => { f(); clearLive(); }; $('lv-end').onclick = () => endTalk(); }
const showEl = (e) => { if (!e) return; if (LV) { clearLive(); lvb.append(e); lvb.scrollTop = 0; $('live').classList.add('wc'); return; } $('ai-msgs').append(e); const h = $('ai-msgs').clientHeight, a = e.previousElementSibling; (e.offsetHeight > h * 0.6 && a ? a : e).scrollIntoView({ block: e.offsetHeight > h * 0.6 ? 'start' : 'nearest' }); };
let goNext = null, waitS = null, heard = false;
const expect = (k, d) => { waitS = { k, d, t: Date.now() }; }, waiting2 = () => (waitS && Date.now() - waitS.t < 3e5 ? waitS : null);
// espera ela terminar de falar para abrir o mapa
const runGo = () => { const g = goNext; goNext = null; if (g) g(); };
const soon = (f) => { goNext = f; setTimeout(() => { if (goNext === f) runGo(); }, LV || heard || busy ? 9000 : 900); };
{ const f = speak; speak = async (t) => { const g = goNext; await f(t); if (g && goNext === g) runGo(); }; }
const goNow = (x) => { wentTo(x); goNext = null; waitS = null; if (LV) endTalk(); hush(); for (const d of document.querySelectorAll('dialog[open]')) d.close(); setPlace(x); startRoute({ name: x.name || 'Destino', addr: x.addr || '', lat: x.lat, lng: x.lng, phone: x.phone || '' }, { auto: true }); };
async function autoBegin(me) {
  for (let i = 0; i < 160 && N === me && (me.state === 'busca' || me.check); i++) await nap(250);
  if (N !== me || me.on || me.state !== 'pronta' || !me.r) return;
  const p = batNow(), need = useOf(me.r.eq, p);
  // só começa sozinha quando é seguro: sem rodovia, sem dúvida de contramão e com bateria
  if (me.r.hw) return navSay('Só achei caminho pela rodovia. Veja na tela, e só vá por ela se for mesmo preciso.');
  if (me.r.contra >= 45) return navSay('Uma rua deste caminho pode ser contramão. Confira na tela antes de sair.');
  if (p !== null && p - need < 5) return navSay('A bateria pode não chegar até lá. Confira na tela antes de sair.');
  beginNav();
}
{ const f = startRoute; startRoute = async (to, o = {}) => { const r = await f(to, o); if (o.auto && N && N.to === to) autoBegin(N); return r; }; }

const chips = (l) => { const d = node('div', '', 'gch'); for (const [t, say2] of l) { const b = node('button', t); b.type = 'button'; b.onclick = () => { d.remove(); if (typeof say2 === 'function') return say2(); const live = !!LV; if (live) endTalk(); ask(say2 || t).then((a) => { if (live) speak(a); }); }; d.append(b); } return d; };
function placeCards(list, note) {
  list = list.filter((x) => !hidden(x));
  const d = node('div', '', 'gcs'), p = batNow(), sp2 = Math.max(12, topSpeed()) * 0.62; let n = 5; talk.list = list.slice(0, 20); talk.t = Date.now(); if (list[0]) setPlace(list[0]);
  const draw = () => {
    d.textContent = '';
    list.slice(0, n).forEach((x, i) => {
      const c = node('div', '', 'gp'), km = (x.km || 0) * 1.3, tel = telOf(x.phone || '');
      c.innerHTML = '<button type="button" class="m"><em>' + (x.ic || '📍') + '</em><span><b>' + (i + 1) + '. ' + esc(x.name) + (isFav(x) ? ' ⭐' : '') + '</b><small>' + esc(x.addr || '') + '</small><u>' + (x.km ? '~' + num(km, km < 10 ? 1 : 0) + ' km · ~' + Math.max(1, Math.round(km / sp2 * 60)) + ' min' + (p === null ? '' : ' · 🔋 ~' + Math.max(1, Math.round(useOf(km * 1000, p))) + '%') : 'Ver o caminho') + '</u></span><i>Ir</i></button>' + (tel ? '<a href="tel:' + tel + '" aria-label="Ligar para ' + esc(x.name) + '">📞</a>' : '');
      c.querySelector('.m').onclick = () => goNow(x); d.append(c);
    });
    if (list.length > n) { const b = node('button', 'Mostrar mais ' + Math.min(5, list.length - n), 'mo'); b.type = 'button'; b.onclick = () => { n += 5; draw(); }; d.append(b); }
    if (note) d.append(node('small', note, 'nt2'));
  };
  draw(); return d;
}
const cap2 = (p, ms) => Promise.race([p, nap(ms).then(() => { throw new Error('tempo'); })]);
const OPENNOTE = 'Não sei o horário de cada um. Ligue antes de sair, principalmente à noite.';

// ---- comida ----
const FOOD = [
  ['🍕', 'Pizza', /pizz/, /pizz/, /pizza/], ['🍔', 'Lanche', /lanch|hamburg|burg|cachorro.?quente|hot ?dog|sandu|x.?salada|batata frita/, /burg|lanch|\bdog|sandu|smash|mc ?donald|subway|bob.?s\b/, /burger|sandwich|hot_dog/],
  ['🍛', 'Comida caseira', /caseir|marmit|self|por quilo|prato feito|\bpf\b|arroz|feijao|brasileir|almoc/, /restaurante|marmit|cozinha|caseir|quilo|tempero|buffet|sabor/, /regional|brazil|buffet/], ['🥩', 'Churrasco', /churras|carne|espet|picanha|costel/, /churras|grill|espet|costel|steak|\bboi\b|parrilla|\bbbq\b/, /steak|barbecue|grill/],
  ['🍣', 'Japonesa', /japon|sushi|temak|orient|chines|yakis|lamen/, /sushi|japon|temak|orient|chin|yakis|lamen|\bwok\b|nipon|asia/, /sushi|japanese|chinese|asian/], ['🍨', 'Açaí e sorvete', /acai|sorvet|doce|sobremes|gelat/, /acai|sorvet|gelat|\bice\b|docer/, /ice_cream|acai|dessert/],
  ['🥟', 'Pastel e salgado', /past(el|eis)|salgad|coxinh|esfih|esfir|arabe/, /past(el|eis)|salgad|coxinh|esfih|esfir|arab/, /pastel|arab|lebanese/], ['☕', 'Café e padaria', /\bcafe\b|padaria|\bpao|bolo/, /cafe|padar|panific|confeit|\bpao/, /coffee|bakery/],
  ['🍝', 'Massas', /massa|italian|macarr|lasanh/, /cantina|italia|massa|pasta|trattor/, /italian|pasta/], ['🐟', 'Peixe', /peixe|frutos do mar|camarao/, /peix|do mar|pescad|camar|tilap/, /fish|seafood/], ['🍗', 'Frango', /frango/, /frang|chicken|galet/, /chicken/], ['🥗', 'Saudável', /salad|saudav|vegan|vegetar|\bfit\b/, /salad|\bfit|vegan|veget|natur|saud/, /salad|vegan|vegetarian|healthy/]
];
const HUNGRY = /\b((?:ped[ei]|pec[ao]|pess[ao]|encomend\w+) (?:um |uma )?(?:lanche|pizza|comida|marmita|hamburguer|acai)|com fome|morrendo de fome|faminto|quero comer|gostaria de comer|vontade de comer|lugar (bom )?(para|pra|de) comer|onde (eu )?(posso )?com(er|o)|algo (para|pra) comer|(quero|vou|vamos|onde) (almocar|jantar|lanchar)|comer (alguma coisa|algo|fora))\b/;
const pickFood = (n) => FOOD.find((f) => f[2].test(n)) || null;
async function food(f, all) {
  const at = await regionNow(); if (!at) return { text: 'Preciso da sua localização para achar lugares perto. Ligue o GPS e me peça de novo.' };
  const [a, b] = await Promise.allSettled([around25(at, 15, 'x/').then((l) => l.filter((x) => (all ? /[rz]/ : /[rzd]/).test(x.k))), cap2(nearby(at, ['["amenity"~"^(restaurant|fast_food|cafe|ice_cream)$"]["name"]'], 8), 8000)]);
  if (a.status === 'rejected' && b.status === 'rejected') throw a.reason;
  const base = (a.value || []).map((x) => ({ ...x, t: {} })), osm = (b.value || []).map((x) => ({ ...x, addr: x.addr || 'Endereço no mapa' }));
  const hit = (x) => all || (f[1] === 'Pizza' && x.k === 'z') || (f[1] === 'Café e padaria' && x.k === 'd') || f[3].test(flat(x.name)) || f[4].test(String(x.t && x.t.cuisine || ''));
  const l = byKm(at, merge(base.filter(hit), osm.filter(hit))).slice(0, 20).map((x) => ({ ...x, ic: all ? (FOOD.find((y) => y[3].test(flat(x.name))) || ['🍽️'])[0] : f[0] }));
  if (f && !all && l.length) ate(f);
  if (l.length) return { text: 'Achei ' + (l.length === 1 ? 'este lugar' : l.length >= 20 ? 'vários lugares' : l.length + ' lugares') + (all ? '' : ' de ' + f[1].toLowerCase()) + '. O mais perto é ' + l[0].name + ', a ' + farS(l[0].km * 1300) + '. Toque em um, ou me diga o número, que eu abro a rota e vou guiando.', el: placeCards(l, OPENNOTE), pick: true };
  if (!all) { const r = await food(f, true); if (r.el) return { ...r, text: 'Não achei ' + f[1].toLowerCase() + ' cadastrado perto de você. Mas tem estes lugares para comer:' }; return r; }
  return { text: 'Não achei lugares para comer cadastrados perto de você. Quer me dizer o nome de um lugar?' };
}
function askFood() {
  expect('comida'); const day = topFood(new Date())[0], fav = favFood(), k = topFood().map((x) => x[0]), order = [...FOOD].sort((a, b) => (k.includes(b[1]) ? 99 - k.indexOf(b[1]) : 0) - (k.includes(a[1]) ? 99 - k.indexOf(a[1]) : 0)).slice(0, 8);
  return { text: 'Bora resolver isso' + comma() + '! ' + (day && day[1] >= 3 ? 'Pelo que eu conheço de você, hoje é dia de ' + day[0].toLowerCase() + '. Acertei? Ou prefere outra coisa?' : 'Que tipo de comida você quer?'), el: chips([...(fav && !hidden(fav) ? [['⭐ ' + fav.name, () => goNow(fav)]] : []), ...order.map((f) => [f[0] + ' ' + f[1], 'quero comer ' + f[1].toLowerCase()]), ['🍽️ Tanto faz', 'tanto faz a comida']]) }; }

// ---- qualquer lugar ou endereço ----
const NEED = [[/\bremedios?\b|farmacia/, 'farmacia'], [/\b(sacar|saque)\b|caixa eletronico/, 'caixa eletronico'], [/\b(fazer|preciso de) compras\b/, 'mercado'], [/\b(preciso de|procuro|quero) (um )?medico\b/, 'hospital'], [/abastecer/, 'posto de gasolina'], [/calibrar (os |o )?pneus?|encher (os |o )?pneus?/, 'posto de gasolina']];
const FILL = /\b(charlot+e?|me|eu|um|uma|uns|umas|o|a|os|as|de|do|da|dos|das|em|no|na|nos|nas|por|favor|perto|proxim[oa]s?|mais|aqui|daqui|mim|minha|meu|casa|regiao|onde|tem|ha|fica|ficam|existe|quero|queria|gostaria|preciso|procur\w*|ach[ae]\w*|encontr\w*|mostr\w*|list\w*|quais?|sao|ir|vou|vamos|lev[ae]\w*|ate|para|pra|pro|ao|algum|alguma|agora|hoje|cidade|voce|pode|sabe|e|que|esta|abert[oa]s?|bom|boa|bons|melhor(es)?|opcoes|opcao|lugar(es)?|local|locais|comprar|rota|cria\w*|traca\w*|abr[aei]\w*|faz|passar|passo|perto|dizer|ver)\b/g;
async function cityAtFor(n) { const c = cityIn(n); if (!c || (isUF(c[0]) && !/^(sao paulo|rio de janeiro)$/.test(c[0]))) return null; const p = await cityAt(c); return p || { miss: c[0] }; }
async function kind(c, n, nearest) {
  const word = (n.match(c[0]) || [''])[0], ct = await cityAtFor(n), me = await regionNow(), at = ct && !ct.miss ? ct : me; if (!at) return { text: 'Preciso da sua localização. Ligue o GPS e me peça de novo.' };
  const rest = n.replace(word, ' ').replace(ct && !ct.miss ? flat(ct.name) : ' ', ' ').replace(/[^a-z0-9 ]/g, ' ').replace(FILL, ' ').replace(/\s+/g, ' ').trim();
  let l = (await byKind(at, Object.assign([...c], { w: word }), rest)).slice(0, 20); if (!l.length && rest) return place(word + ' ' + rest, false, true);
  if (ct && !ct.miss && me) l = l.map((x) => ({ ...x, km: kmBetween(me, x) }));
  if (!l.length) return { text: 'Não achei ' + c[1].toLowerCase() + ' na sua região. Me diga o nome ou o endereço, que eu procuro.' };
  if (nearest) { soon(() => goNow(l[0])); return { text: 'O mais perto é ' + l[0].name + ', a ' + farS(l[0].km * 1300) + '. Abrindo a rota.' }; }
  return { text: 'Achei ' + (l.length === 1 ? '1 opção' : l.length >= 20 ? 'várias opções' : l.length + ' opções') + ' de ' + c[1].toLowerCase() + (ct && !ct.miss ? ' em ' + ct.name : ' perto de você') + '. ' + (ct && !ct.miss ? '' : 'A mais perto é ' + l[0].name + ', a ' + farS(l[0].km * 1300) + '. ') + 'Toque em uma, ou me diga o número.', el: placeCards(l, c[3] === 'h' ? 'Em emergência, ligue 192.' : OPENNOTE), pick: true };
}
async function charge2() {
  const at = await regionNow(); if (!at) return { text: 'Preciso da sua localização. Ligue o GPS e me peça de novo.' };
  const [a, b] = await Promise.allSettled([cap2(nearby(at, ['["amenity"="charging_station"]'], 30), 9000), around25(at, 30).then((l) => l.filter((x) => x.k === 'c'))]); if (a.status === 'rejected' && b.status === 'rejected') throw a.reason;
  const l = byKm(at, merge(a.value || [], b.value || [])).slice(0, 15).map((x) => ({ ...x, ic: '🔌', name: x.name || 'Ponto de recarga' }));
  return l.length ? { text: 'Achei ' + (l.length === 1 ? '1 ponto' : l.length + ' pontos') + ' de recarga. O mais perto é ' + l[0].name + ', a ' + farS(l[0].km * 1300) + '. A maioria é para carros, então confirme a tomada.', el: placeCards(l, 'Muita scooter carrega em tomada comum. Peça em um comércio de confiança.'), pick: true } : { text: 'Não achei ponto de recarga em 30 km. Muita scooter carrega em tomada comum: peça em um comércio de confiança.' };
}
async function place(raw, only, noKind) {
  const w = flat(raw).replace(/^(a |o |ao |as |os |minha |meu |um |uma )+/, '').replace(/[?.!]+$/, '').trim(), s = saved();
  const go3 = (x, t) => { if (only) return { text: x.name + (x.addr ? ' fica em ' + x.addr : '') + '. Toque para eu levar você.', el: placeCards([x]), pick: true }; soon(() => goNow(x)); return { text: t }; };
  for (const [k, re] of [['casa', /^(minha )?casa$/], ['trabalho', /^((meu )?trabalho|servico)$/]]) if (re.test(w)) { if (s[k]) return go3(s[k], k === 'casa' ? 'Vamos para casa! Abrindo a rota.' : 'Vamos para o trabalho! Abrindo a rota.'); expect('salvar', k); return { text: 'Ainda não sei onde fica ' + (k === 'casa' ? 'a sua casa' : 'o seu trabalho') + '. Me diga o endereço, com rua, número e cidade, que eu guardo.' }; }
  if (/^(minha )?(scooter|onde (eu )?estacionei|local salvo)/.test(w) && track.park) { soon(() => { if (LV) endTalk(); $('ai').close(); $('park-walk').onclick(); }); return { text: 'Vou mostrar o caminho até a scooter.' }; }
  if (/^(ponto de )?(recarga|carregador|carregar)/.test(w)) return charge2();
  const near3 = /\bmais (perto|proxim[oa])\b/.test(w), c = !noKind && CATS.find((k) => k[0].test(w)); if (c) { const r = await kind(c, w, near3 && !only); return r; }
  if (!looksAddr(raw)) { const cc = cityIn('em ' + w) || [w, ''], hit = (await cities().catch(() => [])).some((x) => flat(x.name) === cc[0]); if (hit) { const p = await cityAt(cc); if (p) return go3({ ...p, addr: 'Centro da cidade' + (p.uf ? ' · ' + p.uf : '') }, 'Vamos para ' + p.name + '. Abrindo a rota.'); } }
  const at = await regionNow(), f = await findPlaces(raw.replace(/[?.!]+$/, '').trim(), at), l = f.list || [], isA = looksAddr(raw), miss2 = (x) => /número não encontrado/.test(x.addr || '');
  if (!l.length && !(f.far || []).length) return { text: 'Não achei “' + raw.trim() + '”. Tente com a rua, o número e a cidade. Por exemplo: Rua Tal, 120, Marialva.' };
  if (!l.length) return { text: 'Na sua região não achei. Encontrei em outras cidades. É algum destes?', el: placeCards(f.far.slice(0, 10)), pick: true };
  const same = l.filter((x) => tidy(x.name) === tidy(l[0].name)), sure = !miss2(l[0]) && (isA ? l[0].sure !== false && (l.length === 1 || same.length === 1) : l.length === 1 || (tidy(l[0].name) === tidy(raw) && (same.length === 1 || (same[1].km || 0) > (l[0].km || 0) + 5)));
  const mine2 = !sure && isA && !miss2(l[0]) && l[0].sure !== false && cityNow && !l.some((x) => x.asked) ? l.filter((x) => x.city === cityNow) : [];
  if (mine2.length === 1) return go3(mine2[0], 'Achei: ' + mine2[0].name + ', em ' + mine2[0].city + '. Abrindo a rota. Se for em outra cidade, me diga qual.');
  if (sure) return go3(l[0], 'Achei: ' + l[0].name + (l[0].addr ? ', ' + l[0].addr.replace(/ · /g, ', ') : '') + '. Abrindo a rota, e já vou guiando.');
  return { text: miss2(l[0]) ? 'Achei a rua, mas não esse número. Qual destes é o certo?' : 'Achei mais de um. Qual destes é o certo? Toque nele, ou me diga o número.', el: placeCards(l.slice(0, 12)), pick: true };
}
const GOTO = /^\W*(?:charlot+e?\W+)?(?:por favor\W+)?(?:(?:agora |entao )?(?:eu )?(?:quero|queria|preciso|gostaria(?: de)?|vou|pode|vamos|bora|tenho que)\s+)?(?:voce )?(?:me |eu )?(?:lev[ae]r?(?:-me| eu)?|navega[r]?|tra[c]a[r]?(?: a| uma)? rota|(?:faz|faca|fazer|cria|criar|crie|abre|abrir|abra|monta|montar|ativa|ativar|inicia|iniciar) (?:a |uma )?rota|rota|caminho|ir|chegar|gui[ae]r?(?:-me)?|como (?:eu )?(?:chego|faco (?:para|pra) (?:ir|chegar))|qual (?:e )?o (?:melhor )?caminho|vamos|partiu|bora)\s+(?:ate|para|pra|pro|ao|aos|a|na|no|em)\s+(?:(?:o|a) (?:endereco )?)?(.{2,90})$/;
const WHEREIS = /^\W*(?:charlot+e?\W+)?(?:onde (?:e que )?(?:fica|e)|qual (?:e )?o endereco (?:d[aeo]s?)|(?:me )?(?:mostra|procura|acha|encontra|busca)r?(?: no mapa)?)\s+(?:o |a |os |as )?(.{3,90})$/, NOTMAP = /\b(tela|graficos?|checklist|configurac\w*|historico|parte|aba|aplicativo|app|musica|clima|bateria|rotina|manutencao|comer|almocar|jantar|dormir|scooter nova|voce|la|ali)\b/;

// ---- consertos: mesma lista do Brasil inteiro, agora nos cartões que já saem guiando ----
async function fix(n, where) {
  const ct = where || await cityAtFor(n), me = await regionNow(), at = ct && !ct.miss ? ct : me; if (ct && ct.miss) return { text: 'Não achei a cidade “' + ct.miss + '”. Escreva o nome completo, com o estado se puder.' };
  if (!at) return { text: 'Preciso da sua localização. Ligue o GPS e me peça de novo.' };
  let all = (await repairs(at)).map((x) => ({ ...x, addr: [x.kind, x.addr].filter(Boolean).join(' · ') })); if (at === ct && me) all = all.map((x) => ({ ...x, km: kmBetween(me, x) }));
  if (!all.length) return { text: 'Não achei oficinas cadastradas ' + (at === ct ? 'em ' + ct.name : 'na sua região') + '.' };
  const start = /borrach|pneu/.test(n) ? 'p' : /bicicletari|\bbicicletas?\b/.test(n) && !/eletric/.test(n) ? 'b' : /bateria|auto ?eletric/.test(n) ? 'a' : '', d = node('div', '', 'fx'), tabs = node('div', '', 'ptabs'), box3 = node('div');
  const draw = (k) => { const l = k ? all.filter((x) => x.k === k) : all; box3.replaceChildren(placeCards(l, 'Ligue antes para confirmar se atendem a sua scooter.')); for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.k === k); return l; };
  for (const [k, t] of [['', 'Todas'], ...Object.entries(RK).map(([a, b]) => [a, b[1] + ' ' + b[0]])]) { const c = k ? all.filter((x) => x.k === k).length : all.length; if (!c) continue; const b = node('button', t + ' (' + c + ')'); b.type = 'button'; b.dataset.k = k; b.onclick = () => { draw(k); talk.pick = true; }; tabs.append(b); }
  if (tabs.children.length > 2) d.append(tabs); d.append(box3); const k0 = start && all.some((x) => x.k === start) ? start : '', l = draw(k0), e = all.filter((x) => x.k === 'e').length;
  return { text: 'Achei ' + all.length + ' locais ' + (at === ct ? 'em ' + ct.name + ' e região' : 'na sua região') + (e ? ', ' + e + (e === 1 ? ' deles de scooter ou veículo elétrico' : ' deles de scooters e elétricos') : '') + '. ' + (at === ct ? '' : (k0 ? RK[k0][0] : 'O mais indicado') + ': ' + l[0].name + ', a ' + farS(l[0].km * 1300) + '. ') + 'Toque em um, ou me diga o número, que eu levo você.', el: d, pick: true };
}
showRepairPlaces = async (q, where) => { let x; try { x = await fix(typeof q === 'string' ? flat(q) : '', where); } catch (e) { x = { text: 'Não consegui consultar a lista agora. Tente de novo em instantes.' }; } aiMsg(x.text); talk.pick = !!x.pick; showEl(x.el); };

// ---- queda e mal-estar: primeiro a pessoa, depois a scooter ----
const FELL = /\b((eu )?(cai|caimos|tombei|capotei)( d[ae]| com| na| no| agora|\W*$)|levei um tombo|me acidentei|sofri (um )?acidente|bati (a |de |com a |a minha |com a minha )?scooter|fui atropelad[oa]|me atropelaram)\b|\bcai d[ae] (minha )?scooter/, SICK = /\b(passando mal|dor no peito|falta de ar|nao consigo respirar|vou desmaiar|desmaiei|estou tont[oa]|sangrando( muito)?|quebrei (o |a )(braco|perna|pe|mao|punho|clavicula))\b/;
const call192 = () => { if (LV) endTalk(); if (window.ScootersNative) open_('tel:192'); else location.href = 'tel:192'; };
let calmT = 0;
function hurt(sick) {
  expect('192'); clearTimeout(calmT); if (navigator.onLine !== false) hereNow().catch(() => {});
  const d = node('div', '', 'sosc'); d.innerHTML = '<a class="k" href="tel:192">🚑 Ligar 192 agora</a><button type="button">💬 Avisar ' + esc(contact() ? contact().name : 'alguém') + '</button>'; d.querySelector('button').onclick = () => { if (LV) endTalk(); openSos(); };
  return { text: 'Calma, eu estou com você. Posso chamar a ambulância? Toque em Ligar 192, ou diga sim que eu abro a ligação. ' + (sick ? 'Pare a scooter em lugar seguro, sente e respire devagar. Não volte a pilotar agora.' : 'Não tire o capacete e tente não mexer o pescoço. Peça para alguém sinalizar a rua.'), el: d };
}
function fell() {
  expect('queda'); clearTimeout(calmT);
  // sem resposta: deixa o socorro pronto na tela
  calmT = setTimeout(() => { if (waiting2() && waitS.k === 'queda') { if (LV) endTalk(); openSos(); speak('Você não me respondeu. Deixei o 192 na tela. Se precisar, toque para ligar.'); } }, 40000);
  return { text: 'Nossa! Você está bem? Se machucou?', el: chips([['🤕 Me machuquei', 'me machuquei'], ['🙂 Estou bem', 'estou bem, não me machuquei'], ['🚑 Chamar 192', call192]]) };
}
function fellAnswer(n, w) {
  const ok2 = /\b(estou bem|to bem|tudo bem|nao me machuquei|nao machuquei|nada grave|foi leve|so um susto|^nao\b)/.test(n), bad2 = /\b(me machuquei|machuquei|machucad\w|dor|doendo|sangr\w*|quebr\w*|sim|nao estou bem|nao consigo|perna|braco|cabeca|mal|ajuda)\b/.test(n);
  if (w.k === 'queda') { clearTimeout(calmT); if (/nao estou bem|nao to bem/.test(n) || (bad2 && !ok2)) return hurt(); if (ok2) { expect('conferir'); return { text: 'Que alívio! Respire um pouco e saia da pista. A dor pode aparecer depois: se sentir tontura ou dor forte, procure um médico. Quer conferir a scooter comigo antes de voltar a rodar?', el: chips([['✅ Conferir a scooter', 'sim'], ['🔧 Oficinas perto', 'oficina de scooter perto de mim']]) }; } return null; }
  if (w.k === '192') { if (/^\W*(sim|pode|chama|liga|quero|por favor|isso|rapido)\b/.test(n)) { soon(call192); return { text: 'Abrindo a ligação para o 192. Toque no botão verde e diga onde você está.' }; } if (/^\W*nao\b/.test(n)) { waitS = null; return { text: 'Tudo bem. O 192 continua aí na tela. Se a dor aumentar ou ficar tonto, ligue na hora.' }; } }
  if (w.k === 'conferir' && /^\W*(sim|quero|pode|vamos|bora|claro)\b/.test(n)) { waitS = null; soon(() => { if (LV) endTalk(); $('ai').close(); go('check'); }); return { text: 'Vamos lá. Olhe os freios, o guidão, as rodas e as luzes. Se algo estiver torto ou solto, não volte rodando.' }; }
  return null;
}

// ---- controle do aplicativo ----
async function whereAmI() {
  const p = await hereNow(), u = new URLSearchParams({ format: 'jsonv2', lat: p.lat.toFixed(5), lon: p.lng.toFixed(5), zoom: '18', addressdetails: '1', 'accept-language': 'pt-BR' }), d = await polite(SVC.lugar.replace(/search$/, 'reverse') + '?' + u, {}, 9000), a = d.address || {};
  const t = [[a.road || a.pedestrian, a.house_number].filter(Boolean).join(', '), a.suburb || a.neighbourhood, a.city || a.town || a.village || a.municipality].filter(Boolean).join(', '); return t ? 'Você está perto de ' + t + '.' : 'Achei a sua posição, mas o mapa não tem o nome da rua.';
}
const setHome = async (k, raw) => {
  let x; if (raw) { const f = await findPlaces(raw, await regionNow()); x = f.list[0] || (f.far || [])[0]; } else { const p = await hereNow(); let t = ''; try { t = (await whereAmI()).replace(/^Você está perto de |\.$/g, ''); } catch (e) {} x = { name: t || 'Local salvo', addr: '', ...p }; }
  if (!x) { expect('salvar', k); return 'Não achei esse endereço. Tente de novo com rua, número e cidade.'; }
  write('scooters-places', { ...saved(), [k]: { name: k === 'casa' ? 'Casa' : 'Trabalho', addr: [x.name, x.addr].filter(Boolean).join(' · '), lat: x.lat, lng: x.lng } }); waitS = null;
  return 'Pronto! Guardei ' + (k === 'casa' ? 'a sua casa' : 'o seu trabalho') + ' em ' + [x.name, x.addr].filter(Boolean).join(', ').replace(/ · /g, ', ') + '. Quando quiser, diga: me leva para ' + (k === 'casa' ? 'casa' : 'o trabalho') + '.';
};
const off = (n) => /\b(deslig\w*|desativ\w*|tir[ae]\w*|par[ae]\w*|sem|remov\w*|cal[ae]\w*|silenci\w*)\b/.test(n), onv = (n) => /\b(lig[au]\w*|ativ\w*|coloc\w*|deix\w*|quero|volt\w*)\b/.test(n) && !/\bdeslig|desativ/.test(n);
const slide = (id, by, lo, hi) => { const e = $(id); e.value = Math.min(hi, Math.max(lo, +e.value + by)); e.oninput(); };
function control(n) {
  const few = n.split(/\s+/).length <= 14; if (!few) return null; let x;
  const act = (f, t) => { soon(() => { if (LV) endTalk(); if ($('ai').open) $('ai').close(); f(); }); return t; };
  if (/\b(onde (e que )?(eu )?(estou|to)|qual (e )?(o )?meu endereco|que rua e (essa|esta))\b/.test(n)) return whereAmI();
  if (/\b(salv|guard|marc|defin)\w*\b.*\b(casa|trabalho)\b/.test(n) && /\b(aqui|este|esse|local|lugar|onde estou)\b/.test(n)) return setHome(/trabalho/.test(n) ? 'trabalho' : 'casa');
  if ((x = n.match(/\b(?:minha casa|meu trabalho) (?:e|fica) (?:n[ao] |em )?(.{6,80})$/))) return setHome(/meu trabalho/.test(n) ? 'trabalho' : 'casa', x[1]);
  if (N && N.state === 'pronta' && !N.on && !N.check && /^\W*(pode )?(inici\w*|comec\w*|vamos|bora|partiu)( a| essa| esta)?( rota| navegacao| agora)?\W*$/.test(n)) return N.r.hw ? act(() => {}, 'Essa rota passa pela rodovia. Confira na tela e toque em Ir pela rodovia, se for mesmo preciso.') : act(beginNav, 'Vamos!');
  if (N && !N.on && N.list && N.list.length > 1 && /\b(outra|outro) (rota|caminho)\b/.test(n)) return act(() => nv.querySelector('[data-a="outra"]')?.click(), 'Mostrando outro caminho.');
  if (/\b(centraliz\w*|mostr\w*|ver)\b.*\b(rota (inteira|toda)|a rota)\b|centraliz\w* (a )?rota/.test(n)) return act(() => { fullMap(true); seeRoute(); }, N || T.pts.length > 1 ? 'Mostrando a rota inteira.' : 'Ainda não há rota no mapa. Me diga para onde vamos.');
  if (/\b(centraliz\w*|volt\w*|mostr\w*)\b.*\b(em mim|minha posicao|onde (eu )?estou|scooter no mapa)\b/.test(n)) return act(() => { fullMap(true); seeMe(); }, 'Voltando para onde você está.');
  if (/\b(fech\w*|diminu\w*|reduz\w*)\b.*\bmapa\b/.test(n)) return act(() => fullMap(false), 'Fechando o mapa grande.');
  if (/\btela\b/.test(n) && /\b(ligad|acesa|ativa|apag|deslig|min)/.test(n)) { x = n.match(/\b(5|10|15|cinco|dez|quinze)\b/); if (x) { const m = +({ cinco: 5, dez: 10, quinze: 15 }[x[1]] || x[1]); setScr({ on: false, min: m }); return 'Pronto: a tela apaga depois de ' + m + ' minutos.'; } if (/sempre|ligad|acesa|ativa|nao (apag|deslig)/.test(n)) { setScr({ on: true }); return 'Pronto: a tela fica sempre ligada com o app aberto.'; } }
  if (NAT && /\b(avisos?|notificac\w*|lembretes?)\b/.test(n) && !/\?|quant|qual/.test(n)) { x = /\b10 min|dez min/.test(n) ? 10 : /\b30 min|trinta min|meia hora/.test(n) ? 30 : /\b(1|uma) hora/.test(n) ? 60 : /\b(3|tres) horas/.test(n) ? 180 : 0; if (x) { setNtc({ on: true, every: x }); refresh(); return 'Pronto: aviso a cada ' + (x < 60 ? x + ' minutos.' : x === 60 ? '1 hora.' : '3 horas.'); } if (off(n)) { setNtc({ on: false }); refresh(); return 'Desliguei os avisos. Quando quiser de volta, é só pedir.'; } if (onv(n)) return mayNotify().then((y) => { if (!y) return 'O Android está bloqueando os avisos. Libere em Notificações.'; setNtc({ on: true }); refresh(); return 'Avisos ligados.'; }); }
  if (/\bvoz da (rota|navegacao)\b|\b(fal[ae]\w*|cal[ae]\w*|silenci\w*) (n?a|durante a) (rota|navegacao)\b/.test(n)) { navMute = off(n); write('scooters-navmute', navMute); return navMute ? 'Certo, fico em silêncio na rota. As instruções continuam na tela.' : 'Voltei a falar na rota.'; }
  if (/\bfal[ae]\w*\b.*\b(mais )?(rapid\w*|deva\w*|lent\w*)\b/.test(n)) { const up = /rapid/.test(n); slide('v-rate', up ? 10 : -10, 80, 130); return up ? 'Pronto, assim está melhor?' : 'Pronto, vou falar mais devagar.'; }
  if (/\b(apag|limp)\w*\b.*\b(recentes|locais|buscas)\b/.test(n)) { write('scooters-recents', []); return 'Limpei os locais recentes.'; }
  if (/\b(finaliz|encerr|termin)\w*\b.*\b(percurso|passeio|corrida)\b/.test(n)) return T.d >= 50 ? doAction('finalizar_percurso') : 'Não há percurso para finalizar agora.';
  return null;
}

// ---- decide o que fazer com cada frase ----
const tail = (q, m) => (flat(q).trim().endsWith(m) ? q.trim().slice(-m.length) : m);
async function guide(n, q) {
  const w = waiting2(); let r;
  if (!w && /^(o que (e|sao|significa|quer dizer)|qual (e )?o significado|quem (e|foi|inventou|descobriu|criou)|por ?que|porque|explique|me explica|historia d|como (faz|fazer|se faz))\b/.test(n) && !/perto/.test(n)) return null;
  // “tem farmácia lá perto?”, “e lá vai chover?”: é sobre o último lugar falado
  { const c = /\b(la|ali|nesse lugar|esse lugar)\b/.test(n) && carryOn(n); if (c && (c.near || c.say || c.tel)) return null; }
  if (!talk.pick && fresh() && talk.list.length && /\b(primeir|segund|terceir|quart|quint)[oa]\b/.test(n) && n.split(/\s+/).length <= 7) { const c = carryOn(n); if (c && c.go) { const p = c.go; soon(() => goNow(p)); return { text: 'Boa escolha! Abrindo a rota até ' + p.name + ', e já vou guiando.' }; } }
  if (w && /^(queda|192|conferir)$/.test(w.k) && (r = fellAnswer(n, w))) return r;
  if (n.split(/\s+/).length <= 14 && !/\bbateria|preco|se eu cair|quando/.test(n)) { if (FELL.test(n)) return /machuq|machucad|quebrei|sangr/.test(n) ? hurt() : fell(); if (SICK.test(n)) return hurt(!/quebrei|sangr/.test(n)); if (/^\W*(eu )?(me machuquei|estou machucad[oa])/.test(n)) return hurt(); }
  if (w && w.k === 'salvar' && n.length > 5 && !GOTO.test(n) && !/\?/.test(q) && (looksAddr(q) || (n.split(/\s+/).length <= 6 && !/\b(onde|quero|preciso|tem|qual|como|quando|fome|cai|me|depois|nao)\b/.test(n)))) return { text: await setHome(w.d, q.trim()) };
  // escolha de um cartão: “a segunda”, “o número 3”, “o mais perto”, ou o nome dele
  if (talk.list.length && fresh() && talk.pick && n.split(/\s+/).length <= 9) {
    const k = n.match(/\b(primeir|segund|terceir|quart|quint)[oa]\b/), d = n.match(/^\W*(?:quero |vamos |pode ser |me leva |ir )?(?:n?[oa] )?(?:numero |opcao )?([1-9]|10|um|dois|tres|quatro|cinco)\W*$/), nm = n.replace(FILL, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const i = k ? ['primeir', 'segund', 'terceir', 'quart', 'quint'].indexOf(k[1]) : d ? (NUMS[d[1]] || +d[1]) - 1 : /^\W*(quero |vamos |me leva )?(n?[oa] )?mais (perto|proxim[oa])\W*$/.test(n) ? 0 : nm.length > 3 && !GOTO.test(n) && !pickFood(n) && !(CATS.some((z) => z[0].test(n)) && nm.split(' ').length < 2) ? talk.list.findIndex((x) => nm.split(' ').every((z) => flat(x.name).includes(z))) : -1;
    if (i >= 0 && talk.list[i]) { const p = talk.list[i]; talk.pick = false; soon(() => goNow(p)); return { text: 'Boa escolha! Abrindo a rota até ' + p.name + ', e já vou guiando.' }; }
  }
  if (w && w.k === 'comida' && n.split(/\s+/).length <= 10) { const f = pickFood(n), any = /tanto faz|qualquer|sei la|nao sei|surpreend|voce escolhe/.test(n); if (f || any) { waitS = null; return food(f, any); } waitS = null; }
  if (/tanto faz a comida/.test(n)) return food(null, true);
  if (n.split(/\s+/).length <= 16 && (HUNGRY.test(n) || (/^\W*(eu )?(quero|queria|to afim de|vamos) (uma? |de )?/.test(n) && pickFood(n) && n.split(/\s+/).length <= 6 && !/receita|como (fazer|faz)|caloria/.test(n)))) { const f = pickFood(n); const asked = /\b(ped[ei]\w*|pec[ao]|pess[ao]|encomend\w*|compr[ae]|manda\w*)\b/.test(n), r2 = f && !(f[1] === 'Comida caseira' && /almoc/.test(n) && !/caseir|marmit/.test(n)) ? await food(f) : askFood(); return asked ? { ...r2, text: 'Fazer o pedido eu ainda não consigo, mas levo você até lá. ' + r2.text } : r2; }
  const c0 = control(n); if (c0) return { text: await c0 };
  if (n.split(/\s+/).length <= 16 && (/\b(oficinas?|borrachari\w*|bicicletari\w*|assistencia tecnica|auto ?eletrica|mecanicos?)\b/.test(n) || (/\b(lojas?|revendas?|concessionarias?)\b/.test(n) && /scooter|moto|eletric|bike|bicicleta/.test(n)) || (/\b(consert\w*|arrum\w*|repar\w*|troc\w*)\b/.test(n) && /\b(onde|perto|proxim\w*|lugar|local|lev\w*|preciso)\b/.test(n) && /scooter|moto|pneu|bateria|freio|bike|bicicleta/.test(n))) && !/\b(como|quanto (custa|e|fica))\b/.test(n)) {
    if (!cityIn(n) && /\b(brasil|pais|estado)\b/.test(n)) return { text: 'Tenho oficinas, bicicletarias e lojas de scooter do Brasil inteiro. Me diga a cidade. Por exemplo: oficina de scooter em Curitiba.' };
    const r2 = await fix(n); if (r2.el && /\b(lev[ae]\w*|vamos|ir)\b.*\bmais (perto|proxim[oa])\b/.test(n)) { const p = [...talk.list].sort((a, b) => a.km - b.km)[0]; soon(() => goNow(p)); return { text: 'A mais perto é ' + p.name + ', a ' + farS(p.km * 1300) + '. Abrindo a rota.' }; } return r2;
  }
  if (/onde (eu )?(posso |consigo |da para |da pra )?(carreg|recarreg)|ponto de recarga|carregador (perto|proximo)|(quero|preciso) (re)?carregar a scooter (aqui )?perto/.test(n)) return charge2();
  let m = n.match(GOTO); if (m && !NOTMAP.test(m[1]) && !/segunda.feira|sabado|domingo|\bfutur/.test(m[1])) return place(tail(q, m[1]));
  m = n.match(WHEREIS); if (m && !NOTMAP.test(m[1]) && !/\?.+/.test(q) && (looksAddr(m[1]) || CATS.some((c) => c[0].test(m[1])) || /^\W*(charlot+e?\W+)?onde fica/.test(n)) && !/\b(pais|capital|planeta|continente|estado|oceano|japao|china|india|russia|franca|italia|portugal|espanha|alemanha|inglaterra|argentina|chile|mexico|canada|estados unidos|africa|europa|asia)\b/.test(m[1])) { const p = await place(tail(q, m[1]), true), t = talk.list[0]; if (p.el && (looksAddr(m[1]) || CATS.some((c) => c[0].test(m[1])) || (t && tidy(t.name).includes(tidy(m[1]).slice(0, 12))))) return p; return null; }
  if (looksAddr(q) && /^\s*(rua|r\.|avenida|av\.?|travessa|alameda|rodovia|estrada|praca|\d{5}-?\d{3})\s?/.test(n) && n.split(/\s+/).length <= 12) return place(q);
  const nd = NEED.find((x) => x[0].test(n)), n2 = nd && !CATS.some((c) => c[0].test(n)) ? nd[1] : n, c = CATS.find((k) => k[0].test(n2.replace(/[?.!]+$/, '')));
  if (c && n.split(/\s+/).length <= 12 && !/pesso|estacionei|minha scooter|\bvagas?\b|quanto|historia|o que e|melhor banco|conta no/.test(n) && (nd || /\b(perto|proxim\w*|onde|tem|ha|quero|preciso|procur\w*|ach[ae]\w*|encontr\w*|mostr\w*|list\w*|quais|lev[ae]\w*|ir|vamos)\b/.test(n) || (cityIn(n) && !c[0].test(cityIn(n)[0])) || (n.split(/\s+/).length <= 5 && n.search(c[0]) === 0 && !/\?/.test(q)) || n.replace(c[0], '').replace(FILL, '').trim().length < 2)) return kind(c, n2.replace(/[?.!]+$/, ''), /\b(lev[ae]\w*|vamos|ir|rota)\b.*\bmais (perto|proxim[oa])\b/.test(n));
  return null;
}
talk.pick = false; let lastEn = 0;
{ const f = ask; ask = async (q) => {
  // mensagem de áudio: a marca precisa valer na hora de escrever a pergunta, mesmo depois da busca
  const sp = heard = spoken, as = (g) => { const o = spoken; spoken = sp; try { return g(); } finally { spoken = o; } };
  const n0 = digits(flat(q.replace(NAME, ' ')).replace(/^[\s,.!?]+/, '')).replace(/\s+/g, ' ').trim(), eng = isEn(n0) || (Date.now() - lastEn < 3e5 && !!fromEn(n0) && !/[ãõçáéíóúâêô]/i.test(q) && (povo(n0) === n0 || /^(burgers?|pizza|sushi|coffee)$/.test(n0))), n = eng ? fromEn(n0) || (lang === 'en' ? '' : povo(n0)) : povo(n0), T3 = (x) => (eng ? toEn(x) : x); let r = null, shown = false, w = null;
  if (eng) lastEn = Date.now(); else if (n0.split(' ').length > 2) lastEn = 0;
  if (!n) return as(() => f(q));
  const t = setTimeout(() => { shown = true; as(() => aiMsg(q, true)); w = aiMsg(T3('Procurando...')); }, 350);
  try { r = (!eng && learn(n0, q.replace(NAME, ' '))) || await guide(n, n === n0 ? q.replace(NAME, ' ') : n.length && flat(q).endsWith(n.split(' ').slice(-2).join(' ')) ? q.replace(NAME, ' ') : n); } catch (e) { r = { text: navigator.onLine === false ? 'Estou sem internet para procurar agora. Tente de novo quando o sinal voltar.' : e && (e.code === 1 || e.code === 3 || e.message === 'GPS') ? 'Não achei a sua posição. Ligue o GPS e me peça de novo.' : 'Não consegui consultar o mapa agora. Tente de novo em instantes.' }; }
  clearTimeout(t);
  if (!r) { if (shown) { w.remove(); $('ai-msgs').lastElementChild.remove(); } if (!(talk.pick && /^\W*(sim|quero)\W*$/.test(n))) talk.pick = false; 
    // gíria que muda o sentido (tempo, bateria, defeito): responde pela frase traduzida, mostrando a original
    if (n !== n0 && !eng && /\b(vai chover|como esta a bateria|minha scooter nao liga|perdeu forca|socorro)\b/.test(n) && !/\b(vai chover|como esta a bateria|nao liga|perdeu forca|socorro)\b/.test(n0)) { alias = q; try { return await as(() => f(n)); } finally { alias = ''; } }
    return as(() => f(q)); }
  if (!shown) as(() => aiMsg(q, true)); r.text = T3(r.text); if (eng && r.el) { domEn(r.el); new MutationObserver((m, o) => { o.disconnect(); domEn(r.el); o.observe(r.el, { childList: true, subtree: true }); }).observe(r.el, { childList: true, subtree: true }); }
  if (w) w.textContent = r.text; else aiMsg(r.text);
  talk.pick = !!r.pick; talk.offer = false; if (r.el) showEl(r.el);
  turns = [...turns, { q: String(q).slice(0, 300), a: String(r.text).slice(0, 500) }].slice(-8); talk.t = Date.now(); talk.topic = '';
  return r.text; }; }
// os mesmos poderes para a IA, quando a frase é diferente do previsto
const late2 = (p) => { p.then((r) => { if (!r) return; aiMsg(r.text); talk.pick = !!r.pick; if (r.el) showEl(r.el); }, () => aiMsg('Não consegui consultar o mapa agora. Tente de novo em instantes.')); };
{ const f = doAction; doAction = (name, x = {}) => {
  if (name === 'navegar' && x.destino) { late2(place(String(x.destino).slice(0, 80))); return 'Procurando ' + String(x.destino).slice(0, 80) + '.'; }
  if (name === 'buscar_lugares' && x.o_que) { const n = flat(String(x.o_que).slice(0, 60) + (x.cidade ? ' em ' + String(x.cidade).slice(0, 40) : '')), fd = pickFood(n), c = CATS.find((k) => k[0].test(n)); if (/oficina|borrachari|scooter|conserto|autoeletr|bicicletari/.test(n)) late2(fix(n)); else late2(!x.cidade && fd ? food(fd) : /recarg|carreg/.test(n) ? charge2() : c ? kind(c, n) : place(String(x.o_que) + (x.cidade ? ', ' + x.cidade : ''), true)); return 'Procurando.'; }
  if (name === 'configurar' && x.pedido) { const r = control(flat(String(x.pedido))); return typeof r === 'string' ? r : r ? 'Feito.' : null; }
  if (name === 'manutencao_feita') { const k = { pneus: 'pneu', freios: 'freio', parafusos: 'paraf', revisao: 'revisao' }[x.item]; if (!k) return null; careDone(k); return 'Anotado.'; }
  if (name === 'emergencia') { openSos(); return 'Abri a tela de emergência.'; }
  return f(name, x); }; }
{ const f = aiContext; aiContext = () => { const d = f(), s = saved(); d.casa_salva = !!s.casa; d.trabalho_salvo = !!s.trabalho; d.cidade = cityNow || 'desconhecida'; d.contato_de_emergencia = !!contact(); return d; }; }
let cityNow = '';
const learnCity = async () => { try { const at = prev || lastFix || read('scooters-here'); if (!at) return; const l = await around25(at, 6); const k = {}; for (const x of l.slice(0, 15)) if (x.city) k[x.city] = (k[x.city] || 0) + 1; cityNow = (Object.entries(k).sort((a, b) => b[1] - a[1])[0] || [''])[0]; } catch (e) {} };
setTimeout(learnCity, 12000); setInterval(learnCity, 9e5);
// fontes da internet embaixo da resposta
window.addSources = (el, l) => { if (!Array.isArray(l) || !l.length) return; const d = node('div', '', 'src'); d.append(node('small', 'Fontes')); for (const x of l.slice(0, 4)) if (/^https:\/\//.test(x.url)) { const a = node('a', String(x.titulo || x.url).slice(0, 70)); a.href = x.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; d.append(a); } el.after(d); };
Object.assign(ROT, { memo, openMem, wentTo, povo, fromEn, isEn, showEl, learnCity, guide, place, food, control, goNow, placeCards, fell, hurt, waitS: () => waitS });

// ---- volume da voz: reforça a voz natural e solta o microfone antes de falar ----
let actx = null;
const louder = async (el) => {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') await Promise.race([actx.resume(), nap(400)]);
    if (actx.state !== 'running') return; // sem o reforço, toca normal
    const c = actx.createDynamicsCompressor(), g = actx.createGain(); c.threshold.value = -26; c.knee.value = 18; c.ratio.value = 4; c.attack.value = 0.004; c.release.value = 0.18; g.gain.value = 2.1;
    const lim = actx.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
    actx.createMediaElementSource(el).connect(c).connect(g).connect(lim).connect(actx.destination);
  } catch (e) {}
};
window.louder = louder;
// o teste nas configurações: com o microfone aberto, o Android baixa o som ou usa o volume de ligação
window.tryVoice = async (t) => { const was = busy; busy = true; if (rec) { try { rec.abort(); } catch (e) {} } await foneOff(); await nap(250); try { await speak(t); } finally { busy = was; if (!busy) listen(); } };

// ---- barra de conversa: a seta acende quando a pessoa escreve ----
{ const z = node('span', '', 'bz'); z.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 5; i++) z.append(node('i')); $('ai-talk').append(z);
  const mode2 = () => $('ai-form').classList.toggle('tx', !!$('ai-q').value.trim()); $('ai-q').addEventListener('input', mode2); $('ai-form').addEventListener('submit', () => setTimeout(mode2, 0)); mode2(); }
