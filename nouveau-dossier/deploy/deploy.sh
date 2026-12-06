#!/usr/bin/env bash
# ==========================================================================
#  deploy.sh — Release atomique + rollback pour le front Next.js
#  Lancé par bootstrap.sh (1re release) et par GitHub Actions (CD).
#  À exécuter en tant qu'utilisateur DEPLOY (jamais root).
#
#  Variables attendues (héritées de l'environnement ou de .env.deploy) :
#     APP_ROOT, GIT_REPO, GIT_BRANCH, GIT_TOKEN (optionnel, dépôt privé)
#  Options :  deploy.sh              -> nouvelle release
#             deploy.sh rollback     -> revient à la release précédente
# ==========================================================================
set -Eeuo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ -f "$HERE/.env.deploy" ] && { set -a; source "$HERE/.env.deploy"; set +a; }

APP_ROOT="${APP_ROOT:?APP_ROOT requis}"
GIT_REPO="${GIT_REPO:?GIT_REPO requis}"
GIT_BRANCH="${GIT_BRANCH:-main}"
KEEP="${KEEP_RELEASES:-5}"
HEALTH_URL="http://127.0.0.1:3000/api/health/"
SERVICE="maison-joubert-web"

RELEASES="$APP_ROOT/releases"
SHARED="$APP_ROOT/shared"
CURRENT="$APP_ROOT/current"
say(){ echo -e "\033[1;34m[deploy]\033[0m $*"; }

# --------------------------------------------------------------------------
health() {
  say "Attente du démarrage du service ($HEALTH_URL)..."
  for i in $(seq 1 30); do
    if curl -fsSL -o /dev/null "$HEALTH_URL"; then
      return 0
    fi
    sleep 2
  done
  return 1
}

restart_service() {
  say "Redémarrage du service $SERVICE"
  if sudo systemctl restart "$SERVICE" 2>/dev/null; then
    say "✓ Service $SERVICE redémarré avec sudo systemctl"
  elif sudo /usr/bin/systemctl restart "$SERVICE" 2>/dev/null; then
    say "✓ Service $SERVICE redémarré avec /usr/bin/systemctl"
  elif sudo /bin/systemctl restart "$SERVICE" 2>/dev/null; then
    say "✓ Service $SERVICE redémarré avec /bin/systemctl"
  else
    say "⚠️ Sudo systemctl n'a pas pu être exécuté, tentative direct systemctl..."
    systemctl restart "$SERVICE" || true
  fi
}

rollback_to() {  # $1 = release path
  say "ROLLBACK -> $(basename "$1")"
  ln -sfn "$1" "$CURRENT"
  restart_service
}

if [ "${1:-}" = "rollback" ]; then
  PREV="$(ls -1dt "$RELEASES"/*/ 2>/dev/null | sed -n 2p)"
  [ -n "$PREV" ] || { echo "Aucune release précédente."; exit 1; }
  rollback_to "${PREV%/}"; health && say "Rollback OK" || { echo "Health KO après rollback"; exit 1; }
  exit 0
fi

# --------------------------------------------------------------------------
TS="$(date +%Y%m%d%H%M%S)"
REL="$RELEASES/$TS"
mkdir -p "$REL"
say "Nouvelle release $TS"

# Clone (shallow). Injecte le token pour un dépôt privé sans l'écrire sur disque.
CLONE_URL="$GIT_REPO"
if [ -n "${GIT_TOKEN:-}" ] && [[ "$GIT_REPO" == https://* ]]; then
  CLONE_URL="https://x-access-token:${GIT_TOKEN}@${GIT_REPO#https://}"
fi
if ! git clone --depth 1 --branch "$GIT_BRANCH" "$CLONE_URL" "$REL"; then
  say "Échec clone avec token, tentative direct sur $GIT_REPO..."
  git clone --depth 1 --branch "$GIT_BRANCH" "$GIT_REPO" "$REL"
fi
git -C "$REL" remote set-url origin "$GIT_REPO"  # ne jamais laisser le token dans .git/config
say "Code récupéré ($(git -C "$REL" rev-parse --short HEAD))"

# Auto-mise à jour du script shared/deploy.sh depuis la nouvelle release
if [ -f "$REL/deploy/deploy.sh" ]; then
  cp "$REL/deploy/deploy.sh" "$SHARED/deploy.sh"
  chmod +x "$SHARED/deploy.sh"
  say "shared/deploy.sh mis à jour pour les futurs déploiements"
fi

# Lien vers l'environnement et le contenu volumineux partagé
ln -sfn "$SHARED/.env.local" "$REL/.env.local"
mkdir -p "$SHARED/data-runtime"
rm -rf "$REL/data/runtime"; ln -sfn "$SHARED/data-runtime" "$REL/data/runtime"
# crawl-data & images : le dépôt n'en contient qu'un noyau ; on superpose le complet
if [ -d "$SHARED/crawl-data/blocks" ] && [ "$(ls -A "$SHARED/crawl-data/blocks" 2>/dev/null)" ]; then
  rm -rf "$REL/crawl-data"; ln -sfn "$SHARED/crawl-data" "$REL/crawl-data"
fi
if [ -d "$SHARED/public-images" ] && [ "$(ls -A "$SHARED/public-images" 2>/dev/null)" ]; then
  rm -rf "$REL/public/images"; ln -sfn "$SHARED/public-images" "$REL/public/images"
fi

# Synchronisation automatique du plugin WordPress maison-joubert-admin
for cms_target in "${CMS_ROOT:-/var/www/maisonjoubert-cms}" "/var/www/maisonjoubert-admin"; do
  if [ -d "$cms_target/wp-content/plugins" ] && [ -d "$REL/wordpress/plugin/maison-joubert-admin" ]; then
    say "Synchronisation du plugin WordPress dans $cms_target/wp-content/plugins/maison-joubert-admin"
    mkdir -p "$cms_target/wp-content/plugins/maison-joubert-admin" 2>/dev/null || sudo mkdir -p "$cms_target/wp-content/plugins/maison-joubert-admin" 2>/dev/null || true
    cp -rf "$REL/wordpress/plugin/maison-joubert-admin/"* "$cms_target/wp-content/plugins/maison-joubert-admin/" 2>/dev/null || \
    sudo cp -rf "$REL/wordpress/plugin/maison-joubert-admin/"* "$cms_target/wp-content/plugins/maison-joubert-admin/" 2>/dev/null || true
  fi
done

# Build
say "npm ci"
( cd "$REL" && npm ci --no-audit --no-fund )
say "npm run build"
( cd "$REL" && npm run build )

# Bascule atomique + redémarrage
PREV="$(readlink -f "$CURRENT" 2>/dev/null || true)"
ln -sfn "$REL" "$CURRENT"
restart_service

# Health check -> rollback auto si KO
if health; then
  say "✓ Health check OK — release $TS active"
else
  say "✗ Health check KO"
  if [ -n "$PREV" ] && [ -d "$PREV" ] && [ "$PREV" != "$REL" ]; then
    rollback_to "$PREV"; health && say "Rétabli sur la release précédente." || say "Rollback lui aussi KO — INTERVENTION MANUELLE."
  fi
  exit 1
fi

# Rétention
ls -1dt "$RELEASES"/*/ 2>/dev/null | tail -n +$((KEEP+1)) | xargs -r rm -rf
say "Terminé. Releases conservées : $(ls -1 "$RELEASES" | wc -l)"
