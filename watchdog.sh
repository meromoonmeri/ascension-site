#!/bin/bash
# Ultra-resilient watchdog — checks every 5s, restarts if dead, survives everything
# Meant to be launched alongside start-dev.sh for double protection

PROJECT="/home/z/my-project"
LOG="$PROJECT/dev.log"

echo "[$(date)] Watchdog active — monitoring next-server" >> "$LOG"

while true; do
  if ! pgrep -f "next-server" > /dev/null 2>&1; then
    # Check if start-dev.sh loop is still running
    if ! pgrep -f "next dev" > /dev/null 2>&1; then
      echo "[$(date)] ⚠ Watchdog: No server process found, force-restarting..." >> "$LOG"
      cd "$PROJECT"
      setsid bash -c 'while true; do npx next dev -p 3000 -H 0.0.0.0 >> /home/z/my-project/dev.log 2>&1; sleep 3; done' &
      disown
      echo "[$(date)] Watchdog: Server restarted" >> "$LOG"
    fi
  fi
  sleep 5
done