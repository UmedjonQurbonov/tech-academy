import { randomBytes } from 'node:crypto';

/** "UX/UI Design: Basics" -> "ux-ui-design-basics". Falls back when nothing Latin is left. */
export function slugify(text: string, fallback: string): string {
  const slug = text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}

/** An address for something new. It never changes later, so links keep working. */
export async function uniqueSlug(
  title: string,
  fallback: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const base = slugify(title, fallback);
  return (await exists(base)) ? `${base}-${randomBytes(3).toString('hex')}` : base;
}
