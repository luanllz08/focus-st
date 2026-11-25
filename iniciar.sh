#!/bin/bash
cd "$(dirname "$0")/frontend"
pkill -f "http.server.*8080" 2>/dev/null
python3 -m http.server 8080 --bind 127.0.0.1 &
echo "Site rodando em http://localhost:8080"
echo "Para parar: pkill -f 'http.server.*8080'"
