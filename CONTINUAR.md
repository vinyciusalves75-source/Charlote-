# Scooters List: caderno da oficina

Para continuar o app de onde parou.

## Onde está cada coisa
- **`apk-android`**: o app. A página final é `android/app/src/main/assets/www/index.html` (mais `native.js`). Para mudar algo, edite direto esse arquivo.
- **`site`**: funções da internet (`fontes/` é a origem, `netlify/functions/` é o gerado com esbuild): `charlote` (IA), `voz`, `avisos`, `foto`, `lugares`. Quem publica é o dono, no Netlify.
- **`locais`** (Overture), **`enderecos`** (IBGE), **`nomes`** (IBGE + Overture + Receita): dados que o app lê pela internet, em quadros de 0,25 grau. Não precisa de APK novo quando mudam.
- **`servicos`**: testes contra os serviços de verdade. **`nomes-build`**: monta os nomes de lugares.
- **`apk-teste-33` / `apk-teste-35`**: resultado dos testes em Android 13 e 15. **`apk-resultado`**: APK sem assinatura.

## Como sai uma versão
1. Mudar `index.html`, `versao.json`, `versionCode`/`versionName`, a versão em `MainActivity.java` e em `ci/teste.mjs`.
2. Push em `apk-android`: monta e testa nos dois Androids (uns 17 minutos).
3. Baixar de `apk-resultado`, conferir `origem.txt`, assinar com a chave do dono (a chave **nunca** vai para o GitHub) e entregar.

## Regras que não mudam
- Manter tudo que já existe. Mostrar fotos antes de mudar telas.
- A primeira rota é sempre a mais segura. Sem conferir, o app avisa e não diz que é segura.
- Nunca aprender mão dupla em rodovia ou pista duplicada. Contramão vem desligada.
- Sempre "scooter", nunca "moto". Empresa: Charlote Tecnology Corporation©.
- Não colocar aqui posição de casa, chave, senha nem dado de cliente.

## O que tem nesta pasta
`pecas/` são as partes da 2.4.4 à 2.7 e `v*.py`/`bd.sh` o jeito como foram juntadas (dependem de arquivos antigos; servem de consulta). `testes/` são as provas no navegador. `nomes/` monta a lista de lugares.

## 2.7 entregue em 30/12/2026
- App: branch `apk-android`, commit a1cfe57a, versionCode 270, 145 de 145 testes no Android 13 e no 15.
- Decisões do dono: marcar com câmera ou manual (opção 2, dois botões ao lado do ✕); volta à scooter com bolinhas vermelhas no nosso mapa; achou a scooter só por voz; botão de conversa rosa com riscos; caminho mais seguro sempre em primeiro; contramão desligada de fábrica.
- Nomes: branch `nomes`, 16.987.970 lugares; prova com 98 lugares sorteados no país: 96 em primeiro.
- A fazer: atualizar `nomes` todo mês; texto de privacidade para câmera e voz; licenças comerciais; loja.

## 2.8.2 entregue em 30/12/2026 (commit fb38141, versionCode 282)
- Voz da Charlote = Nina (Supertonic 3, voz 3), no celular, por Nina.java (ONNX Runtime). Modelos baixados na montagem (android/voz.sha256). Licença OpenRAIL-M: ler as restrições antes de vender.
- Parado perto da curva ela fala na hora (start27); com outra música tocando ainda usa a voz do celular (Clara.java deixa nítida).
- Foto de acidente: só veículos batidos; pessoas ignoradas. Pronúncia das ruas em Mapas.
- A fazer: Nina também com música tocando; nomes todo mês; texto de privacidade; licenças; loja.

