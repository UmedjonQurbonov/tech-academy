import type { PublicPagePath } from '@wta/shared';
import { PUBLIC_PAGES } from '@wta/shared';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';

interface LegalPageProps {
  path: PublicPagePath;
  text: string;
}

export function LegalPage({ path, text }: LegalPageProps) {
  return (
    <div className="container-page py-12">
      <PageMeta {...PUBLIC_PAGES[path]} />
      <PageHeader title={PUBLIC_PAGES[path].title} />
      <p className="mb-10 max-w-[44rem] rounded-control bg-lavender px-5 py-4 text-sm">
        This is a working draft. It describes how the site works today and has not been reviewed by
        a lawyer. A reviewed version with contact details will replace it before the academy opens
        to the public.
      </p>
      <Markdown>{text}</Markdown>
    </div>
  );
}
