import type { CourseStatus } from '@wta/shared';
import { Badge } from '../../components/ui/badge.tsx';
import { formatEnum } from '../../lib/format.ts';

export const CourseStatusBadge = ({ status }: { status: CourseStatus }) => (
  <Badge tone={status === 'PUBLISHED' ? 'success' : 'neutral'}>{formatEnum(status)}</Badge>
);
