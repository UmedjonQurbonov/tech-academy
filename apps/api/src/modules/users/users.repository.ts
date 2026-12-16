import type {
  CommunityProfileInput,
  LanguageInput,
  TeacherProfileInput,
  UpdateProfileInput,
  UpdateUserAccessInput,
  UserListQuery,
} from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';

const listSelect = {
  id: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  profile: { select: { displayName: true } },
} satisfies Prisma.UserSelect;

export const createUsersRepository = (db: Db) => ({
  updateProfile: (userId: string, data: UpdateProfileInput) =>
    db.user.update({
      where: { id: userId },
      data: { profile: { upsert: { create: data, update: data } } },
      include: { profile: true },
    }),

  setLanguage: (userId: string, data: LanguageInput) =>
    db.user.update({ where: { id: userId }, data, include: { profile: true } }),

  updatePublicProfile: (userId: string, data: TeacherProfileInput | CommunityProfileInput) =>
    db.user.update({
      where: { id: userId },
      data: { profile: { update: data } },
      include: { profile: true },
    }),

  listUsers({ page, pageSize, search, role, status }: UserListQuery) {
    const where: Prisma.UserWhereInput = {
      role,
      status,
      OR: search
        ? [
            { email: { contains: search, mode: 'insensitive' } },
            { profile: { displayName: { contains: search, mode: 'insensitive' } } },
          ]
        : undefined,
    };
    return db.$transaction([
      db.user.findMany({
        where,
        select: listSelect,
        // The id breaks ties so that rows do not jump between pages.
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.user.count({ where }),
    ]);
  },

  /**
   * Changes access on behalf of an administrator. Locking the active administrators and checking
   * that the actor is still one of them stops two administrators from removing each other.
   */
  updateAccess: (actorId: string, userId: string, data: UpdateUserAccessInput) =>
    db.$transaction(async (tx) => {
      const admins = await tx.$queryRaw<{ id: string }[]>`
        SELECT "id" FROM "User" WHERE "role" = 'ADMIN' AND "status" = 'ACTIVE'
        ORDER BY "id" FOR UPDATE`;
      if (!admins.some((admin) => admin.id === actorId)) return 'FORBIDDEN' as const;
      const { count } = await tx.user.updateMany({ where: { id: userId }, data });
      if (count === 0) return 'NOT_FOUND' as const;
      // Lifting a suspension later must not bring old sessions back to life.
      if (data.status === 'SUSPENDED') await tx.session.deleteMany({ where: { userId } });
      return tx.user.findUniqueOrThrow({ where: { id: userId }, select: listSelect });
    }),
});

export type UsersRepository = ReturnType<typeof createUsersRepository>;
