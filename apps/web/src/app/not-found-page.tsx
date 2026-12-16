import { PageHeader, PageMeta } from '../components/shared/page.tsx';
import { ButtonLink } from '../components/ui/button.tsx';
import { text } from '../i18n/index.ts';

const t = text.common.notFound;

export function NotFoundPage() {
  return (
    <div className="container-page py-20">
      <PageMeta title={t.tab} />
      <PageHeader title={t.title}>{t.body}</PageHeader>
      <ButtonLink to="/">{t.home}</ButtonLink>
    </div>
  );
}
