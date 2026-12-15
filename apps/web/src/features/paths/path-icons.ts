import type { IconName } from '../../components/ui/icon.tsx';

const icons: Record<string, IconName> = {
  'software-development': 'code',
  'ux-ui-design': 'design_services',
  'data-analytics': 'query_stats',
  'quality-assurance': 'verified',
  'product-management': 'explore',
  cybersecurity: 'shield_lock',
  'digital-marketing': 'campaign',
  'project-management': 'view_kanban',
  'content-communication': 'edit_document',
  'people-talent': 'groups',
};

export const pathIcon = (slug: string): IconName => icons[slug] ?? 'explore';
