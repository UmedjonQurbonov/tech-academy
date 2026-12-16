import { Outlet, useLocation } from 'react-router';
import { mainProps } from '@/shared/ui';
import { Footer } from '@/widgets/footer';
import { Header } from '@/widgets/header';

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
