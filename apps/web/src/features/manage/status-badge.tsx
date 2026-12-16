import type {
  CohortApplicationStatus,
  CohortStatus,
  CourseStatus,
  EventStatus,
  JobStatus,
  SubmissionStatus,
} from '@wta/shared';
import { Badge } from '../../components/ui/badge.tsx';
import { formatEnum } from '../../lib/format.ts';

const tones = {
  PUBLISHED: 'success',
  OPEN: 'success',
  APPROVED: 'success',
  ACCEPTED: 'success',
  CANCELLED: 'danger',
} as const;

type Status =
  /** Books have the same ones. */
  | CourseStatus
  | EventStatus
  | JobStatus
  | CohortStatus
  | CohortApplicationStatus
  | SubmissionStatus;

export const StatusBadge = ({ status }: { status: Status }) => (
  <Badge tone={status in tones ? tones[status as keyof typeof tones] : 'neutral'}>
    {formatEnum(status)}
  </Badge>
);
