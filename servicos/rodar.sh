mkdir -p saida
python3 -m pip install -q duckdb 2>&1 | tail -1
python3 servicos/enderecos.py 41_PR 2>saida/erro.txt
