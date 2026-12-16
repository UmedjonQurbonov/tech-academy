import { useLocation } from 'react-router';
import { guidePaths } from '@/shared/config';
import { documents } from '@/shared/documents';
import { publicPage, text } from '@/shared/i18n';
import { Markdown, NotFoundPage, PageHeader, PageMeta, TextLink } from '@/shared/ui';

export function GuidePage() {
  const { pathname } = useLocation();
  const path = guidePaths.find((item) => item === pathname.replace(/\/+$/, ''));
  if (!path) return <NotFoundPage />;
  return (
    <div className="container-page py-12">
      <PageMeta {...publicPage(path)} />
      <p className="mb-3 text-sm">
        <TextLink to="/career-center">{text.career.title}</TextLink>
      </p>
      <PageHeader title={publicPage(path).title}>{publicPage(path).description}</PageHeader>
      <Markdown>{documents.guides[path]}</Markdown>
      <nav aria-label={text.career.moreGuides} className="mt-14 border-t border-line pt-8">
        <h2 className="text-h4">{text.career.moreGuides}</h2>
        <ul className="mt-4 space-y-3">
          {guidePaths
            .filter((item) => item !== path)
            .map((item) => (
              <li key={item}>
                <TextLink to={item}>{publicPage(item).title}</TextLink>
              </li>
            ))}
        </ul>
      </nav>
    </div>
  );
}
