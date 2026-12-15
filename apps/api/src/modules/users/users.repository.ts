import type { UpdateProfileInput } from '@wta/shared';
import type { Db } from '../../lib/prisma.ts';

export const createUsersRepository = (db: Db) => ({
  updateProfile: (userId: string, data: UpdateProfileInput) =>
    db.user.update({
      where: { id: userId },
      data: { profile: { upsert: { create: data, update: data } } },
      include: { profile: true },
    }),

  listUsers: (page: number, pageSize: number) =>
    db.$transaction([
      db.user.findMany({
        select: {
          id: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          profile: { select: { displayName: true } },
        },
        // The id breaks ties so that rows do not jump between pages.
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.user.count(),
    ]),
});

export type UsersRepository = ReturnType<typeof createUsersRepository>;
