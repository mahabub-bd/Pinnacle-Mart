import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as ormConfig, prisma7Schema } from '@prisma/orm-postgres/config';
import 'dotenv/config';
import { applyDatabaseUrl } from './src/env/database-url';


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
