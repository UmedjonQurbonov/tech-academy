import type {
  AdminUserListItem,
  Paginated,
  SessionUser,
  TeacherProfileInput,
  UpdateProfileInput,
  UpdateUserAccessInput,
  UserListQuery,
} from '@wta/shared';
import { AppError, forbidden, notFound } from '../../lib/errors.ts';
import { toSessionUser } from './user.mapper.ts';
import type { UsersRepository } from './users.repository.ts';

type UserRow = Awaited<ReturnType<UsersRepository['listUsers']>>[0][number];

const toListItem = ({ profile, createdAt, ...user }: UserRow): AdminUserListItem => ({
  ...user,
  displayName: profile?.displayName ?? '',
  createdAt: createdAt.toISOString(),
});

export const createUsersService = (repository: UsersRepository) => ({
  async updateProfile(userId: string, input: UpdateProfileInput): Promise<SessionUser> {
    return toSessionUser(await repository.updateProfile(userId, input));
  },

  async updateTeacherProfile(userId: string, input: TeacherProfileInput): Promise<SessionUser> {
    return toSessionUser(await repository.updateTeacherProfile(userId, input));
  },

  async listUsers(query: UserListQuery): Promise<Paginated<AdminUserListItem>> {
    const [users, total] = await repository.listUsers(query);
    return { items: users.map(toListItem), page: query.page, pageSize: query.pageSize, total };
  },

  async updateAccess(
    actorId: string,
    userId: string,
    input: UpdateUserAccessInput,
  ): Promise<AdminUserListItem> {
    if (actorId === userId) {
      throw new AppError(409, 'CONFLICT', 'You cannot change your own role or status.');
    }
    const result = await repository.updateAccess(actorId, userId, input);
    if (result === 'FORBIDDEN') throw forbidden();
    if (result === 'NOT_FOUND') throw notFound('User');
    return toListItem(result);
  },
});

export type UsersService = ReturnType<typeof createUsersService>;
