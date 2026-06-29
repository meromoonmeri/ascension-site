#!/bin/sh
set -e

# SQLite lives on the persistent Fly volume
export DATABASE_URL="file:/data/ascension.db"

echo "▶ Running Prisma migrations..."
bunx prisma migrate deploy 2>/dev/null || bunx prisma db push --skip-generate

echo "▶ Starting Next.js on port ${PORT:-8080}..."
exec bun server.js
