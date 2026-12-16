import type { PublicPagePath } from '@wta/shared';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { text as dictionary } from '../../i18n/index.ts';
import { publicPage } from '../../i18n/pages.ts';

interface LegalPageProps {
  path: PublicPagePath;
  text: string;
}

export function LegalPage({ path, text }: LegalPageProps) {
  const page = publicPage(path);
  return (
    <div className="container-page py-12">
      <PageMeta {...page} />
      <PageHeader title={page.title} />
      <p className="mb-10 max-w-[44rem] rounded-control bg-lilac px-5 py-4 text-sm">
        {dictionary.legalNotice}
      </p>
      <Markdown>{text}</Markdown>
    </div>
  );
}
