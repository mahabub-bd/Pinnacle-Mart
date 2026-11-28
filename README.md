# Pinnacle Mart — website & admin panel

A production-shaped web application for a software engineering and IT
consultancy: a public marketing site, an authenticated admin panel with content
management and an enquiry pipeline, a NestJS REST API, and PostgreSQL for
storage.

Brand assets are derived from the supplied logo: signal green (`#2FBF6B`)
against graphite, with the pinnacle mark rebuilt as a vector so it stays sharp
in both themes.

## Preview

| Public site — light | Public site — dark |
|---|---|
| ![Home page, light theme](docs/preview-light.jpg) | ![Home page, dark theme](docs/preview-dark.jpg) |

![Admin dashboard](docs/preview-admin.jpg)

---

## Stack

| Layer | Technology |
|---|---|
| Web | Next.js 16 (App Router), React 19, TypeScript, hand-written CSS design system |
| API | NestJS 11, Prisma 6, JWT + Passport, class-validator, Swagger |
| Database | PostgreSQL 16 |
| Fonts | Familjen Grotesk + IBM Plex Mono, self-hosted via `next/font/local` |

No UI kit and no CSS framework: the design tokens, components and both themes
are in `apps/web/app/globals.css` and `apps/web/app/admin/admin.css`.

---

## Repository layout

```
pinnacle-mart/
├─ apps/
│  ├─ api/                     NestJS API
│  │  ├─ prisma/schema.prisma   data model
│  │  ├─ prisma/migrations/     committed SQL migrations
│  │  ├─ prisma/seed.ts         demo content + accounts
│  │  └─ src/
│  │     ├─ auth/               JWT login, strategy, guards
│  │     ├─ modules/            services, projects, posts, team,
│  │     │                      testimonials, inquiries, settings, dashboard
│  │     └─ common/             slug helper, roles, Prisma error mapping
│  └─ web/                     Next.js web app
│     ├─ app/(site)/           public website
│     ├─ app/admin/            admin panel (login + authenticated workspace)
│     ├─ app/api/              auth cookie, admin proxy, contact proxy
│     ├─ components/           site + admin components
│     └─ lib/                  API client, session helpers, formatting
├─ packages/
│  └─ types/                  @pinnacle/types — shared HTTP contract (type-only)
│     └─ src/index.ts           what the API returns, what the web consumes
├─ scripts/smoke-test.mjs      end-to-end API/page checks
└─ docker-compose.yml     production services
```

The repository is a pnpm-workspaces monorepo: `apps/*` holds the runnable
applications, `packages/*` holds code shared between them. `@pinnacle/types` is
shipped as TypeScript source (no build step); Next transpiles it via
`transpilePackages`, so edit it in place.

---

## Quick start

Requirements: **Node.js 20+**, **pnpm 9+**, and a reachable remote PostgreSQL
development database.

```powershell
cd D:\Web\Project\pinnacle-mart

# 1. install the monorepo
pnpm install

# 2. create the environment files
Copy-Item apps\api\.env.example apps\api\.env
Copy-Item apps\web\.env.example apps\web\.env.local

# 3. Set DATABASE_URL in apps\api\.env to your remote development database.
#    Do not use the production database for local development.

# 4. generate the Prisma client, apply migrations, seed demo content
pnpm db:generate
pnpm db:deploy
pnpm db:seed

# 5. run web + api together (no Docker required)
pnpm dev
```

Then open:

