/**
 * Creates an administrator, or promotes an existing account.
 *   npm run admin:create -- --email you@example.com --name "Your Name"
 * The password is asked for, or read from ADMIN_PASSWORD. It is never a command-line argument,
 * because those end up in shell history.
 */
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { parseArgs } from 'node:util';
import { registerSchema } from '@wta/shared';
import { z } from 'zod';
import { loadEnvFile } from '../src/config/load-env-file.ts';
import { createPrisma } from '../src/lib/prisma.ts';
import { hashPassword } from '../src/modules/auth/password.ts';

async function askPassword(): Promise<string> {
  process.stdout.write('Password (hidden): ');
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const prompt = createInterface({ input: process.stdin, output: silent, terminal: true });
  const password = await prompt.question('');
  prompt.close();
  process.stdout.write('\n');
  return password;
}

async function main() {
  loadEnvFile();
  const { values } = parseArgs({
    options: { email: { type: 'string' }, name: { type: 'string', default: 'Administrator' } },
  });
  const email = registerSchema.shape.email.parse(values.email ?? '');
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is not set.');

  const db = createPrisma(databaseUrl);
  try {
    if (await db.user.findUnique({ where: { email } })) {
      await db.user.update({ where: { email }, data: { role: 'ADMIN' } });
      console.log(`${email} is now an administrator. The password was not changed.`);
      return;
    }
    const input = registerSchema.parse({
      email,
      displayName: values.name,
      password: process.env.ADMIN_PASSWORD ?? (await askPassword()),
    });
    await db.user.create({
      data: {
        email,
        role: 'ADMIN',
        passwordHash: await hashPassword(input.password),
        profile: { create: { displayName: input.displayName } },
      },
    });
    console.log(`Administrator ${email} created.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof z.ZodError ? z.prettifyError(error) : error);
  process.exitCode = 1;
});
