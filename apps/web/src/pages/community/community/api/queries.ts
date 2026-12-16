import { useQuery } from '@tanstack/react-query';
import type { TopicSummary } from '@wta/shared';
import { usePostList } from '@/entities/post';
import { api } from '@/shared/api';

export const usePosts = (query: string) => usePostList(['board'], '/community/posts', query);

export const useTopics = () =>
  useQuery({
    queryKey: ['community', 'topics'],
    queryFn: () => api<TopicSummary[]>('/community/topics'),
  });
