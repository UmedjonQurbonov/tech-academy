import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { text } from '../../i18n/index.ts';

const MAIN_ID = 'main';

/** Props of the <main> element, which every layout provides. */
export const mainProps = { id: MAIN_ID, tabIndex: -1 } as const;

/** What all layouts share: the skip link, and focus and scroll position on navigation. */
export function AppShell() {
  const location = useLocation();
  const { pathname } = location;
  const state = location.state as { keepFocus?: boolean } | null;
  const previousPath = useRef(pathname);

  // Without a page load, keyboard and screen reader users need focus moved to the new page.
  useEffect(() => {
    // A page that only gave itself an address, see the mentor, keeps the focus where it is.
    if (previousPath.current !== pathname && !state?.keepFocus) {
      document.getElementById(MAIN_ID)?.focus({ preventScroll: true });
    }
    previousPath.current = pathname;
  }, [pathname, state]);

  return (
    <>
      <a
        href={`#${MAIN_ID}`}
        className="sr-only z-50 rounded-control bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {text.common.skip}
      </a>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
