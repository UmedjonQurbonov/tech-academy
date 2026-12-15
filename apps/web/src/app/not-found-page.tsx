import { PageHeader, PageMeta } from '../components/shared/page.tsx';
import { ButtonLink } from '../components/ui/button.tsx';

export function NotFoundPage() {
  return (
    <div className="container-page py-20">
      <PageMeta title="Page not found" />
      <PageHeader title="We could not find this page">
        The address may be mistyped, or the page may have moved.
      </PageHeader>
      <ButtonLink to="/">Go to the home page</ButtonLink>
    </div>
  );
}
