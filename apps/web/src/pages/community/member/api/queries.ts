import { useQuery } from '@tanstack/react-query';
import type { Member } from '@wta/shared';
import { usePostList } from '@/entities/post';
import { api } from '@/shared/api';

export const useMemberPosts = (memberId: string, page: number) =>
  usePostList([memberId], `/community/members/${memberId}/posts`, `page=${page}`);

export const useMember = (id: string) =>
  useQuery({
    queryKey: ['community', 'member', id],
    queryFn: () => api<Member>(`/community/members/${id}`),
  });
