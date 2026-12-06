# Déploiement — maisonjoubert.shop (VPS Hostinger)

Runbook de mise en production. **Architecture retenue : tout sur le VPS.**

```
Internet → Cloudflare (DNS + proxy + SSL + WAF)
            → Nginx (VPS 179.198.210.175)
               ├─ maisonjoubert.shop / www  → Next.js (Node, 127.0.0.1:3000, systemd)
               └─ admin.maisonjoubert.shop     → WordPress headless (PHP-FPM + SQLite) = wp-admin
```

- **Front** : Next.js 15. Code sur GitHub. Contenu volumineux (`crawl-data/`, `public/images/`) transféré à part dans `shared/`.
- **Back-office** : WordPress + WooCommerce + extension `maison-joubert-admin` sur **SQLite** (pas de MySQL). C'est l'espace d'administration.
- **Email** : Hostinger (`smtp.hostinger.com`), déterminé depuis les MX du domaine. SPF/DMARC déjà en place.

> ⚠️ **Sécurité** : aucun secret n'est dans le dépôt. Le mot de passe root, les mots de passe email et le mot de passe d'application ne doivent jamais être commités ni affichés dans les logs. Les secrets d'exécution vivent dans `shared/.env.local` et `deploy/.env.deploy` (tous deux git-ignorés), sur le VPS uniquement.

---

## Ce que TU dois faire (5 étapes)

### 1. Préparer les paramètres sur le VPS
```bash
ssh root@179.198.210.175
apt-get update && apt-get install -y git
git clone https://github.com/banceg18-pixel/maisonjoubert.git /opt/maisonjoubert-src
cd /opt/maisonjoubert-src
cp deploy/.env.deploy.example deploy/.env.deploy
nano deploy/.env.deploy      # remplir WP_ADMIN_PASSWORD, GIT_TOKEN (dépôt privé), NEWSLETTER_SECRET…
```
> Le dépôt est **privé** : crée un *Personal Access Token* en lecture (GitHub ▸ Settings ▸ Developer settings ▸ Fine-grained tokens ▸ Contents: Read) et mets-le dans `GIT_TOKEN`. Pour cloner ci-dessus, tu peux utiliser le même token :
> `git clone https://<TOKEN>@github.com/banceg18-pixel/maisonjoubert.git /opt/maisonjoubert-src`

### 2. Lancer l'installation de bout en bout
```bash
bash deploy/bootstrap.sh --audit-only     # vérifie l'existant sans rien changer
bash deploy/bootstrap.sh                   # installe tout (Nginx, Node, PHP, WordPress, systemd, firewall, fail2ban)
```
Le script est **ré-entrant** : en cas d'erreur, corrige et relance, il reprend où il faut. **Envoie-moi la sortie** (le log est dans `/var/log/maisonjoubert-bootstrap.log`) si une phase échoue — je corrige.

### 3. Cloudflare : pointer le domaine sur le VPS
Dans le dashboard Cloudflare (le domaine y est **déjà**, nameservers `kanye/amanda.ns.cloudflare.com` — rien à changer côté registrar) :

| Type | Nom | Contenu | Proxy |
| --- | --- | --- | --- |
| A | `maisonjoubert.shop` | `179.198.210.175` | 🟠 Proxied *(voir note SSL)* |
| A | `www` | `179.198.210.175` | 🟠 Proxied |
| A | `admin` | `179.198.210.175` | 🟠 Proxied |

- **Pour l'émission du certificat Let's Encrypt** (phase 8), mets d'abord ces 3 entrées en **DNS only (nuage gris)**, lance/relance `certbot` (le bootstrap le fait), puis **repasse en Proxied**.
- Cloudflare ▸ SSL/TLS ▸ mode **Full (strict)**.
- ⚠️ Ne touche pas aux entrées **MX** ni au **TXT SPF** (`_spf.mail.hostinger.com`) : l'email Hostinger doit continuer de fonctionner.

### 4. Contenu volumineux — déjà dans le dépôt ✅
Les images (`public/images`, 744 Mo), le thème (`public/wp-content`), le contenu
éditorial (`content/`) et `crawl-data/` sont **désormais versionnés sur GitHub**.
Le `git clone` de la release les récupère automatiquement : **aucun transfert
manuel n'est nécessaire**. `deploy.sh` n'utilise `shared/public-images` /
`shared/crawl-data` que si tu choisis plus tard d'externaliser ces médias (ces
dossiers restent vides sinon, et le contenu du dépôt est utilisé tel quel).

### 5. Activer le déploiement automatique (CI/CD)
1. Génère une clé pour la CI, sur le VPS :
   ```bash
   sudo -u deploy ssh-keygen -t ed25519 -f /home/deploy/.ssh/ci -N ""
   cat /home/deploy/.ssh/ci.pub >> /home/deploy/.ssh/authorized_keys
   cat /home/deploy/.ssh/ci        # clé PRIVÉE -> à coller dans le secret GitHub (ne pas partager)
   ```
