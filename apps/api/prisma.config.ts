import { defineConfig } from 'prisma/config';
import { loadEnvFile } from './src/config/load-env-file.ts';

loadEnvFile();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // `prisma generate` runs on install, before a .env exists, and does not need the URL.
  // Migrations need a direct connection where DATABASE_URL leads to a connection pooler (Neon).
  datasource: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '' },
});
