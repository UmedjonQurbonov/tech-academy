import { PageHeader, PageMeta } from '../components/shared/page.tsx';
import { Button } from '../components/ui/button.tsx';

/** Shown when a page crashes or its code fails to load, for example right after a new release. */
export function RouteErrorPage() {
  return (
    <main className="container-page py-20">
      <PageMeta title="Something went wrong" />
      <PageHeader title="This page did not load">
        Check your connection and reload. If it keeps happening, come back a little later.
      </PageHeader>
      <Button onClick={() => window.location.reload()}>Reload the page</Button>
    </main>
  );
}
