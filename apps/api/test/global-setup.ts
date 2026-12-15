import { prepareTestDatabase } from '../scripts/prepare-test-db.ts';
import { seedCareerPaths } from '../scripts/seed.ts';
import { createPrisma } from '../src/lib/prisma.ts';
import { TEST_DATABASE_URL } from './helpers.ts';

export default async function setup() {
  await prepareTestDatabase(TEST_DATABASE_URL);
  const db = createPrisma(TEST_DATABASE_URL);
  await seedCareerPaths(db);
  await db.$disconnect();
}
