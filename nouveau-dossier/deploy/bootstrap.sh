#!/usr/bin/env bash
# ==========================================================================
#  bootstrap.sh — Provisioning idempotent du VPS pour maisonjoubert.shop
#  Architecture : Cloudflare -> Nginx -> { Next.js (Node, :3000) , WordPress
#  headless (PHP-FPM + SQLite) } .  À lancer EN ROOT sur le VPS Ubuntu.
#
#  Usage :
#     cp deploy/.env.deploy.example deploy/.env.deploy   # puis remplir
#     sudo bash deploy/bootstrap.sh                       # tout
#     sudo bash deploy/bootstrap.sh --audit-only          # audit seul
#
#  Le script est RÉ-ENTRANT : on peut le relancer sans casser l'existant.
#  Il n'efface rien sans que la donnée cible existe déjà, et journalise tout
#  dans /var/log/maisonjoubert-bootstrap.log.  Aucun secret n'est affiché.
# ==========================================================================
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG="/var/log/maisonjoubert-bootstrap.log"
AUDIT_ONLY="${1:-}"

log()  { echo -e "\033[1;34m[$(date +%H:%M:%S)]\033[0m $*" | tee -a "$LOG"; }
ok()   { echo -e "\033[1;32m  ✓\033[0m $*" | tee -a "$LOG"; }
warn() { echo -e "\033[1;33m  ! \033[0m$*" | tee -a "$LOG"; }
die()  { echo -e "\033[1;31m  ✗ $*\033[0m" | tee -a "$LOG"; exit 1; }

[ "$(id -u)" = "0" ] || die "À lancer en root (sudo)."

# --------------------------------------------------------------------------
# PHASE 1 — AUDIT (jamais destructif)
# --------------------------------------------------------------------------
log "PHASE 1 — Audit du serveur"
{
  echo "OS       : $(. /etc/os-release; echo "$PRETTY_NAME")"
  echo "Kernel   : $(uname -r)"
  echo "CPU      : $(nproc) vCPU"
  echo "RAM      : $(free -h | awk '/Mem:/{print $2" total, "$7" dispo"}')"
  echo "Disque   : $(df -h / | awk 'NR==2{print $2" total, "$4" libre ("$5" utilisé)"}')"
  echo "Ports    :"; ss -tlnp 2>/dev/null | awk 'NR>1{print "           "$4}' | sort -u
  echo "Services web déjà présents :"
  for s in nginx apache2 php8.3-fpm php8.2-fpm mysql mariadb docker; do
    systemctl is-active "$s" >/dev/null 2>&1 && echo "           $s: ACTIF" || true
  done
  echo "Sites Nginx existants : $(ls /etc/nginx/sites-enabled 2>/dev/null | tr '\n' ' ' || echo aucun)"
  echo "Sites web /var/www    : $(ls /var/www 2>/dev/null | tr '\n' ' ' || echo aucun)"
} | tee -a "$LOG"

if systemctl is-active apache2 >/dev/null 2>&1; then
  warn "Apache est actif et occupe probablement les ports 80/443."
  warn "Ce déploiement utilise Nginx. Arrêt d'Apache requis — DEMANDEZ CONFIRMATION."
  warn "  (pour continuer malgré tout : systemctl disable --now apache2)"
fi

[ "$AUDIT_ONLY" = "--audit-only" ] && { ok "Audit terminé (mode --audit-only)."; exit 0; }

# --------------------------------------------------------------------------
# Chargement des paramètres
# --------------------------------------------------------------------------
[ -f "$SCRIPT_DIR/.env.deploy" ] || die "deploy/.env.deploy manquant. Copiez .env.deploy.example et remplissez-le."
# shellcheck disable=SC1091
set -a; source "$SCRIPT_DIR/.env.deploy"; set +a
: "${APP_DOMAIN:?}" "${CMS_DOMAIN:?}" "${GIT_REPO:?}" "${DEPLOY_USER:?}" "${APP_ROOT:?}" "${CMS_ROOT:?}"
[ -n "${WP_ADMIN_PASSWORD:-}" ] || die "WP_ADMIN_PASSWORD vide dans .env.deploy."
[ -n "${NEWSLETTER_SECRET:-}" ] || NEWSLETTER_SECRET="$(openssl rand -hex 32)"

