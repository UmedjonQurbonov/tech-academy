import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/** Loads the repository's .env. Variables that are already set win, which tests rely on. */
export function loadEnvFile(): void {
  // npm runs workspace scripts with apps/api as the working directory.
  const file = [resolve('../../.env'), resolve('.env')].find((path) => existsSync(path));
  if (file) process.loadEnvFile(file);
}