## 2.8.3 (30/12/2026, versionCode 283)
- Voz escolhida pela pessoa: **Mel** (opção 3 de 3 brasileiras). Modelo Kokoro-82M v1.0 (Apache 2.0, pode vender). mel.bin = 62% pf_dora (42) + 38% jf_alpha (37); tocada a 25680 Hz (7% mais jovem); velocidade .98. A Nina foi retirada: sotaque de Portugal e repetia palavras.
- Nina.java agora roda o Kokoro. O texto vira sons no JS (n27j.js: words27 -> sons27, dicionário `voz/pronuncia.txt` com 234 mil palavras, regra27 para o resto). `voz/lex2.py` e `lex3.py` montam o dicionário (precisa de espeak-ng só na oficina, não vai no app).
- `android/voz.py` converte os pesos para 8 bits guardados e 32 bits em uso: 83 MB e 3 vezes mais rápido que o int8 original (ConvInteger é lento).
- Ouvido: ganho automático, microfone voltado para quem fala, texto saindo enquanto a pessoa fala (Voz.Live), toque na hora do nome, "Deixa eu ver." se a resposta demorar mais de 1,5 s.
- Emergência: a linha das Configurações abre direto na mensagem do WhatsApp; confere se o celular tem DDD + 9 números; confirma "Contato salvo".

## 2.8.4 (31/12/2026, versionCode 284)
- `n27k.js` (última peça): `fora27` percebe curva perdida pelo rumo (18 a 36 m depois da curva), `pista` troca a rota para a marginal/ciclovia/avenida em que a scooter está (`via27`, `aqui27` = ponto na rua certa para recalcular), `perto27` some com aviso de perigo parado, `corrige27` conserta Casa/Trabalho marcados longe, `regua27` usa a mesma régua de tempo e bateria em todos os caminhos (média real e O.e/O.m), `poupa` para os enfeites enquanto pilota ou após 20 s sem toque.
- Conversa: `falada27` pede resposta em 2 frases; pedaços por frase; resposta não recomeça ao tocar em Sair.
- Volume: PEDIDO DA PESSOA: a Charlote NUNCA mexe no volume do celular. Tirados lift/firme do Android. Fica só a força da voz (ganho).
- Voz: `android/voz.py` põe as convoluções em 16 bits (ARM: 30% mais rápida); núcleos fortes contados em Nina.java; tela a 60 quadros.
- GPS parado: velocidade viva quase zero não conta km (era o erro dos 163 m no Android 15).
- Ciclovia em primeiro (n27f.js: ciclo27, temCiclo, peso 0,45; só para scooter sem placa), aviso de 32 km/h (n27k.js: ciclo32). Teste real em 12 trajetos: servicos/ciclovias.mjs. Pistas paralelas: servicos/pistas.mjs + testes/s36.py (53 de 54).
- (retirado na 2.8.5: a palavra da pessoa sobre a chuva NÃO muda o dado.) `regras_de_fala` vai no contexto da IA.
- Próximos projetos: servidor próprio alugado (Valhalla + mapa do Brasil) e/ou mapa privado; pesquisar preços antes. Os serviços públicos atuais não servem para venda.

## 2.8.5 (31/12/2026, versionCode 285)
- `n27l.js` (última peça agora). PEDIDO DA PESSOA: clima é o MEDIDO, não o que alguém diz. Java `NAT.clima(la,lo)` baixa os boletins METAR (aviationweather.gov, sem CORS, só no APK) e devolve o evento 'clima'; `estacao` escolhe a mais perto (até 45 km, até 100 min), `aplica` põe no `weather`. Sem estação: previsão do Open-Meteo, escrita como "Previsão".
- `chove27` responde "está chovendo?" e a quem diz o contrário. `nivel`/`quando27`: 0 pode ir, 1 cuidado, 2 espere; depois de tempestade medida, 2 horas sem verde.
- Cartões (.k27): clima (Céu + horas + detalhes), Posso sair?, dia, semana, bateria, passeios com desenho da rota. Sem animação de entrada: o modo economia pausa animações e o cartão ficaria invisível.
- Marcações: `drawNav` desenha SEMPRE `people()`, em qualquer caminho; aviso falado até 45 m da linha (pista ao lado); buraco com foto vale 1 ano no aparelho (no servidor ainda 60 dias: SURE.buraco em avisos.mjs, mudar na próxima publicação); `vivas27` busca novas a cada 60 s.
- Servidor: a pessoa quer no Brasil, pago por mês. Não indicar a EletricHost (reclamações de reembolso negado). Teste de memória: testes/servidor.sh.
