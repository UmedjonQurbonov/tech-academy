import type { AssessmentSection, Dimension } from '@wta/shared';
import type { IconName } from '../../components/ui/icon.tsx';

export const sectionIcons: Record<AssessmentSection, IconName> = {
  logic: 'account_tree',
  analysis: 'analytics',
  creativity: 'palette',
  detail: 'fact_check',
  collaboration: 'forum',
  interests: 'favorite',
};

/** The order of the axes in the layout, clockwise from the top. */
export const radarAxes: Dimension[] = [
  'analysis',
  'logic',
  'detail',
  'collaboration',
  'creativity',
];
