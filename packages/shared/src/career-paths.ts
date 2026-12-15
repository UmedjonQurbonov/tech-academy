/** Career paths that got a new address. Old links, filters and saved results keep working. */
const RENAMED = new Map([
  ['software-development', 'frontend-development'],
  ['cybersecurity', 'it-administration'],
  ['content-communication', 'technical-writing'],
  ['people-talent', 'it-recruitment'],
]);

export const currentPathSlug = (slug: string): string => RENAMED.get(slug) ?? slug;
