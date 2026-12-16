import { usePostList } from '@/entities/post';

export const useMyPosts = (page: number) => usePostList(['mine'], '/me/posts', `page=${page}`);