# --------------------------------------------------------------------------
# PHASE 2 — Paquets système
# --------------------------------------------------------------------------
log "PHASE 2 — Installation des paquets"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq \
  nginx curl git unzip ca-certificates gnupg ufw fail2ban certbot python3-certbot-nginx \
  php-fpm php-cli php-sqlite3 php-curl php-gd php-mbstring php-xml php-zip php-intl php-bcmath \
  >/dev/null
ok "Paquets de base installés"

# Node.js LTS (20.x) via NodeSource, seulement s'il manque ou trop vieux
if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash - >/dev/null 2>&1
  apt-get install -y -qq nodejs >/dev/null
fi
ok "Node.js $(node -v) / npm $(npm -v)"

PHP_VER="$(ls /etc/php 2>/dev/null | sort -V | tail -1)"
PHP_FPM="php${PHP_VER}-fpm"
ok "PHP ${PHP_VER} (${PHP_FPM})"

# WP-CLI
if ! command -v wp >/dev/null 2>&1; then
  curl -fsSL -o /usr/local/bin/wp https://raw.githubusercontent.com/wp-cli/builds/gh-pages/phar/wp-cli.phar
  chmod +x /usr/local/bin/wp
fi
ok "WP-CLI $(wp --allow-root --version 2>/dev/null | awk '{print $2}')"

# --------------------------------------------------------------------------
# PHASE 3 — Utilisateur non-root + arborescence
# --------------------------------------------------------------------------
log "PHASE 3 — Utilisateur et répertoires"
id "$DEPLOY_USER" >/dev/null 2>&1 || useradd -m -s /bin/bash "$DEPLOY_USER"
mkdir -p "$APP_ROOT"/{releases,shared} "$APP_ROOT/shared/crawl-data" \
         "$APP_ROOT/shared/public-images" "$APP_ROOT/shared/data-runtime"
chown -R "$DEPLOY_USER:$DEPLOY_USER" "$APP_ROOT"
ok "Arborescence $APP_ROOT (releases/ shared/ current/)"

# shared/.env.local (secrets d'exécution) — 600, propriété deploy
if [ ! -f "$APP_ROOT/shared/.env.local" ]; then
  printf '%s\n' "${SITE_ENV_LOCAL:-}" > "$APP_ROOT/shared/.env.local"
  sed -i "s/__NEWSLETTER_SECRET__/${NEWSLETTER_SECRET}/" "$APP_ROOT/shared/.env.local"
  chown "$DEPLOY_USER:$DEPLOY_USER" "$APP_ROOT/shared/.env.local"
  chmod 600 "$APP_ROOT/shared/.env.local"
  warn "shared/.env.local créé — RENSEIGNEZ SMTP_PASS et WORDPRESS_APP_PASSWORD (voir fin de script)."
else
  ok "shared/.env.local déjà présent (laissé intact)"
fi

# --------------------------------------------------------------------------
# PHASE 4 — Firewall (UFW) — n'ouvre que SSH/HTTP/HTTPS
# --------------------------------------------------------------------------
log "PHASE 4 — Firewall UFW"
ufw allow OpenSSH >/dev/null 2>&1 || true
ufw allow 80/tcp   >/dev/null 2>&1 || true
ufw allow 443/tcp  >/dev/null 2>&1 || true
ufw --force enable  >/dev/null 2>&1 || true
ok "UFW actif : 22, 80, 443 (le reste fermé). SQLite/Node ne sont pas exposés."

# --------------------------------------------------------------------------
# PHASE 5 — Fail2Ban (SSH + Nginx)
# --------------------------------------------------------------------------
log "PHASE 5 — Fail2Ban"
cat > /etc/fail2ban/jail.d/maisonjoubert.conf <<'F2B'
[sshd]
enabled = true
maxretry = 5
bantime  = 1h

[nginx-http-auth]
enabled = true

