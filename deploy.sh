#!/bin/bash
set -e

# ═══════════════════════════════════════════════════════════════
#  ASCENSION RPG — Fly.io Deploy Script
#  Usage: ./deploy.sh
# ═══════════════════════════════════════════════════════════════

BOLD="\033[1m"
GREEN="\033[32m"
CYAN="\033[36m"
YELLOW="\033[33m"
RED="\033[31m"
RESET="\033[0m"

APP_NAME="ascension-rp"

echo -e "\n${BOLD}${CYAN}══════════════════════════════════════${RESET}"
echo -e "${BOLD}${CYAN}  🗡  ASCENSION RPG — Fly.io Deploy   ${RESET}"
echo -e "${BOLD}${CYAN}══════════════════════════════════════${RESET}\n"

# ── 1. Check flyctl installed ──────────────────────────────────
if ! command -v fly &>/dev/null; then
  echo -e "${YELLOW}⚠  flyctl non trouvé. Installation...${RESET}"
  curl -L https://fly.io/install.sh | sh
  export PATH="$HOME/.fly/bin:$PATH"
fi

# ── 2. Auth check ──────────────────────────────────────────────
echo -e "${BOLD}▶ Vérification de l'authentification Fly.io...${RESET}"
if ! fly auth whoami &>/dev/null; then
  echo -e "${YELLOW}  → Connexion requise${RESET}"
  fly auth login
fi
echo -e "${GREEN}  ✓ Connecté : $(fly auth whoami)${RESET}"

# ── 3. Create or use existing app ─────────────────────────────
echo -e "\n${BOLD}▶ Application Fly.io...${RESET}"
if fly apps list 2>/dev/null | grep -q "^${APP_NAME}"; then
  echo -e "${GREEN}  ✓ App '${APP_NAME}' déjà existante${RESET}"
else
  echo -e "  → Création de l'app '${APP_NAME}' (région Paris)..."
  fly apps create "${APP_NAME}" --org personal
fi

# ── 4. Create persistent volume for SQLite ────────────────────
echo -e "\n${BOLD}▶ Volume persistant (SQLite)...${RESET}"
if fly volumes list -a "${APP_NAME}" 2>/dev/null | grep -q "ascension_data"; then
  echo -e "${GREEN}  ✓ Volume 'ascension_data' déjà existant${RESET}"
else
  echo -e "  → Création du volume 1GB à Paris..."
  fly volumes create ascension_data --region cdg --size 1 -a "${APP_NAME}"
fi

# ── 5. Set secrets ────────────────────────────────────────────
echo -e "\n${BOLD}▶ Configuration des secrets...${RESET}"
echo -e "${YELLOW}  Les secrets suivants sont nécessaires :${RESET}"
echo -e "    • DISCORD_CLIENT_ID"
echo -e "    • DISCORD_CLIENT_SECRET"
echo -e "    • DISCORD_REDIRECT_URI  (ex: https://${APP_NAME}.fly.dev/api/auth/discord)"
echo -e "    • NEXTAUTH_SECRET       (clé aléatoire, ex: openssl rand -base64 32)"
echo -e "    • NEXT_PUBLIC_BASE_URL  (ex: https://${APP_NAME}.fly.dev)"
echo ""

# Check if secrets already set
EXISTING=$(fly secrets list -a "${APP_NAME}" 2>/dev/null | grep -c "DISCORD" || echo "0")
if [ "$EXISTING" -gt 0 ]; then
  echo -e "${GREEN}  ✓ Secrets Discord déjà configurés${RESET}"
  read -p "  Reconfigurer les secrets ? (o/N) : " RESET_SECRETS
  if [[ "$RESET_SECRETS" =~ ^[Oo]$ ]]; then
    EXISTING=0
  fi
fi

if [ "$EXISTING" -eq 0 ]; then
  echo -e "\n${BOLD}  Entrez vos credentials Discord :${RESET}"
  read -p "  DISCORD_CLIENT_ID     : " DISCORD_CLIENT_ID
  read -s -p "  DISCORD_CLIENT_SECRET : " DISCORD_CLIENT_SECRET
  echo ""
  
  REDIRECT_DEFAULT="https://${APP_NAME}.fly.dev/api/auth/discord"
  read -p "  DISCORD_REDIRECT_URI  [${REDIRECT_DEFAULT}] : " DISCORD_REDIRECT_URI
  DISCORD_REDIRECT_URI="${DISCORD_REDIRECT_URI:-$REDIRECT_DEFAULT}"
  
  BASE_URL_DEFAULT="https://${APP_NAME}.fly.dev"
  read -p "  NEXT_PUBLIC_BASE_URL  [${BASE_URL_DEFAULT}] : " NEXT_PUBLIC_BASE_URL
  NEXT_PUBLIC_BASE_URL="${NEXT_PUBLIC_BASE_URL:-$BASE_URL_DEFAULT}"
  
  NEXTAUTH_SECRET=$(openssl rand -base64 32)
  echo -e "  ${CYAN}NEXTAUTH_SECRET généré automatiquement${RESET}"
  
  echo -e "\n  → Envoi des secrets..."
  fly secrets set \
    DISCORD_CLIENT_ID="${DISCORD_CLIENT_ID}" \
    DISCORD_CLIENT_SECRET="${DISCORD_CLIENT_SECRET}" \
    DISCORD_REDIRECT_URI="${DISCORD_REDIRECT_URI}" \
    NEXT_PUBLIC_BASE_URL="${NEXT_PUBLIC_BASE_URL}" \
    NEXTAUTH_SECRET="${NEXTAUTH_SECRET}" \
    DATABASE_URL="file:/data/ascension.db" \
    -a "${APP_NAME}" --stage
    
  echo -e "${GREEN}  ✓ Secrets configurés${RESET}"
fi

# ── 6. Deploy ─────────────────────────────────────────────────
echo -e "\n${BOLD}▶ Déploiement (build Docker + push)...${RESET}"
echo -e "${YELLOW}  Cela peut prendre 3–5 minutes au premier déploiement${RESET}\n"

fly deploy -a "${APP_NAME}" --strategy immediate

# ── 7. Done ───────────────────────────────────────────────────
echo -e "\n${BOLD}${GREEN}══════════════════════════════════════${RESET}"
echo -e "${BOLD}${GREEN}  ✅  Déploiement terminé !            ${RESET}"
echo -e "${BOLD}${GREEN}══════════════════════════════════════${RESET}"
echo -e "\n  🌐  URL : ${BOLD}https://${APP_NAME}.fly.dev${RESET}"
echo -e "  📊  Dashboard : ${BOLD}https://fly.io/apps/${APP_NAME}${RESET}"
echo -e "\n  Commandes utiles :"
echo -e "    fly logs -a ${APP_NAME}          # voir les logs"
echo -e "    fly ssh console -a ${APP_NAME}   # accès SSH"
echo -e "    fly scale memory 1024 -a ${APP_NAME}  # augmenter RAM si besoin"
echo ""
