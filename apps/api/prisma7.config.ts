import path from 'node:path';
import { defineConfig } from '@prisma/prisma7/config';
import { applyDatabaseUrl, resolveDatabaseUrl } from './src/env/database-url';

// The CLI no longer auto-loads .env when a prisma.config.ts exists (Node >= 20.12).
try {
  process.loadEnvFile();
} catch {
  /* no .env file present */
}
applyDatabaseUrl();

/**
 * Prisma configuration (replaces the deprecated `package.json#prisma` block).
 * Paths are resolved relative to this file.
 */
export default defineConfig({
  schema: path.join(__dirname, 'prisma', 'schema.prisma'),
  datasource: {
    // Prisma 7 no longer reads `url` from the schema datasource block.
    url: resolveDatabaseUrl(),
  },
  migrations: {
    seed: 'ts-node -P tsconfig.json prisma/seed.ts',
  },
});