[nginx-limit-req]
enabled = true
F2B
systemctl enable --now fail2ban >/dev/null 2>&1 || true
systemctl restart fail2ban >/dev/null 2>&1 || true
ok "Fail2Ban actif (sshd, nginx)"

# --------------------------------------------------------------------------
# PHASE 6 — WordPress headless (WooCommerce + SQLite + extension MJ)
# --------------------------------------------------------------------------
log "PHASE 6 — WordPress (back-office)"
mkdir -p "$CMS_ROOT"
WPQ=(wp --allow-root --path="$CMS_ROOT")

if [ ! -f "$CMS_ROOT/wp-load.php" ]; then
  "${WPQ[@]}" core download --locale="${WP_LOCALE:-fr_FR}" >/dev/null
fi
ok "Cœur WordPress présent"

# Config (SQLite ignore les identifiants MySQL, mais wp-config les exige)
if [ ! -f "$CMS_ROOT/wp-config.php" ]; then
  "${WPQ[@]}" config create --dbname=wp --dbuser=wp --dbpass=wp --dbhost=localhost --skip-check >/dev/null
  "${WPQ[@]}" config set MJ_NEWSLETTER_SECRET "$NEWSLETTER_SECRET" >/dev/null
  "${WPQ[@]}" config set MJ_NEXT_SITE_URL "https://${APP_DOMAIN}" >/dev/null
  "${WPQ[@]}" config set FORCE_SSL_ADMIN true --raw >/dev/null
fi

# Intégration SQLite (plugin officiel + drop-in db.php) — fourni dans le dépôt
if [ ! -f "$CMS_ROOT/wp-content/db.php" ]; then
  mkdir -p "$CMS_ROOT/wp-content/plugins"
  if [ -f "$SCRIPT_DIR/../wordpress/sqlite-plugin.zip" ]; then
    unzip -oq "$SCRIPT_DIR/../wordpress/sqlite-plugin.zip" -d "$CMS_ROOT/wp-content/plugins/"
  else
    "${WPQ[@]}" plugin install sqlite-database-integration --version=latest >/dev/null 2>&1 || true
  fi
  SQLITE_DIR="$(find "$CMS_ROOT/wp-content/plugins" -maxdepth 1 -iname 'sqlite*' -type d | head -1)"
  [ -n "$SQLITE_DIR" ] && cp "$SQLITE_DIR/db.copy" "$CMS_ROOT/wp-content/db.php" 2>/dev/null || true
  # Fixe le chemin de la base dans le drop-in si besoin (défaut : wp-content/database)
  mkdir -p "$CMS_ROOT/wp-content/database"
fi
ok "Intégration SQLite en place"

# Installation du site si pas déjà fait
if ! "${WPQ[@]}" core is-installed >/dev/null 2>&1; then
  "${WPQ[@]}" core install \
     --url="https://${CMS_DOMAIN}" \
     --title="${WP_SITE_TITLE:-Maison Joubert}" \
     --admin_user="${WP_ADMIN_USER}" \
     --admin_password="${WP_ADMIN_PASSWORD}" \
     --admin_email="${WP_ADMIN_EMAIL}" \
     --skip-email >/dev/null
  ok "WordPress installé (admin: ${WP_ADMIN_USER})"
else
  ok "WordPress déjà installé"
fi

# Permaliens (indispensable pour l'API REST propre du front)
"${WPQ[@]}" rewrite structure '/%postname%/' >/dev/null 2>&1 || true

# WooCommerce
if ! "${WPQ[@]}" plugin is-active woocommerce >/dev/null 2>&1; then
  if [ -f "$SCRIPT_DIR/../wordpress/woocommerce.zip" ]; then
    "${WPQ[@]}" plugin install "$SCRIPT_DIR/../wordpress/woocommerce.zip" --activate >/dev/null 2>&1 || \
    "${WPQ[@]}" plugin install woocommerce --activate >/dev/null
  else
    "${WPQ[@]}" plugin install woocommerce --activate >/dev/null
  fi
fi
ok "WooCommerce actif"

