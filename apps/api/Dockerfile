# Build from the repository root:
#   docker build -f apps/api/Dockerfile -t pinnacle-api .

FROM node:24-alpine AS builder
RUN apk add --no-cache openssl libc6-compat
WORKDIR /repo
RUN corepack enable && corepack prepare pnpm@12.23.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/types/package.json packages/types/package.json
RUN pnpm install --frozen-lockfile

COPY apps/api ./apps/api
COPY packages/types ./packages/types
RUN pnpm --filter @pinnacle/api prisma:generate && pnpm --filter @pinnacle/api build

FROM node:24-alpine AS runner
RUN apk add --no-cache openssl libc6-compat
RUN corepack enable && corepack prepare pnpm@12.23.0 --activate
WORKDIR /repo
ENV NODE_ENV=production
ENV PORT=4000

# Dev dependencies are kept because `prisma migrate deploy` runs at boot.
COPY --from=builder /repo/node_modules ./node_modules
COPY --from=builder /repo/apps/api/node_modules ./apps/api/node_modules
COPY --from=builder /repo/package.json ./package.json
COPY --from=builder /repo/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder /repo/apps/api/package.json ./apps/api/package.json
# Prisma config: composes DATABASE_URL from the DATABASE_* env parts and is
# loaded by `prisma migrate deploy` at boot.
COPY --from=builder /repo/apps/api/prisma.config.ts ./apps/api/prisma.config.ts
COPY --from=builder /repo/apps/api/src/env ./apps/api/src/env
COPY --from=builder /repo/apps/api/dist ./apps/api/dist
COPY --from=builder /repo/apps/api/prisma ./apps/api/prisma

ENV HOME=/home/node
USER node

EXPOSE 4000
CMD ["sh", "-c", "pnpm --filter @pinnacle/api exec prisma migrate deploy && node apps/api/dist/main.js"]
