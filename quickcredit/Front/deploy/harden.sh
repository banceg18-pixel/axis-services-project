#!/bin/bash
# Durcissement du VPS : clé SSH uniquement, pare-feu, fail2ban, mises à jour de sécurité automatiques.
# Usage (depuis le PC, une seule saisie du mot de passe root) :
#   ssh root@IP "bash -s" < deploy/harden.sh
set -euo pipefail
PUBKEY='ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIFOdBnJL2lSrPeAvmeOTEnhBoo8XEF9QsZM8XfCi+CFN quickcredit-deploy'

# 1. Clé SSH de déploiement
mkdir -p /root/.ssh && chmod 700 /root/.ssh
touch /root/.ssh/authorized_keys && chmod 600 /root/.ssh/authorized_keys
grep -qxF "$PUBKEY" /root/.ssh/authorized_keys || echo "$PUBKEY" >> /root/.ssh/authorized_keys

# 2. SSH : plus aucune connexion par mot de passe (00- = prioritaire sur cloud-init)
cat > /etc/ssh/sshd_config.d/00-hardening.conf <<'CONF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
PubkeyAuthentication yes
MaxAuthTries 3
X11Forwarding no
CONF
sshd -t
systemctl reload ssh 2>/dev/null || systemctl reload sshd

# 3. Paquets de sécurité
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get upgrade -y -q
apt-get install -y -q ufw fail2ban unattended-upgrades
dpkg-reconfigure -f noninteractive unattended-upgrades
systemctl enable --now fail2ban

# 4. Pare-feu : SSH + web uniquement
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "HARDEN_OK"
