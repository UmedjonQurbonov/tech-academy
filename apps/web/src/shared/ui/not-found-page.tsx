import { text } from '@/shared/i18n';
import { ButtonLink } from './button.tsx';
import { PageHeader, PageMeta } from './page.tsx';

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
