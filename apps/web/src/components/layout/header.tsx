import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { useLogout, useSession } from '../../features/auth/session.ts';
import { NotificationBell } from '../../features/notifications/bell.tsx';
import { text } from '../../i18n/index.ts';
import { Alert } from '../ui/alert.tsx';
import { Button, ButtonLink } from '../ui/button.tsx';
import { Icon } from '../ui/icon.tsx';
import { LanguageSwitch } from './language-switch.tsx';
import { Wordmark } from './wordmark.tsx';

const navLink =
  'inline-flex min-h-11 items-center border-b-2 border-transparent px-1.5 text-sm whitespace-nowrap text-muted ' +
  'transition-colors hover:text-ink aria-[current=page]:border-primary ' +
  'aria-[current=page]:font-semibold aria-[current=page]:text-ink';

// Sections get a link here when they are ready (docs/roadmap.md).
const pages = [
  ['/', text.nav.home],
  ['/about', text.nav.about],
  ['/paths', text.nav.paths],
  ['/courses', text.nav.courses],
  ['/discover', text.nav.discover],
  ['/mentor', text.nav.mentor],
  ['/reading-room', text.nav.books],
  ['/community', text.nav.community],
  ['/career-center', text.nav.career],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const session = useSession();
  const logout = useLogout();
  const user = session.data?.user;
  const isStaff = user !== undefined && user !== null && user.role !== 'STUDENT';

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <header
      data-staff={isStaff || undefined}
      className="sticky top-0 z-40 print:hidden border-b border-line bg-cream"
    >
      <div
        className={`mx-auto flex h-20 w-full items-center justify-between gap-x-6 px-4 sm:px-6 ${
          isStaff ? 'max-w-[90rem]' : 'max-w-7xl'
        }`}
      >
        <Wordmark />
        {user && <NotificationBell className="ml-auto flex nav:hidden" />}
        <button
          type="button"
          className="flex size-11 cursor-pointer items-center justify-center rounded-control nav:hidden"
          aria-expanded={open}
          aria-controls="main-navigation"
          aria-label={open ? text.nav.closeMenu : text.nav.openMenu}
          onClick={() => setOpen(!open)}
        >
          <Icon name={open ? 'close' : 'menu'} className="size-6" />
        </button>
        <nav
          id="main-navigation"
          aria-label={text.nav.main}
          data-menu={open ? 'open' : undefined}
          className={`${
            open
              ? 'fixed inset-x-0 top-[5.0625rem] bottom-0 flex flex-col items-start overflow-y-auto bg-cream px-4 py-6 sm:px-6'
              : 'hidden'
          } gap-2 nav:static nav:flex nav:flex-1 nav:flex-row nav:items-center nav:overflow-visible nav:p-0`}
        >
          {pages.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={navLink}>
              {label}
            </NavLink>
          ))}
          <div className="mt-4 flex w-full flex-col items-start gap-2 border-t border-line pt-6 nav:mt-0 nav:ml-auto nav:w-auto nav:flex-row nav:items-center nav:border-0 nav:pt-0">
            <LanguageSwitch />
            {user && (
              <>
                <NotificationBell className="hidden nav:flex" />
                <NavLink to="/dashboard" className={navLink}>
                  {text.nav.dashboard}
                </NavLink>
                {isStaff && (
                  <NavLink to="/admin" className={navLink}>
                    {text.nav.manage}
                  </NavLink>
                )}
                <Button
                  variant="secondary"
                  size="small"
                  pending={logout.isPending}
                  onClick={() => logout.mutate()}
                >
                  {text.nav.signOut}
                </Button>
              </>
            )}
            {session.isSuccess && !user && (
              <>
                <NavLink to="/login" className={navLink}>
                  {text.nav.signIn}
                </NavLink>
                <ButtonLink to="/register" size="small">
                  {text.nav.join}
                </ButtonLink>
              </>
            )}
          </div>
        </nav>
      </div>
      {logout.isError && (
        <div className="container-page pb-4">
          <Alert tone="error">
            {text.nav.stillSignedIn} {logout.error.message}
          </Alert>
        </div>
      )}
    </header>
  );
}
