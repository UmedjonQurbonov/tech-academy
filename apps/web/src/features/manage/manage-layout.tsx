import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router';
import { mainProps } from '../../components/layout/app-shell.tsx';
import { SiteLayout } from '../../components/layout/site-layout.tsx';
import { Avatar } from '../../components/ui/avatar.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import type { IconName } from '../../components/ui/icon.tsx';
import { Icon } from '../../components/ui/icon.tsx';
import { formatEnum } from '../../lib/format.ts';
import { useLogout, useSession } from '../auth/session.ts';
import { usePendingApplications, useSubmissions } from './queries.ts';

interface MenuItem {
  to: string;
  label: string;
  icon: IconName;
}

const teacherMenu: MenuItem[] = [
  { to: '/admin/courses', label: 'Courses & Lessons', icon: 'menu_book' },
  { to: '/admin/cohorts', label: 'Cohorts & Applications', icon: 'groups' },
  { to: '/admin/submissions', label: 'Student Work', icon: 'rate_review' },
];
const adminMenu: MenuItem[] = [
  { to: '/admin/users', label: 'Users & Students', icon: 'group' },
  ...teacherMenu,
  { to: '/admin/events', label: 'Events', icon: 'calendar_month' },
  { to: '/admin/jobs', label: 'Jobs & Applications', icon: 'work' },
];

/** The list behind the link, so that one request serves both. */
const WAITING_WORK = 'status=SUBMITTED';

const item =
  'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-control px-3 py-1.5 text-sm text-lilac-text ' +
  'transition-colors hover:bg-ink-raised hover:text-white aria-[current=page]:bg-primary-deep ' +
  'aria-[current=page]:font-semibold aria-[current=page]:text-lilac-bright';

function Sidebar({ name, role }: { name: string; role: 'ADMIN' | 'TEACHER' }) {
  const [open, setOpen] = useState(false);
  const logout = useLogout();
  const applications = usePendingApplications().data?.count;
  const work = useSubmissions(WAITING_WORK).data?.total;
  const waiting: Record<string, number | undefined> = {
    '/admin/cohorts': applications,
    '/admin/submissions': work,
  };
  return (
    <aside className="on-dark flex flex-col bg-ink p-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:w-72 lg:shrink-0 lg:overflow-y-auto lg:p-6">
      <div className="flex items-center gap-3">
        <span className="font-serif text-h3 tracking-[-0.7px]">WIT.</span>
        <Badge tone="onDark">{role === 'ADMIN' ? 'ADMIN' : 'TEACHER'}</Badge>
        <Link
          to="/"
          aria-label="Open the website"
          title="Open the website"
          className="ml-auto flex size-11 items-center justify-center rounded-control text-lilac-text hover:text-white"
        >
          <Icon name="open_in_new" />
        </Link>
        <button
          type="button"
          className="flex size-11 cursor-pointer items-center justify-center rounded-control lg:hidden"
          aria-expanded={open}
          aria-controls="management-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} className="size-6" />
        </button>
      </div>
      <div
        id="management-menu"
        className={`${open ? 'flex' : 'hidden'} mt-4 flex-1 flex-col justify-between gap-6 border-t border-line-dark pt-4 lg:mt-5 lg:flex lg:pt-5`}
      >
        <nav aria-label="Management">
          <ul className="space-y-1">
            {(role === 'ADMIN' ? adminMenu : teacherMenu).map(({ to, label, icon }) => (
              <li key={to}>
                <NavLink to={to} className={item}>
                  <Icon name={icon} className="size-4" />
                  {label}
                  {waiting[to] ? (
                    <span className="ml-auto rounded-full bg-pink px-2 py-0.5 text-xs font-semibold text-ink">
                      {waiting[to]}
                      <span className="sr-only"> waiting</span>
                    </span>
                  ) : null}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-line-dark pt-4">
          <p className="mb-3 flex items-center gap-3 px-3">
            <Avatar name={name} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="block text-xs text-lilac-text">{formatEnum(role)}</span>
            </span>
          </p>
          <button
            type="button"
            className={item}
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
          >
            <Icon name="logout" className="size-4" />
            Sign out
          </button>
          {logout.isError && (
            <p role="alert" className="mt-2 px-3 text-sm">
              You are still signed in. {logout.error.message}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

/** The management area has its own frame. Everyone else sees the site, with a guard's answer. */
export function ManageLayout() {
  const user = useSession().data?.user;
  const { pathname } = useLocation();
  if (user?.role !== 'ADMIN' && user?.role !== 'TEACHER') return <SiteLayout />;
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      {/* The key closes the menu on small screens after navigation. */}
      <Sidebar key={pathname} name={user.displayName} role={user.role} />
      <main {...mainProps} className="min-w-0 flex-1 px-4 py-8 outline-none sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export const ManageIndex = () => <Navigate to="/admin/courses" replace />;
