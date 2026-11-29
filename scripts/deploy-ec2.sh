#!/usr/bin/env bash
# Deploy to the AWS EC2 box that already runs another Docker + Caddy stack (~/app).
# Builds the image LOCALLY (the server has only 1 GB RAM), ships it over SSH, starts it next to the
# existing project and adds one site block to the existing Caddy (own HTTPS subdomain).
#
#   KEY=~/Documents/React/TMS2.pem bash scripts/deploy-ec2.sh
#
# Env: KEY (ssh key, required) · ADMIN_EMAIL (first admin login, default admin@bijoux.local) · HOST (default ubuntu@13.206.13.92) · SUBDOMAIN (default bijoux.13-206-13-92.sslip.io)
#      STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET (otherwise payments run in DEMO mode)
set -euo pipefail
cd "$(dirname "$0")/.."

KEY="${KEY:?Set KEY=/path/to/key.pem}"
HOST="${HOST:-ubuntu@13.206.13.92}"
SUBDOMAIN="${SUBDOMAIN:-bijoux.13-206-13-92.sslip.io}"
REMOTE_DIR="bijoux"
CADDY_CONTAINER="app-caddy-1"
CADDYFILE="app/deploy/Caddyfile"
SSH=(ssh -F /dev/null -o IdentitiesOnly=yes -o IdentityAgent=none -i "$KEY" "$HOST")

say() { printf '\n\033[1;35m▸ %s\033[0m\n' "$*"; }

say "1/5  Build image locally"
docker build -t bijoux-app:latest .

say "2/5  Ship image + compose file"
docker save bijoux-app:latest | gzip | "${SSH[@]}" 'docker load'
"${SSH[@]}" "mkdir -p ~/$REMOTE_DIR"
"${SSH[@]}" "cat > ~/$REMOTE_DIR/docker-compose.yml" < docker-compose.prod.yml

say "3/5  Server .env (created once, secrets stay on the server)"
"${SSH[@]}" "bash -s" <<EOF
set -e
cd ~/$REMOTE_DIR
if [ ! -f .env ]; then
  umask 077
  {
    echo "BIJOUX_DB_PASSWORD=\$(head -c 18 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  } > .env
  echo "  .env created"
fi
# first admin account (login e-mail + password); the password is only used when the account is first created
grep -q '^ADMIN_EMAIL=' .env || echo "ADMIN_EMAIL=${ADMIN_EMAIL:-admin@bijoux.local}" >> .env
grep -q '^ADMIN_PASSWORD=' .env || echo "ADMIN_PASSWORD=\$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')" >> .env
# keep SITE_URL / Stripe values in sync with this run
sed -i '/^SITE_URL=/d;/^STRIPE_SECRET_KEY=/d;/^STRIPE_WEBHOOK_SECRET=/d' .env
{
  echo "SITE_URL=https://$SUBDOMAIN"
  echo "STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY:-}"
  echo "STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET:-}"
} >> .env
EOF

say "4/5  Start containers (+ demo catalogue on first deploy)"
"${SSH[@]}" "bash -s" <<'EOF'
set -e
# NB: every `docker compose exec -T` below needs </dev/null, otherwise it swallows the rest of this script from stdin
cd ~/bijoux
first=0; docker volume inspect bijoux_bijoux_pgdata >/dev/null 2>&1 || first=1
docker compose up -d
for _ in $(seq 1 40); do
  docker compose exec -T bijoux-app wget -qO- http://127.0.0.1:4000/api/health </dev/null >/dev/null 2>&1 && break; sleep 1
done
docker compose exec -T bijoux-app wget -qO- http://127.0.0.1:4000/api/health </dev/null >/dev/null \
  || { docker compose logs --tail 40 bijoux-app; echo "app did not become healthy"; exit 1; }
if [ "$first" = 1 ]; then docker compose exec -T bijoux-app node server/dist/seed.js </dev/null; fi
EOF

say "5/5  Caddy: add https://$SUBDOMAIN (existing site untouched)"
"${SSH[@]}" "bash -s" <<EOF
set -e
CF=~/$CADDYFILE
if ! grep -q "$SUBDOMAIN" "\$CF"; then
  cp "\$CF" "\$CF.bak-before-bijoux"
  printf '\n$SUBDOMAIN {\n\tencode gzip\n\treverse_proxy bijoux-app:4000\n}\n' >> "\$CF"
fi
docker exec $CADDY_CONTAINER caddy validate --config /etc/caddy/Caddyfile
docker exec $CADDY_CONTAINER caddy reload --config /etc/caddy/Caddyfile
EOF

AEMAIL="$("${SSH[@]}" "grep ^ADMIN_EMAIL= ~/$REMOTE_DIR/.env | cut -d= -f2")"
APASS="$("${SSH[@]}" "grep ^ADMIN_PASSWORD= ~/$REMOTE_DIR/.env | cut -d= -f2")"
printf '\n\033[1;32m✔ BijouxetMinéraux deployed\033[0m\n'
printf '  Site  : https://%s\n  Admin : https://%s/admin\n  Login : %s  /  %s   (change it in Paramètres)\n' "$SUBDOMAIN" "$SUBDOMAIN" "$AEMAIL" "$APASS"
printf '  (first HTTPS request may take ~30 s while Caddy gets the certificate)\n\n'