2. GitHub ▸ repo ▸ **Settings ▸ Secrets and variables ▸ Actions** :
   - `VPS_HOST` = `179.198.210.175`
   - `VPS_USER` = `deploy`
   - `VPS_SSH_KEY` = le contenu de la clé **privée** `ci`
3. Un `git push` sur `main` déclenche `.github/workflows/deploy.yml` → release + build + health check + rollback auto.

---

## Sécuriser SSH (à faire APRÈS avoir validé un accès alternatif)
Ne jamais couper root avant d'avoir testé la nouvelle méthode.
```bash
# 1. Créer un admin dédié avec clé
adduser --gecos "" chris
usermod -aG sudo chris
mkdir -p /home/chris/.ssh && nano /home/chris/.ssh/authorized_keys   # coller TA clé publique
chmod 700 /home/chris/.ssh && chmod 600 /home/chris/.ssh/authorized_keys
chown -R chris:chris /home/chris/.ssh
# 2. TESTER depuis un AUTRE terminal :  ssh chris@179.198.210.175   (doit marcher)
# 3. Seulement si l'étape 2 réussit :
sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/; s/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
systemctl restart ssh
```

## Email — configuration & test
`shared/.env.local` est pré-rempli pour Hostinger. Renseigne **`SMTP_PASS`** (mot de passe de la boîte `contacts@maisonjoubert.shop`), puis teste un vrai envoi :
```bash
cd /var/www/maisonjoubert/current
BASE_URL=http://127.0.0.1:3000 npm run mail:test -- --to=ton-adresse-externe@exemple.com
```
Vérifie la réception, l'expéditeur (`contacts@maisonjoubert.shop`), et l'absence d'erreur.
DKIM : à activer/vérifier dans **hPanel Hostinger ▸ Emails ▸ DNS**. SPF (`~all`) et DMARC (`p=none`) sont déjà présents — on pourra durcir DMARC en `quarantine` plus tard.

## Rollback
```bash
sudo -u deploy bash /var/www/maisonjoubert/shared/deploy.sh rollback
```
Le health check échoué déclenche déjà un rollback automatique. Les 5 dernières releases sont conservées dans `releases/`.

## Sauvegardes
Base WordPress (SQLite) + contenu runtime + env. Cron quotidien suggéré (`/etc/cron.daily/mj-backup`) :
```bash
#!/bin/bash
d=/var/backups/mj/$(date +%F); mkdir -p "$d"
cp -a /var/www/maisonjoubert-cms/wp-content/database "$d/wp-sqlite"
cp -a /var/www/maisonjoubert/shared/data-runtime      "$d/runtime"
cp    /var/www/maisonjoubert/shared/.env.local         "$d/env.local.bak"
tar czf "$d.tgz" -C /var/backups/mj "$(date +%F)" && rm -rf "$d"
find /var/backups/mj -name '*.tgz' -mtime +14 -delete   # rétention 14 j
```
> Copie ces archives hors du VPS (Hostinger Backups, ou `rsync` vers un autre stockage). Teste une restauration.

## Monitoring
- `systemctl status maison-joubert-web nginx ${PHP_FPM}` — état des services.
- `journalctl -u maison-joubert-web -f` — logs applicatifs.
- Cloudflare : analytics + alertes de disponibilité.
- Certificats : `certbot renew --dry-run` (le timer `certbot.timer` renouvelle seul).

## Procédures d'urgence
| Panne | Action |
| --- | --- |
| Site KO | `systemctl restart maison-joubert-web` ; sinon `deploy.sh rollback` |
| Nginx KO | `nginx -t` (repère l'erreur), `systemctl restart nginx` |
| WordPress KO | `systemctl restart ${PHP_FPM}` ; vérifier droits `wp-content/database` |
| Déploiement échoué | rollback auto ; sinon `deploy.sh rollback` ; lire les logs GitHub Actions |
| Disque plein | `du -xh / | sort -rh | head` ; purger vieilles releases/backups ; `journalctl --vacuum-time=7d` |
| Certificat | `certbot renew` ; vérifier que le DNS/proxy Cloudflare est cohérent (Full strict) |

---

## ⏳ Reste à compléter (contenu / légal — cf. `INFOS-CLIENT.md`)
Le site tournera, mais ces éléments doivent être renseignés dans **wp-admin ▸ Réglages ▸ Maison Joubert** (ou `shared/.env.local`) avant une ouverture publique :
- Raison sociale réelle, SIRET/SIREN/TVA/RCS, adresse du siège, **téléphone**.
- IBAN / BIC / banque (si virement proposé).
- Mentions légales + CGV.
- ⚠️ **Autorisation d'usage** : contenu et images ont été crawlés depuis les sites sources ; confirmer les droits (ou remplacer) et ne réintroduire aucune identité d'entreprise tierce sans autorisation écrite vérifiable.
