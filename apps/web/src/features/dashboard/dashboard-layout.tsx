import { Outlet } from 'react-router';
import { text } from '../../i18n/index.ts';
import { SectionNav } from '../../components/shared/section-nav.tsx';

const links = [
  { to: '/dashboard', label: 'Overview', end: true },
  { to: '/dashboard/courses', label: 'Courses' },
  { to: '/dashboard/events', label: 'Events' },
  { to: '/dashboard/career', label: 'Applications' },
  { to: '/dashboard/community', label: 'Community' },
  { to: '/dashboard/bookmarks', label: 'Saved' },
  { to: '/dashboard/assessment', label: 'Strengths' },
  { to: '/dashboard/profile', label: 'Profile' },
  { to: '/dashboard/settings', label: text.dashboard.settings.title },
];

export function DashboardLayout() {
  return (
    <>
      <SectionNav label="Dashboard" links={links} />
      <Outlet />
    </>
  );
}
