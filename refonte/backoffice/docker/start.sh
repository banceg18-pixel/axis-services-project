#!/bin/sh
# Démarrage de la version de test en ligne : la base SQLite est recréée à chaque démarrage.
set -e

: "${ADMIN_PASSWORD:?ADMIN_PASSWORD est obligatoire : aucun mot de passe par défaut en ligne}"
export APP_URL="${RENDER_EXTERNAL_URL:-${APP_URL:-http://localhost:10000}}"

php artisan key:generate --force
rm -f database/database.sqlite
touch database/database.sqlite .env.backup
php artisan migrate --force --seed
php artisan db:seed --class=DemoSeeder --force
php artisan storage:link --force

chown -R www-data:www-data storage bootstrap/cache database .env .env.backup

PORT="${PORT:-10000}"
sed -ri "s/^Listen .*/Listen ${PORT}/" /etc/apache2/ports.conf
sed -ri "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

exec apache2-foreground
