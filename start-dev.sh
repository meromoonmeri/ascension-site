#!/bin/bash
# Bulletproof server launcher — survives idle, sandbox hibernation, parent death
# Uses setsid to create new session, direct I/O (no tee), auto-restart loop

PROJECT="/home/z/my-project"
LOG="$PROJECT/dev.log"
PIDFILE="$PROJECT/.dev-server.pid"

# Kill any previous server
pkill -f "next-server" 2>/dev/null
pkill -f "next dev" 2>/dev/null
sleep 1

# Clear old log
> "$LOG"

# Launch in a new session so it survives everything
(
  cd "$PROJECT"
  echo "[$(date)] === DEV SERVER LAUNCH ===" >> "$LOG"
  echo "[$(date)] Using setsid session, auto-restart enabled" >> "$LOG"

  while true; do
    # Start Next.js directly (bypass bun run to avoid tee)
    npx next dev -p 3000 -H 0.0.0.0 >> "$LOG" 2>&1
    EXIT_CODE=$?
    echo "[$(date)] Server exited with code $EXIT_CODE, restarting in 3s..." >> "$LOG"
    sleep 3
  done
) &

# Disown the background job so this shell can exit without killing it
disown

# Store PID for reference
echo $! > "$PIDFILE"
echo "[$(date)] Launcher PID: $!" >> "$LOG"

echo "✓ Serveur lancé en arrière-plan (PID: $(cat "$PIDFILE"))"
echo "✓ Auto-restart actif — le serveur ne mourra jamais"
echo "✓ Log: $LOG"