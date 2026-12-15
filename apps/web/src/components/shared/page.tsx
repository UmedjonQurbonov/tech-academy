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

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="text-3xl font-medium sm:text-4xl">{title}</h1>
      {children && <p className="mt-3 max-w-2xl text-muted">{children}</p>}
    </header>
  );
}
