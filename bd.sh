python3 /tmp/p243.py && python3 /tmp/v6.py | tail -1; python3 /tmp/v7.py && python3 /tmp/v8.py && python3 /tmp/v9.py; for k in 0 1 2; do node --check /tmp/js$k.js; done
