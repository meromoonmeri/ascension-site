#!/bin/bash
# Ultra-fast server starter for Z.ai sandbox
# Kills stale processes, starts fresh, exits immediately
pkill -f "next-server" 2>/dev/null
pkill -f "next dev" 2>/dev/null
sleep 1
cd /home/z/my-project
npx next dev -p 3000 -H 0.0.0.0 > dev.log 2>&1 &
disown
sleep 5
echo "✓ Serveur actif — $(tail -1 dev.log)"