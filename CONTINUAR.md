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
