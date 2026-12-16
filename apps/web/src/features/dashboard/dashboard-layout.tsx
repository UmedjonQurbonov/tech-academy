import { Outlet } from 'react-router';
import { text } from '../../i18n/index.ts';
import { SectionNav } from '../../components/shared/section-nav.tsx';

const t = text.dashboard.tabs;
const links = [
  { to: '/dashboard', label: t.overview, end: true },
  { to: '/dashboard/courses', label: t.courses },
  { to: '/dashboard/events', label: t.events },
  { to: '/dashboard/career', label: t.career },
  { to: '/dashboard/community', label: t.community },
  { to: '/dashboard/bookmarks', label: t.saved },
  { to: '/dashboard/assessment', label: t.strengths },
  { to: '/dashboard/profile', label: t.profile },
  { to: '/dashboard/settings', label: text.dashboard.settings.title },
];

export function DashboardLayout() {
  return (
    <>
      <SectionNav label={text.nav.dashboard} links={links} />
      <Outlet />
    </>
  );
}