# Extension maison-joubert-admin (fournie dans le dépôt)
MJ_SRC="$SCRIPT_DIR/../wordpress/plugin/maison-joubert-admin"
if [ -d "$MJ_SRC" ]; then
  rm -rf "$CMS_ROOT/wp-content/plugins/maison-joubert-admin"
  cp -r "$MJ_SRC" "$CMS_ROOT/wp-content/plugins/maison-joubert-admin"
  "${WPQ[@]}" plugin activate maison-joubert-admin >/dev/null 2>&1 || \
    warn "Activation maison-joubert-admin à vérifier (voir wp-admin ▸ Extensions)."
  ok "Extension maison-joubert-admin déployée"
else
  warn "wordpress/plugin/maison-joubert-admin introuvable — extension non installée."
fi

# Mot de passe d'application pour le front Next.js (stocké, jamais affiché)
APP_PW_FILE="$APP_ROOT/shared/.wp-app-password"
if [ ! -f "$APP_PW_FILE" ]; then
  APPPW="$("${WPQ[@]}" user application-password create "${WP_ADMIN_USER}" nextjs --porcelain 2>/dev/null || true)"
  if [ -n "$APPPW" ]; then
    umask 077; echo "$APPPW" > "$APP_PW_FILE"; chown "$DEPLOY_USER:$DEPLOY_USER" "$APP_PW_FILE"
    sed -i "s|__MOT_DE_PASSE_APPLICATION_WP__|${APPPW}|" "$APP_ROOT/shared/.env.local"
    ok "Mot de passe d'application WP généré et injecté dans shared/.env.local"
  fi
fi

# Droits WordPress : propriété www-data, et on verrouille la base SQLite
chown -R www-data:www-data "$CMS_ROOT"
find "$CMS_ROOT" -type d -exec chmod 755 {} \;
find "$CMS_ROOT" -type f -exec chmod 644 {} \;
chmod 640 "$CMS_ROOT/wp-config.php"
ok "Droits WordPress appliqués (www-data, wp-config 640)"

# --------------------------------------------------------------------------
# PHASE 7 — Nginx (2 vhosts) + première release Next.js
# --------------------------------------------------------------------------
log "PHASE 7 — Nginx & première release"
# Copie les configs, en substituant les domaines / socket PHP
render() { sed -e "s|__APP_DOMAIN__|$APP_DOMAIN|g" -e "s|__APP_WWW__|${APP_WWW:-www.$APP_DOMAIN}|g" \
              -e "s|__CMS_DOMAIN__|$CMS_DOMAIN|g" -e "s|__CMS_ROOT__|$CMS_ROOT|g" \
              -e "s|__PHP_SOCK__|/run/php/${PHP_FPM}.sock|g" "$1"; }
render "$SCRIPT_DIR/nginx/maisonjoubert.shop.conf" > /etc/nginx/sites-available/maisonjoubert.shop.conf
render "$SCRIPT_DIR/nginx/admin.maisonjoubert.shop.conf" > /etc/nginx/sites-available/admin.maisonjoubert.shop.conf
ln -sf /etc/nginx/sites-available/maisonjoubert.shop.conf /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/admin.maisonjoubert.shop.conf /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
ok "Nginx configuré (2 vhosts) et rechargé"

# systemd pour Next.js
sed -e "s|__DEPLOY_USER__|$DEPLOY_USER|g" -e "s|__APP_ROOT__|$APP_ROOT|g" \
    "$SCRIPT_DIR/systemd/maison-joubert-web.service" > /etc/systemd/system/maison-joubert-web.service
systemctl daemon-reload
systemctl enable maison-joubert-web >/dev/null 2>&1 || true
ok "Service systemd maison-joubert-web installé"

# Droit sudo CIBLÉ : deploy peut (re)démarrer uniquement CE service, sans mot de passe
cat > /etc/sudoers.d/maison-joubert <<SUD
$DEPLOY_USER ALL=(root) NOPASSWD: /usr/bin/systemctl restart maison-joubert-web, /usr/bin/systemctl reload maison-joubert-web, /usr/bin/systemctl start maison-joubert-web, /usr/bin/systemctl stop maison-joubert-web, /bin/systemctl restart maison-joubert-web, /bin/systemctl reload maison-joubert-web, /bin/systemctl start maison-joubert-web, /bin/systemctl stop maison-joubert-web
SUD
chmod 440 /etc/sudoers.d/maison-joubert
ok "sudoers : $DEPLOY_USER peut redémarrer maison-joubert-web"

