import type { Change, CourseChange } from '@/entities/managed-item';

/** What the status panel needs from any of them. */
export type ItemChange = Pick<CourseChange, 'isPending' | 'error' | 'reset'> & {
  mutate: (change: Change, options?: { onSuccess?: () => void }) => void;
};
