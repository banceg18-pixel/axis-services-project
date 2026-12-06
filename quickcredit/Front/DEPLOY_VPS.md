# Déploiement sur VPS (Docker)

Un conteneur `app` (nginx + PHP-FPM + front React compilé) derrière `caddy` (HTTPS automatique Let's Encrypt).
Données persistantes dans des volumes Docker : `data` (SQLite) et `storage` (documents des dossiers, PDF, logs).

## 1. Préparer le VPS (une seule fois)

- DNS : enregistrements A de `studcredit.com` et `www.studcredit.com` vers l'IP du VPS.
- Ports 80 et 443 ouverts. Si un nginx système tourne déjà : `sudo systemctl disable --now nginx`.
- Installer Docker : `curl -fsSL https://get.docker.com | sh`

```bash
sudo git clone https://github.com/Gbodo255/quick.git /srv/quickcredit
sudo chown -R $USER /srv/quickcredit && cd /srv/quickcredit
cp .env.production.example .env
echo "base64:$(openssl rand -base64 32)"   # coller dans APP_KEY
nano .env                                   # remplir APP_KEY, ADMIN_*, MAIL_PASSWORD, DIDIT_*
```

## 2. Lancer

```bash
docker compose up -d --build
docker compose exec -u www-data -w /var/www/backend app php artisan db:seed --force   # crée le compte admin
```

Site : `https://<DOMAIN>` — admin : `https://<DOMAIN>/admin`.

## 3. Mises à jour

Automatique à chaque push sur `main` via `.github/workflows/deploy.yml` (secrets GitHub `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY`).
Manuel : `cd /srv/quickcredit && git pull && docker compose up -d --build`. Les migrations tournent au démarrage.

## Utile

```bash
docker compose logs -f app                       # logs
docker compose cp app:/var/www/data/database.sqlite ./backup-$(date +%F).sqlite   # sauvegarde BDD
```

Nginx système déjà en place au lieu de Caddy : supprimer le service `caddy` et faire `proxy_pass http://127.0.0.1:8080;`
avec `proxy_set_header X-Forwarded-Proto $scheme;` et `client_max_body_size 50M;`.

## ⚠ Sécurité

Une migration crée `admin@studcredit.com` / `account@studcredit.com` avec des mots de passe par défaut connus :
changez-les dans l'admin (Paramètres) dès le premier déploiement.
