import type { IconName } from '../../components/ui/icon.tsx';

const icons: Record<string, IconName> = {
  'frontend-development': 'code',
  'backend-development': 'dns',
  'ux-ui-design': 'design_services',
  'quality-assurance': 'verified',
  'data-analytics': 'query_stats',
  'project-management': 'view_kanban',
  'business-analysis': 'hub',
  'it-administration': 'shield_lock',
  'digital-marketing': 'campaign',
  'technical-writing': 'edit_document',
  'it-recruitment': 'groups',
  'product-management': 'explore',
};

export const pathIcon = (slug: string): IconName => icons[slug] ?? 'explore';
