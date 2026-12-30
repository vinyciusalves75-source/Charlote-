mkdir -p saida
python3 -m pip install -q duckdb 2>&1 | tail -1
python3 servicos/locais.py 2>saida/erro.txt
python3 servicos/enderecos.py 41_PR,42_SC,43_RS,35_SP,33_RJ,32_ES,31_MG,53_DF,52_GO,51_MT,50_MS,29_BA,28_SE,27_AL,26_PE,25_PB,24_RN,23_CE,22_PI,21_MA,17_TO,16_AP,15_PA,14_RR,13_AM,12_AC,11_RO 2>>saida/erro.txt
