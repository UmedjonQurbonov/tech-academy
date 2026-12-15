import type { CourseStatus, EventStatus, JobStatus } from '@wta/shared';
import { Badge } from '../../components/ui/badge.tsx';
import { formatEnum } from '../../lib/format.ts';

const tones = { PUBLISHED: 'success', CANCELLED: 'danger' } as const;

export const StatusBadge = ({ status }: { status: CourseStatus | EventStatus | JobStatus }) => (
  <Badge tone={status in tones ? tones[status as keyof typeof tones] : 'neutral'}>
    {formatEnum(status)}
  </Badge>
);
