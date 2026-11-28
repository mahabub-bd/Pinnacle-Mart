# Deploying Pinnacle Mart

The app has two services: **Next.js** (public site + admin) and **NestJS API**
(content, auth, enquiries), backed by a remote **PostgreSQL** database.
TLS is terminated by Caddy on a VPS, or by Vercel/Cloudflare in the managed
setup.

Two supported paths — pick one.

---

## Option A — VPS with Docker + Caddy (recommended for full control)

**Requirements:** Ubuntu 22.04/24.04 (or similar), 2 GB RAM, Docker Engine +
Compose plugin, a domain on Cloudflare.

### Fast path

Once the project is on the server and its remote PostgreSQL URL is configured,
this command installs Docker, builds the services, waits for health and seeds
an empty database:

```bash
cp deploy/.env.production.example deploy/.env.production
# Set DATABASE_URL and JWT_SECRET in deploy/.env.production first.
sudo DOMAIN=pinnaclemart.app bash deploy/bootstrap.sh
```

Then continue with the Cloudflare steps in §6. The manual steps below explain
what the script does and how to run it piece by piece.

### 1. DNS

In Cloudflare → DNS → Records:

| Type | Name | Content | Proxy |
|---|---|---|---|
| A | `@` | your server's IPv4 | **DNS only** (grey cloud) for first boot |

Leave `www` alone for now. Keep the proxy off until Caddy has a certificate,
otherwise the HTTP-01 challenge can be blocked by "Always Use HTTPS".

### 2. Put the code on the server

```bash
ssh deploy@YOUR_SERVER_IP
git clone <your-repo-url> pinnacle-mart   # or scp the folder
cd pinnacle-mart
```

Without a Git remote, upload from Windows:

```powershell
scp -r D:\Web\Project\pinnacle-mart deploy@YOUR_SERVER_IP:/opt/pinnacle-mart
```

### 3. Configure secrets

`deploy/bootstrap.sh` creates the file and generates `JWT_SECRET` if it does
not exist. Manually:

```bash
cp deploy/.env.production.example deploy/.env.production
nano deploy/.env.production
```

Set `DATABASE_URL` to the remote PostgreSQL connection URL. URL-encode special
characters in its username or password, and allow connections from the VPS IP
in the provider firewall. Set a 48-byte `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 4. Build and start

```bash
docker compose --env-file deploy/.env.production -f docker-compose.prod.yml up -d --build
docker compose --env-file deploy/.env.production -f docker-compose.prod.yml ps
docker compose --env-file deploy/.env.production -f docker-compose.prod.yml logs -f caddy
```

Caddy requests a Let's Encrypt certificate for `pinnaclemart.app`. Once the log
shows `certificate obtained successfully`, open `https://pinnaclemart.app`.

### 5. Seed the database (first deploy only)

```bash
docker compose --env-file deploy/.env.production -f docker-compose.prod.yml exec api pnpm --filter @pinnacle/api prisma:seed
```

Then sign in at `/admin` with the seeded administrator and change the password
(see "Security" below).

### 6. Turn Cloudflare back on

- DNS → the `@` A record → **Proxied** (orange cloud).
- SSL/TLS → Overview → **Full (strict)**. Caddy already has a valid certificate,
  so strict mode works and avoids the 525 error.
- SSL/TLS → Edge Certificates → **Always Use HTTPS: On**.
- (Optional) Rules → Redirect Rules: `www.pinnaclemart.app/*` → `https://pinnaclemart.app/$1`, 301.

### Updates

```bash
git pull
docker compose --env-file deploy/.env.production -f docker-compose.prod.yml up -d --build
```

Migrations run automatically when the API container starts (`prisma migrate deploy`).

### Backups

Use your database provider's snapshot/backup tooling, or run `pg_dump` from a
trusted machine that can reach the database. Keep backups off the application
server and test a restore before you need it.

---

## Option B — Vercel (web) + Railway (API) + Neon (database)

Fastest path, no server to maintain. Three free/cheap services.

1. **Database — Neon** (or Supabase): create a project, copy the pooled
   connection string (`...?sslmode=require`).
2. **API — Railway**: new project → deploy from the repo using the repository
   root so pnpm can resolve the workspace. Build
   `pnpm install --frozen-lockfile && pnpm --filter @pinnacle/api prisma:generate && pnpm --filter @pinnacle/api build`;
   start `pnpm --filter @pinnacle/api exec prisma migrate deploy && pnpm --filter @pinnacle/api start:prod`; add
   `DATABASE_URL`, `JWT_SECRET`, `PORT=4000`, `CORS_ORIGINS=https://pinnaclemart.app`.
   Generate a public domain, e.g. `api.pinnaclemart.app`.
3. **Web — Vercel**: import the repo, root directory `apps/web`, framework
   Next.js. Environment: `API_URL=https://api.pinnaclemart.app`,
   `NEXT_PUBLIC_SITE_URL=https://pinnaclemart.app`.
4. **Domain**: add `pinnaclemart.app` in Vercel → Domains, then create the
   records Cloudflare shows. Set SSL/TLS to **Full (strict)** and proxy on.
5. Seed once from your machine against the Neon URL:
   `DATABASE_URL="..." pnpm db:deploy && DATABASE_URL="..." pnpm db:seed`.

Notes: the API needs `prisma migrate deploy` on every release. Use Railway's
"pre-deploy command" or the start command above.

---

## Cloudflare troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| **525 SSL handshake failed** | SSL mode is Full/Full(strict) but the origin has no valid certificate — this is what the parked page returns today | Install a certificate on the origin (Caddy does this) and keep Full (strict); or temporarily set Flexible only while no TLS exists |
| **522 Connection timed out** | Origin firewall blocks Cloudflare | Allow inbound 80/443 from Cloudflare IP ranges, or use a Tunnel |
| Domain shows a **parking page** | Registrar/parking nameservers still active | Set the domain's nameservers to Cloudflare, then point DNS at the new origin |
| **526 Invalid certificate** | Origin certificate expired or hostname mismatch | Reissue the certificate; check the hostname in Caddy |
| Redirect loop | "Always Use HTTPS" + origin redirect | Use Full (strict), not Flexible |

---

## Security checklist before going live

- [ ] `JWT_SECRET` is a fresh 48-byte random value (never the development one).
- [ ] Demo accounts removed or passwords changed:
      `admin@pinnaclemart.com` / `Admin@12345` must not survive production.
      Easiest: update the `User` rows with a fresh bcrypt hash, or re-seed with
      edited credentials.
- [ ] Remote PostgreSQL allows connections only from trusted sources, uses TLS
      where supported, and the connection URL is kept in
      `deploy/.env.production`.
- [ ] Cloudflare: Full (strict), Always Use HTTPS, Bot Fight Mode optional.
- [ ] Backups scheduled and a restore tested.
- [ ] `DATABASE_URL` stored only in `deploy/.env.production` (chmod 600).

---

## Architecture on the server

```
Internet → Cloudflare (TLS edge)
              │
          Caddy :443  (Let's Encrypt, gzip)
              │
        web (Next.js :3000) ── server-side fetch ──► api (NestJS :4000)
                                                          │
                                                     remote PostgreSQL
```

Only Caddy publishes ports. The API is reachable only from the web container,
so the JWT never leaves the server-side proxy. For a public API (mobile app,
partner integration), add a Caddy route for `api.pinnaclemart.app` and set
`CORS_ORIGINS` accordingly.
