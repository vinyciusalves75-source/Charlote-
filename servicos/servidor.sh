# O mapa do Brasil cabe num servidor de 8 GB e 2 processadores?
mkdir -p saida; L=saida/servidor.txt; log(){ echo "$(date -u +%H:%M:%S) $*" | tee -a $L; }
sudo rm -rf /usr/share/dotnet /usr/local/lib/android /opt/ghc /opt/hostedtoolcache/CodeQL; sudo swapoff -a
W=/mnt/v; sudo mkdir -p $W && sudo chmod 777 $W; [ $(df --output=avail / | tail -1) -gt $(df --output=avail /mnt | tail -1) ] && { W=$HOME/v; mkdir -p $W; }; chmod 777 $W
log "disco $(df -h $W | tail -1)"; nproc; free -g | head -2
for u in https://download.geofabrik.de/south-america/brazil-latest.osm.pbf https://download.openstreetmap.fr/extracts/south-america/brazil-latest.osm.pbf; do e=$(curl -sSfL --retry 3 --retry-delay 5 -A 'ScootersListTeste/1.0' -w '%{http_code} %{size_download}' -o $W/brazil.osm.pbf $u 2>&1); log "$u $e"; [ "$(stat -c %s $W/brazil.osm.pbf 2>/dev/null || echo 0)" -gt 900000000 ] && break; done
[ "$(stat -c %s $W/brazil.osm.pbf 2>/dev/null || echo 0)" -gt 900000000 ] || { log baixar falhou; exit 1; }
log "mapa baixado: $(du -m $W/brazil.osm.pbf | cut -f1) MB"
I=ghcr.io/valhalla/valhalla-scripted:latest; docker pull -q $I
t0=$(date +%s)
docker run -d --name monta --cpus 2 --memory 7500m --memory-swap 7500m -v $W:/custom_files -e serve_tiles=False -e build_elevation=False -e build_admins=True -e build_time_zones=True -e build_tar=True -e server_threads=2 $I >/dev/null
P=0; while [ "$(docker inspect -f '{{.State.Running}}' monta)" = true ]; do m=$(cat /sys/fs/cgroup/system.slice/docker-$(docker inspect -f '{{.Id}}' monta).scope/memory.stat 2>/dev/null | awk '/^anon /{print int($2/1048576)}'); [ "${m:-0}" -gt $P ] && P=$m; sleep 5; [ $(( $(date +%s)-t0 )) -gt 8400 ] && { log tempo esgotado; docker stop monta; }; done
log "montagem: $(( ($(date +%s)-t0)/60 )) min, pico de memoria $P MB, saida $(docker inspect -f '{{.State.ExitCode}} semMemoria={{.State.OOMKilled}}' monta)"
docker logs monta 2>&1 | tail -25 >> $L; ls -la $W >> $L; du -sm $W/* >> $L
docker run -d --name serve --cpus 2 --memory 2000m --memory-swap 2000m -p 8002:8002 -v $W:/custom_files -e use_tiles_ignore_pbf=True -e force_rebuild=False -e build_elevation=False -e server_threads=2 $I >/dev/null
for i in $(seq 1 60); do curl -sf localhost:8002/status >/dev/null && break; sleep 5; done; log "no ar: $(curl -s localhost:8002/status | head -c 200)"
node servicos/servidor.mjs | tee -a $L
log "memoria usando: $(docker stats --no-stream --format '{{.MemUsage}}' serve)"; docker logs serve 2>&1 | tail -5 >> $L