| URL | What |
|---|---|
| http://localhost:3000 | Public website |
| http://localhost:3000/admin | Admin panel |
| http://localhost:4000/api/docs | Swagger API reference |
| http://localhost:4000/api/health | API health check |

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@pinnaclemart.com` | `Admin@12345` |
| Editor | `editor@pinnaclemart.com` | `Editor@12345` |

Change these in production (re-seed with different values, or update the
`User` table). Passwords are bcrypt hashes, never stored in plain text.

> If install scripts were blocked, run
> `pnpm db:generate` manually — it only needs to download/generate the
> Prisma client once.

---

## Environment variables

`apps/api/.env`

| Variable | Purpose |
|---|---|
| `DATABASE_HOST` / `DATABASE_PORT` / `DATABASE_NAME` / `DATABASE_USER` / `DATABASE_PASSWORD` | PostgreSQL connection parts — the API composes the URL (or set a full `DATABASE_URL` to override) |
| `DATABASE_SSL` | Set `false` only if the server has no TLS (development) |
| `JWT_SECRET` | Signing key — use a long random value in production |
| `JWT_EXPIRES_IN` | Session lifetime, e.g. `8h` |
| `PORT` | API port (default `4000`) |
| `CORS_ORIGINS` | Comma-separated allowed origins |

`apps/web/.env.local`

| Variable | Purpose |
|---|---|
| `API_URL` | Server-side API base URL (never exposed to the browser) |
| `NEXT_PUBLIC_SITE_URL` | Canonical site origin for metadata and sitemap |

---

## What the admin panel does

- **Dashboard** — enquiry volume for the last 14 days, pipeline by status,
  latest enquiries, publishing counts.
- **Enquiries** — filter by status, search, detail drawer with the full message,
  status transitions (New → Contacted → Qualified → Won/Lost), internal notes,
  delete (administrators only), reply by email.
- **Services, case studies, insights, team, testimonials** — full create / edit /
  delete with validation, slug generation, ordering, draft/publish toggles and
  delete confirmation.
- **Clients** — name, sector, description, an internal or external link, an
  optional logo URL and ordering. Drives the client band on the home page and
  the strip on the about page.
- **Site settings** — contact details, social URLs, studio description
  (administrators only; editors can read).
- **Theme** — light/dark toggle in the top bar; the choice persists in
  `localStorage` and the site respects the OS preference on first visit.

Content changes are live immediately: public pages render dynamically from the API.

---

## Auth model

1. `POST /api/auth/login` on the Next app proxies to NestJS and stores the JWT in
   an **httpOnly, sameSite=lax cookie** (`pm_session`, 8 hours).
2. `proxy.ts` protects `/admin/*` and checks the token's `exp` claim before
   redirecting (no redirect loop on expiry).
3. The admin workspace layout calls `/api/auth/me` server-side; invalid sessions
   are sent back to the login screen.
4. Browser requests go through `/api/admin/[...path]`, which forwards the cookie
   as a Bearer header. CORS stays closed because the token never reaches client JS.
5. Roles: `ADMIN` (everything, including settings and deleting enquiries) and
   `EDITOR` (content, statuses and notes).

Public API routes are annotated `@Public()`; every other route requires a valid
JWT — safe by default.

---

## API overview

Base path `/api`. Public: `GET services|projects|posts|team|testimonials|settings`,
`GET :slug` for content detail, `POST inquiries`. Authenticated: `/api/auth/me`,
`/api/admin/*` (CRUD per resource), `GET /api/admin/stats`,
`GET|PATCH|DELETE /api/admin/inquiries/:id`.

Full request/response documentation is served at **`/api/docs`** (Swagger UI with
Bearer authentication).

---

## Data model

`User` (roles), `Service`, `Project` (case study), `Post`, `TeamMember`,
`Testimonial`, `Client`, `Inquiry` (pipeline status + notes), `SiteSetting` (single row).
Array fields (`features`, `stack`, `highlights`, `focus`) use PostgreSQL text arrays.
Case-study covers are deterministic SVG drawings generated from the project slug —
no external image CDN, no broken links.

---

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Next.js (3000) + NestJS (4000) together |
| `pnpm build` | Production build of both apps |
| `pnpm db:generate` | Prisma client generation |
| `pnpm db:migrate` | Create/apply a migration in development |
| `pnpm db:deploy` | Apply committed migrations (CI/production) |
| `pnpm db:seed` | Seed demo content and accounts |
| `pnpm db:studio` | Prisma Studio |
| `node scripts/smoke-test.mjs` | 27 end-to-end checks (needs both apps running) |

---

## Deployment notes

A complete deployment guide is in [DEPLOY.md](DEPLOY.md): VPS + Docker + Caddy
with automatic HTTPS (Cloudflare **Full (strict)**), or Vercel + Railway + Neon.
The production compose file is `docker-compose.prod.yml`; configure
`DATABASE_HOST`/`DATABASE_NAME`/`DATABASE_USER`/`DATABASE_PASSWORD` there to point to your remote PostgreSQL server.
`apps/web` builds as a standalone Next.js server and only Caddy publishes ports.

- **Web** — Vercel (or any Node host). Set `API_URL` to the deployed API and
  `NEXT_PUBLIC_SITE_URL` to the public origin. Cookies are marked `secure` when
  `NODE_ENV=production`.
- **API** — Render/Railway/Fly/containers. Run `npx prisma migrate deploy` on
  release, then start `node dist/main.js`.
- **Database** — Neon, Supabase, RDS or a managed PostgreSQL instance. Keep
  `?sslmode=require` in `DATABASE_URL` where the provider requires it.
- **VPS production compose** — set the remote `DATABASE_URL` in
  `deploy/.env.production`; the production stack does not run a local database.
- Rotate `JWT_SECRET`, replace demo accounts, and set
  `CORS_ORIGINS=https://your-domain` before going live.

---

## Notes & intentional limits

- Enquiries are stored in PostgreSQL and surfaced in the admin panel; outbound
  email/SMS notification is not wired to a provider. `apps/api/src/modules/inquiries`
  is the single place to add it.
- Images are generated SVG covers, so there is no media library or file upload.
  Client logos accept a public image URL; a storage-backed upload can be added
  later. A `coverImage` field can be added to `Project`/`Post` if photography is needed.
- Content is sample copy written for this build; replace it through the admin
  panel.
