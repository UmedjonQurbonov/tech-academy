import { pageTitle } from '@wta/shared';
import type { ReactNode } from 'react';

/** Sets the document title and description. React moves both tags into <head>. */
export function PageMeta({ title, description }: { title: string; description?: string }) {
  return (
    <>
      <title>{pageTitle(title)}</title>
      {description && <meta name="description" content={description} />}
    </>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-8">
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className="text-h1">{title}</h1>
      {children && <p className="mt-4 max-w-2xl text-lg text-muted">{children}</p>}
    </header>
  );
}
