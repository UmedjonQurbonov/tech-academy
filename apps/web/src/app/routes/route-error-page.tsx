import { text } from '@/shared/i18n';
import { Button, PageHeader, PageMeta } from '@/shared/ui';

const t = text.common.crashed;

/** Shown when a page crashes or its code fails to load, for example right after a new release. */
export function RouteErrorPage() {
  return (
    <main className="container-page py-20">
      <PageMeta title={t.tab} />
      <PageHeader title={t.title}>{t.body}</PageHeader>
      <Button onClick={() => window.location.reload()}>{t.reload}</Button>
    </main>
  );
}
