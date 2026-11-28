/**
 * Builds a PostgreSQL connection URL from DATABASE_* environment variables.
 *
 * The project is configured with the parts format:
 *   DATABASE_HOST, DATABASE_PORT, DATABASE_NAME, DATABASE_USER, DATABASE_PASSWORD
 * Prisma still needs a URL, so this composes one at startup (and in
 * prisma.config.ts for the CLI). A full DATABASE_URL always wins if set.
 */

export function resolveDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const host = process.env.DATABASE_HOST;
  const port = process.env.DATABASE_PORT || '5432';
  const name = process.env.DATABASE_NAME;
  const user = process.env.DATABASE_USER;
  const password = process.env.DATABASE_PASSWORD ?? '';

  // Missing parts are not an error here: some callers (e.g. `prisma generate`
  // during a Docker build) never touch the database. Whoever connects will get
  // a clear error from Prisma if DATABASE_URL ends up unset.
  if (!host || !name || !user) return undefined;

  const sslmode = process.env.DATABASE_SSL === 'false' ? 'disable' : 'require';
  return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${encodeURIComponent(name)}?schema=public&sslmode=${sslmode}`;
}

/** Sets process.env.DATABASE_URL from the DATABASE_* parts, once, when possible. */
export function applyDatabaseUrl(): void {
  const url = resolveDatabaseUrl();
  if (url) process.env.DATABASE_URL ||= url;
}
