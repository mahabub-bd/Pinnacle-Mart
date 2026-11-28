export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Returns a slug that is free for the given model, appending -2, -3, … when needed.
 * `currentId` lets an update keep its own slug.
 */
export async function ensureUniqueSlug(
  delegate: { findFirst: (args: any) => Promise<{ id: string } | null> },
  desired: string,
  currentId?: string,
): Promise<string> {
  const base = slugify(desired) || `item-${Date.now().toString(36)}`;
  let candidate = base;
  let counter = 2;

  for (;;) {
    const existing = await delegate.findFirst({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === currentId) return candidate;
    candidate = `${base}-${counter++}`;
  }
}
