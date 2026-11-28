#!/usr/bin/env bash
#
# One-command deployment for a fresh Ubuntu/Debian VPS.
# Run from the project root:  sudo bash deploy/bootstrap.sh
#
# - installs Docker if missing
# - generates deploy/.env.production with random secrets (once)
# - builds and starts PostgreSQL, API, web and Caddy
# - seeds the database only when it is empty
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

DOMAIN="${DOMAIN:-pinnaclemart.app}"
COMPOSE=(docker compose --env-file deploy/.env.production -f docker-compose.prod.yml)

say() { printf '\n\033[1;32m==>\033[0m %s\n' "$*"; }
warn() { printf '\n\033[1;33m!!\033[0m %s\n' "$*"; }

if [ "$(id -u)" -ne 0 ]; then
  warn "Run this script with sudo (or as root)."
  exit 1
fi

# ---------------------------------------------------------------- docker
if ! command -v docker >/dev/null 2>&1; then
  say "Installing Docker Engine (official convenience script)"
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
fi

if ! docker compose version >/dev/null 2>&1; then
  say "Installing the Docker Compose plugin"
  apt-get update -y
  apt-get install -y docker-compose-plugin
fi

# ------------------------------------------------------------- firewall
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  say "Opening 80/tcp and 443/tcp in ufw"
  ufw allow 80/tcp
  ufw allow 443/tcp
fi

# ---------------------------------------------------------------- secrets
mkdir -p deploy
if [ ! -f deploy/.env.production ]; then
  say "Generating deploy/.env.production"
  POSTGRES_PASSWORD="$(openssl rand -hex 24)"
  JWT_SECRET="$(openssl rand -hex 48)"
  cat > deploy/.env.production <<EOF
POSTGRES_USER=mahabub
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
POSTGRES_DB=pinnaclemart
JWT_SECRET=${JWT_SECRET}
EOF
  chmod 600 deploy/.env.production
else
  say "Keeping the existing deploy/.env.production"
fi

# shellcheck disable=SC1091
set -a
. deploy/.env.production
set +a

# ----------------------------------------------------------------- build
say "Building images (first run takes a few minutes)"
"${COMPOSE[@]}" build

say "Starting the stack"
"${COMPOSE[@]}" up -d

say "Waiting for the API to report healthy"
for _ in $(seq 1 40); do
  if "${COMPOSE[@]}" exec -T api wget -qO- http://127.0.0.1:4000/api/health >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

# ------------------------------------------------------------------ seed
USERS="$("${COMPOSE[@]}" exec -T db psql -U "${POSTGRES_USER}" -d "${POSTGRES_DB}" -tAc 'select count(*) from "User";' 2>/dev/null | tr -d '[:space:]' || true)"
if [ "${USERS:-0}" = "0" ]; then
  say "Seeding the empty database"
  "${COMPOSE[@]}" exec -T api npx prisma db seed
else
  say "Database already has ${USERS} user(s); skipping seed"
fi

say "Status"
"${COMPOSE[@]}" ps

cat <<EOF

  Deployment is up.

    Site       https://${DOMAIN}
    Admin      https://${DOMAIN}/admin
    API docs   (internal only) api:4000/api/docs

  If HTTPS does not resolve yet, check Caddy:
    ${COMPOSE[*]} logs -f caddy

  Cloudflare: point the @ A record at this server, then set
  SSL/TLS to Full (strict) and enable Always Use HTTPS.

  Change the seeded admin password before sharing the site.

EOF
