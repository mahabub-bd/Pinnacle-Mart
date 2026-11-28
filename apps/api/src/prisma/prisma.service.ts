import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { applyDatabaseUrl } from '../env/database-url';

applyDatabaseUrl();

/**
 * Prisma 7 client used by the application runtime. Prisma 8 runs beside it as
 * the contract/CLI layer (see prisma.config.ts and prisma-8.md); queries move
 * to `src/prisma/db.ts` one module at a time.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
      log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}