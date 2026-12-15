import { Outlet, useLocation } from 'react-router';
import { mainProps } from './app-shell.tsx';
import { Footer } from './footer.tsx';
import { Header } from './header.tsx';

export function SiteLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh flex-col">
      {/* The key closes the mobile menu on navigation. */}
      <Header key={pathname} />
      <main {...mainProps} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
