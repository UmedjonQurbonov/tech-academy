import type { Post, PostInput } from '@wta/shared';
import { useCommunityMutation } from '@/entities/post';
import { api } from '@/shared/api';

export const useSavePost = (id?: string) =>
  useCommunityMutation((body: PostInput) =>
    api<Post>(id ? `/community/posts/${id}` : '/community/posts', {
      method: id ? 'PATCH' : 'POST',
      body,
    }),
  );
