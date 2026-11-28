# Build from the repository root:
#   docker build -f apps/api/Dockerfile -t pinnacle-api .
#
# Installs only @pinnacle/api and its workspace dependencies — the web app's
# (Next.js, sharp, SWC) packages are never downloaded here.

FROM node:24-alpine AS builder
RUN apk add --no-cache openssl libc6-compat
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@12.23.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY packages/types/package.json packages/types/package.json

# `...` = the filter also installs workspace deps of the api (@pinnacle/types).
# Cache mount keeps the pnpm store between builds, so repeat builds only
# download what changed.
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter @pinnacle/api...

COPY apps/api ./apps/api
COPY packages/types ./packages/types
# Dev dependencies are kept because the runner executes
# `prisma migrate deploy` (the CLI is a devDependency) at boot.
RUN pnpm --filter @pinnacle/api prisma:generate && pnpm --filter @pinnacle/api build

FROM node:24-alpine AS runner
RUN apk add --no-cache openssl libc6-compat wget
WORKDIR /repo
ENV NODE_ENV=production
ENV PORT=4000

COPY --from=builder /repo/node_modules ./node_modules
COPY --from=builder /repo/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /repo/package.json ./package.json
COPY --from=builder /repo/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder /repo/apps/api/package.json ./apps/api/package.json
# Prisma 7 CLI config (prisma7.config.ts) — composes DATABASE_URL from the
# DATABASE_* env parts and is loaded by `prisma7 migrate deploy` at boot.
# prisma.config.ts is Prisma 8 RC config and is deliberately NOT copied:
# without prisma7.config.ts present the prisma7 CLI falls back to scanning it
# and dies with "Failed to parse syntax of config file".
COPY --from=builder /repo/apps/api/prisma7.config.ts ./apps/api/prisma7.config.ts
COPY --from=builder /repo/apps/api/src/env ./apps/api/src/env
COPY --from=builder /repo/apps/api/dist ./apps/api/dist
COPY --from=builder /repo/apps/api/prisma ./apps/api/prisma

ENV HOME=/home/node
USER node

EXPOSE 4000
# Run the prisma7 binary directly — invoking pnpm here breaks: (a) pnpm sees
# node_modules linked from the builder's store (/root/...) and refuses because
# the runner user's HOME store differs, and (b) the plain `prisma` bin is now
# Prisma 8 RC, which rejects `migrate deploy` (a Prisma 7 command).
CMD ["sh", "-c", "cd apps/api && ./node_modules/.bin/prisma7 migrate deploy && node dist/main.js"]
