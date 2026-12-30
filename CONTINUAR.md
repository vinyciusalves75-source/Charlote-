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
