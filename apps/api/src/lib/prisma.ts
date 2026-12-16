import { PrismaPg } from '@prisma/adapter-pg';
import type { Pool } from 'pg';
import { PrismaClient } from '../generated/prisma/client.ts';

export const createPrisma = (database: string | Pool) =>
  new PrismaClient({ adapter: new PrismaPg(database) });

export type Db = ReturnType<typeof createPrisma>;
