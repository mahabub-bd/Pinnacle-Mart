#!/usr/bin/env bash
#
# One-command deployment for a fresh Ubuntu/Debian VPS.
# Run from the project root:  sudo bash deploy/bootstrap.sh
#
# - installs Docker if missing
# - generates deploy/.env.production with a random JWT secret (once)
# - builds and starts the API, web and Caddy
# - connects to the configured remote PostgreSQL database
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
  JWT_SECRET="$(openssl rand -hex 48)"
  cat > deploy/.env.production <<EOF
DATABASE_URL=
JWT_SECRET=${JWT_SECRET}
EOF
  chmod 600 deploy/.env.production
else
  say "Keeping the existing deploy/.env.production"
fi
chmod 600 deploy/.env.production

if ! grep -q '^DATABASE_URL=.' deploy/.env.production; then
  warn "Set DATABASE_URL to your remote PostgreSQL connection URL in deploy/.env.production, then rerun this script."
  exit 1
fi

# shellcheck disable=SC1091
set -a
. deploy/.env.production
set +a

if [ -z "${DATABASE_URL:-}" ]; then
  warn "DATABASE_URL is empty in deploy/.env.production."
  exit 1
fi

# ----------------------------------------------------------------- build
say "Building images (first run takes a few minutes)"
"${COMPOSE[@]}" build

say "Starting the stack"
"${COMPOSE[@]}" up -d

say "Waiting for the API to report healthy"
API_READY=0
for _ in $(seq 1 40); do
  if "${COMPOSE[@]}" exec -T api wget -qO- http://127.0.0.1:4000/api/health >/dev/null 2>&1; then
    API_READY=1
    break
  fi
  sleep 2
done
if [ "$API_READY" -ne 1 ]; then
  warn "API did not become healthy. Check the API logs and remote database connectivity."
  "${COMPOSE[@]}" logs --tail=100 api
  exit 1
fi

# ------------------------------------------------------------------ seed
USERS="$("${COMPOSE[@]}" exec -T api pnpm --filter @pinnacle/api exec node -e 'const { PrismaClient } = require("@prisma/client"); const db = new PrismaClient(); db.user.count().then((count) => console.log(count)).catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => db.$disconnect())' | tr -d '[:space:]')"
if ! [[ "$USERS" =~ ^[0-9]+$ ]]; then
  warn "Could not read the user count from the remote database."
  exit 1
fi
if [ "$USERS" = "0" ]; then
  say "Seeding the empty database"
  "${COMPOSE[@]}" exec -T api pnpm --filter @pinnacle/api prisma:seed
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
