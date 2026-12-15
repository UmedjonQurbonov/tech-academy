import type { AdminUserListItem, Paginated, SessionUser, UpdateProfileInput } from '@wta/shared';
import { toSessionUser } from './user.mapper.ts';
import type { UsersRepository } from './users.repository.ts';

export const createUsersService = (repository: UsersRepository) => ({
  async updateProfile(userId: string, input: UpdateProfileInput): Promise<SessionUser> {
    return toSessionUser(await repository.updateProfile(userId, input));
  },

  async listUsers(page: number, pageSize: number): Promise<Paginated<AdminUserListItem>> {
    const [users, total] = await repository.listUsers(page, pageSize);
    const items = users.map(({ profile, createdAt, ...user }) => ({
      ...user,
      displayName: profile?.displayName ?? '',
      createdAt: createdAt.toISOString(),
    }));
    return { items, page, pageSize, total };
  },
});

export type UsersService = ReturnType<typeof createUsersService>;