# Point d'entrée stable pour GitHub Actions (deploy.sh + secrets) dans shared/
cp "$SCRIPT_DIR/deploy.sh" "$APP_ROOT/shared/deploy.sh"
cp "$SCRIPT_DIR/.env.deploy" "$APP_ROOT/shared/.env.deploy"
chown "$DEPLOY_USER:$DEPLOY_USER" "$APP_ROOT/shared/deploy.sh" "$APP_ROOT/shared/.env.deploy"
chmod 700 "$APP_ROOT/shared/deploy.sh"; chmod 600 "$APP_ROOT/shared/.env.deploy"
ok "shared/deploy.sh + shared/.env.deploy en place (utilisés par la CI)"

# Première release (clone + build) via deploy.sh, en tant que deploy
sudo -u "$DEPLOY_USER" APP_ROOT="$APP_ROOT" GIT_REPO="$GIT_REPO" GIT_BRANCH="${GIT_BRANCH:-main}" \
     GIT_TOKEN="${GIT_TOKEN:-}" bash "$SCRIPT_DIR/deploy.sh" || warn "Première release à revoir (voir logs)."

# --------------------------------------------------------------------------
# PHASE 8 — HTTPS (Let's Encrypt via Nginx)
# --------------------------------------------------------------------------
log "PHASE 8 — Certificats TLS"
warn "Pour l'émission Let's Encrypt (HTTP-01), les enregistrements Cloudflare de"
warn "  $APP_DOMAIN / ${APP_WWW:-www} / $CMS_DOMAIN doivent pointer sur CE VPS"
warn "  en mode 'DNS only' (nuage GRIS) le temps de l'émission."
if certbot --nginx -d "$APP_DOMAIN" -d "${APP_WWW:-www.$APP_DOMAIN}" -d "$CMS_DOMAIN" \
      --non-interactive --agree-tos -m "${LETSENCRYPT_EMAIL:-$WP_ADMIN_EMAIL}" --redirect >/dev/null 2>&1; then
  ok "Certificats émis + redirection HTTPS active. Repassez Cloudflare en 'Proxied' + SSL Full(strict)."
else
  warn "Émission différée (DNS pas encore sur le VPS ?). Relancez :"
  warn "  certbot --nginx -d $APP_DOMAIN -d ${APP_WWW:-www.$APP_DOMAIN} -d $CMS_DOMAIN --redirect"
fi
systemctl enable --now certbot.timer >/dev/null 2>&1 || true

# --------------------------------------------------------------------------
# PHASE 9 — Health check
# --------------------------------------------------------------------------
log "PHASE 9 — Vérifications"
sleep 2
curl -fsS -o /dev/null -w "  Next.js  local : HTTP %{http_code}\n" http://127.0.0.1:3000/api/health || warn "Next.js /api/health KO"
curl -fsS -o /dev/null -w "  WordPress local: HTTP %{http_code}\n" "http://127.0.0.1/wp-login.php" -H "Host: $CMS_DOMAIN" || warn "WordPress KO"

log "TERMINÉ."
echo "--------------------------------------------------------------------"
echo " À FAIRE ENSUITE (voir deploy/README.md) :"
echo "  1. Renseigner shared/.env.local : SMTP_PASS (mot de passe email Hostinger)."
echo "  2. Cloudflare : A $APP_DOMAIN, $CMS_DOMAIN -> IP du VPS (Proxied après TLS)."
echo "  3. (Images/contenu déjà dans le dépôt — aucun transfert manuel requis.)"
echo "  4. wp-admin : https://$CMS_DOMAIN/wp-admin  (utilisateur ${WP_ADMIN_USER})."
echo "  5. GitHub Actions : ajouter les secrets VPS_HOST / VPS_USER / VPS_SSH_KEY."
echo "--------------------------------------------------------------------"
