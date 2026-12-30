pip install -q duckdb; python3 servicos/nomes0.py; curl -s -A "ScootersListTeste/1.0" "https://photon.komoot.io/api/?q=camilo&lat=-23.485&lon=-51.792&limit=8" | head -c 2500 > saida/osm.txt
