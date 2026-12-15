import { PUBLIC_PAGES } from '@wta/shared';
import { useLocation } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { guidePaths } from './guide-paths.ts';
import { guides } from './guides.ts';

export function GuidePage() {
  const { pathname } = useLocation();
  const path = guidePaths.find((item) => item === pathname.replace(/\/+$/, ''));
  if (!path) return <NotFoundPage />;
  return (
    <div className="container-page py-12">
      <PageMeta {...PUBLIC_PAGES[path]} />
      <p className="mb-3 text-sm">
        <TextLink to="/career-center">Career Center</TextLink>
      </p>
      <PageHeader title={PUBLIC_PAGES[path].title}>{PUBLIC_PAGES[path].description}</PageHeader>
      <Markdown>{guides[path]}</Markdown>
      <nav aria-label="More guides" className="mt-14 border-t border-line pt-8">
        <h2 className="text-xl font-semibold">More guides</h2>
        <ul className="mt-4 space-y-3">
          {guidePaths
            .filter((item) => item !== path)
            .map((item) => (
              <li key={item}>
                <TextLink to={item}>{PUBLIC_PAGES[item].title}</TextLink>
              </li>
            ))}
        </ul>
      </nav>
    </div>
  );
}
