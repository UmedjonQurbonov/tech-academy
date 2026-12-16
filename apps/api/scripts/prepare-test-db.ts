/** Creates the test database named in DATABASE_URL if needed, then migrates and empties it. */
import { execFileSync } from 'node:child_process';
import { Client } from 'pg';

export async function prepareTestDatabase(databaseUrl: string): Promise<void> {
  const url = new URL(databaseUrl);
  const name = url.pathname.slice(1);
  // This erases data, so it refuses to touch anything that is not clearly a test database.
  if (!/^[a-z0-9_]+_test$/.test(name)) throw new Error(`Refusing to reset database "${name}".`);

  url.pathname = '/postgres';
  const server = new Client({ connectionString: url.href });
  await server.connect();
  const { rowCount } = await server.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
  if (!rowCount) await server.query(`CREATE DATABASE "${name}"`);
  await server.end();

  execFileSync('npx prisma migrate deploy', {
    // prisma.config.ts prefers the second one, which .env may set for a real database.
    env: { ...process.env, DATABASE_URL: databaseUrl, DATABASE_URL_UNPOOLED: databaseUrl },
    shell: true,
    stdio: ['ignore', 'ignore', 'inherit'],
  });

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  const { rows } = await client.query<{ tables: string }>(
    `SELECT string_agg(format('%I', tablename), ', ') AS tables FROM pg_tables
     WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`,
  );
  await client.query(`TRUNCATE ${rows[0]?.tables} CASCADE`);
  await client.end();
}

if (process.argv.includes('--run')) await prepareTestDatabase(process.env.DATABASE_URL ?? '');
