mkdir -p saida
python3 -m pip install -q duckdb 2>&1 | tail -1
python3 servicos/locais.py 2>saida/erro.txt
node servicos/rotas.mjs 2>>saida/erro.txt
