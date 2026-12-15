import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router';
import { useLogout, useSession } from '../../features/auth/session.ts';
import { Alert } from '../ui/alert.tsx';
import { Button, ButtonLink } from '../ui/button.tsx';
import { Wordmark } from './wordmark.tsx';

const navLink =
  'inline-flex min-h-11 items-center text-sm font-medium underline-offset-8 hover:underline ' +
  'decoration-rose decoration-2 aria-[current=page]:underline';

export function Header() {
  const [open, setOpen] = useState(false);
  const session = useSession();
  const logout = useLogout();
  const user = session.data?.user;
  const MenuIcon = open ? X : Menu;

  return (
    <header className="border-b border-line">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-8 py-4">
        <Wordmark />
        <button
          type="button"
          className="flex size-11 cursor-pointer items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="main-navigation"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          <MenuIcon className="size-6" aria-hidden />
        </button>
        <nav
          id="main-navigation"
          aria-label="Main"
          className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-2 pt-4 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-7 lg:pt-0`}
        >
          <NavLink to="/about" className={navLink}>
            Academy
          </NavLink>
          <NavLink to="/discover" className={navLink}>
            Discover yourself
          </NavLink>
          <NavLink to="/paths" className={navLink}>
            Career paths
          </NavLink>
          <NavLink to="/courses" className={navLink}>
            Courses
          </NavLink>
          {user && (
            <>
              <NavLink to="/dashboard" className={navLink}>
                Dashboard
              </NavLink>
              {(user.role === 'ADMIN' || user.role === 'TEACHER') && (
                <NavLink to="/admin" className={navLink}>
                  Manage
                </NavLink>
              )}
              <Button
                variant="secondary"
                pending={logout.isPending}
                onClick={() => logout.mutate()}
              >
                Log out
              </Button>
            </>
          )}
          {session.isSuccess && !user && (
            <>
              <NavLink to="/login" className={navLink}>
                Log in
              </NavLink>
              <ButtonLink to="/register">Get started</ButtonLink>
            </>
          )}
        </nav>
      </div>
      {logout.isError && (
        <div className="container-page pb-4">
          <Alert tone="error">You are still logged in. {logout.error.message}</Alert>
        </div>
      )}
    </header>
  );
}
