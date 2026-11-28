import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import { applyDatabaseUrl } from '../src/env/database-url';

// Loaded via fs instead of a JSON import attribute: this file compiles to
// CommonJS, where `with { type: 'json' }` is not allowed.
applyDatabaseUrl();
const contractJson: unknown = JSON.parse(
  readFileSync(join(__dirname, 'contract.json'), 'utf8'),
);

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url: process.env['DATABASE_URL']!,
});
