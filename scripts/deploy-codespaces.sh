#!/usr/bin/env bash
# One-command deploy for GitHub Codespaces (also works on any Linux box with Node 20+ and Docker or apt).
#
#   bash scripts/deploy-codespaces.sh          # install, build, seed, start, print public URL
#   bash scripts/deploy-codespaces.sh stop     # stop the site
#   bash scripts/deploy-codespaces.sh logs     # follow the logs
#
# Optional env: PORT (default 4000) · STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET (otherwise payments run in DEMO mode)
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$PWD"
PORT="${PORT:-4000}"
PIDFILE="/tmp/bijoux.pid"
LOGFILE="/tmp/bijoux.log"
TOKENFILE="$ROOT/.admin-token"          # git-ignored, keeps the admin token stable across restarts

say()  { printf '\n\033[1;35m▸ %s\033[0m\n' "$*"; }
ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m! %s\033[0m\n' "$*"; }
die()  { printf '\n\033[31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

stop_site() {
  if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
    kill "$(cat "$PIDFILE")" 2>/dev/null || true; sleep 1; ok "site stopped"
  else
    ok "site was not running"
  fi
  rm -f "$PIDFILE"
}

case "${1:-}" in
  stop) stop_site; exit 0 ;;
  logs) exec tail -n 80 -f "$LOGFILE" ;;
esac

# ---------------------------------------------------------------- 1. Node
say "1/6  Node.js"
need_node() { node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=12)||(a===20&&b>=19)?0:1)' 2>/dev/null; }
if ! need_node; then
  warn "Node $(node -v 2>/dev/null || echo 'missing') is too old for Vite 8 — switching to Node 22 via nvm"
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  if [ ! -s "$NVM_DIR/nvm.sh" ]; then
    curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  fi
  # shellcheck disable=SC1091
  . "$NVM_DIR/nvm.sh"; nvm install 22 >/dev/null; nvm use 22 >/dev/null
fi
need_node || die "Node 20.19+ or 22.12+ is required (found $(node -v))"
ok "Node $(node -v)"

# ---------------------------------------------------------------- 2. PostgreSQL
say "2/6  PostgreSQL"
DB_USER=bijoux; DB_PASS=bijoux_dev_pw; DB_NAME=bijoux
if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  docker compose up -d db >/dev/null 2>&1 || docker compose up -d >/dev/null
  for _ in $(seq 1 40); do
    docker exec bijoux-db pg_isready -U "$DB_USER" >/dev/null 2>&1 && break; sleep 1
  done
  docker exec bijoux-db pg_isready -U "$DB_USER" >/dev/null 2>&1 || die "PostgreSQL container did not become ready"
  DATABASE_URL="postgres://$DB_USER:$DB_PASS@127.0.0.1:5440/$DB_NAME"
  ok "PostgreSQL in Docker (port 5440)"
else
  warn "Docker not available — installing PostgreSQL with apt"
  if ! command -v psql >/dev/null 2>&1 || ! command -v pg_ctlcluster >/dev/null 2>&1; then
    sudo apt-get update -qq && sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq postgresql postgresql-contrib >/dev/null
  fi
  sudo service postgresql start >/dev/null 2>&1 || true
  for _ in $(seq 1 30); do sudo -u postgres pg_isready >/dev/null 2>&1 && break; sleep 1; done
  sudo -u postgres psql -tAc "select 1 from pg_roles where rolname='$DB_USER'" | grep -q 1 \
    || sudo -u postgres psql -qc "create role $DB_USER login superuser password '$DB_PASS'"
  sudo -u postgres psql -tAc "select 1 from pg_database where datname='$DB_NAME'" | grep -q 1 \
    || sudo -u postgres createdb -O "$DB_USER" "$DB_NAME"
  DATABASE_URL="postgres://$DB_USER:$DB_PASS@127.0.0.1:5432/$DB_NAME"
  ok "PostgreSQL via apt (port 5432)"
fi
export DATABASE_URL

# ---------------------------------------------------------------- 3. Dependencies + build
say "3/6  Dependencies"
if [ -d node_modules ]; then npm install --no-audit --no-fund --loglevel=error; else npm ci --no-audit --no-fund --loglevel=error; fi
ok "npm packages installed"

# Public URL (Codespaces forwards the port over HTTPS), used for redirects, sitemap and Stripe return URLs
if [ -n "${CODESPACE_NAME:-}" ]; then
  SITE_URL="https://${CODESPACE_NAME}-${PORT}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
else
  SITE_URL="http://localhost:${PORT}"
fi
export SITE_URL PORT NODE_ENV=production

say "4/6  Build"
npm run build >/tmp/bijoux-build.log 2>&1 || { tail -30 /tmp/bijoux-build.log; die "build failed (full log: /tmp/bijoux-build.log)"; }
ok "client + server built"

# ---------------------------------------------------------------- 4. Database schema + demo data
say "5/6  Database"
npm run db:setup >/tmp/bijoux-db.log 2>&1 || { tail -20 /tmp/bijoux-db.log; die "database setup failed"; }
ok "schema applied, demo catalogue seeded"

# ---------------------------------------------------------------- 5. Start
say "6/6  Start"
[ -s "$TOKENFILE" ] || (umask 077; head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n' > "$TOKENFILE")
export ADMIN_TOKEN; ADMIN_TOKEN="$(cat "$TOKENFILE")"
export STRIPE_SECRET_KEY="${STRIPE_SECRET_KEY:-}" STRIPE_WEBHOOK_SECRET="${STRIPE_WEBHOOK_SECRET:-}"

stop_site >/dev/null
nohup node server/dist/index.js >"$LOGFILE" 2>&1 &
echo $! >"$PIDFILE"
for _ in $(seq 1 30); do curl -fs "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1 && break; sleep 1; done
curl -fs "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1 || { tail -30 "$LOGFILE"; die "server did not start (log: $LOGFILE)"; }
ok "server running on port ${PORT} (pid $(cat "$PIDFILE"))"

# Codespaces ports are private by default; try to make this one public so the client can open the link
if [ -n "${CODESPACE_NAME:-}" ] && command -v gh >/dev/null 2>&1; then
  if gh codespace ports visibility "${PORT}:public" -c "$CODESPACE_NAME" >/dev/null 2>&1; then
    ok "port ${PORT} set to public"
  else
    warn "could not set the port public automatically → Ports tab → right-click ${PORT} → Port Visibility → Public"
  fi
fi

MODE=$([ -n "$STRIPE_SECRET_KEY" ] && echo "Stripe" || echo "DEMO (no real payments)")
printf '\n\033[1;32m✔ BijouxetMinéraux is live\033[0m\n'
printf '  Site       : %s\n' "$SITE_URL"
printf '  Admin      : %s/admin   token: %s\n' "$SITE_URL" "$ADMIN_TOKEN"
printf '  Payments   : %s\n' "$MODE"
printf '  Promo code : LIVOFFERT (free shipping from 10 EUR, valid until 30 Nov 2026)\n'
printf '  Logs / stop: bash scripts/deploy-codespaces.sh logs | stop\n\n'
