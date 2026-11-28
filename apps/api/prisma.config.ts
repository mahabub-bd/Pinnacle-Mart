import 'dotenv/config';
import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as ormConfig, prisma7Schema } from '@prisma/orm-postgres/config';
import { applyDatabaseUrl } from './src/env/database-url';

// The project stores connection details as DATABASE_* parts; compose DATABASE_URL
// from them (a full DATABASE_URL always wins). Same approach as prisma7.config.ts.
applyDatabaseUrl();

export default definePrismaConfig({
  orm: ormConfig({
    contract: prisma7Schema("prisma/schema.prisma"),
    output: "prisma8",
    db: {
      connection: process.env['DATABASE_URL']!,
    },
  }),
});
