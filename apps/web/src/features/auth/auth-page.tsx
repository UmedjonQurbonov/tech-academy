import type { ReactNode } from 'react';
import { PageMeta } from '../../components/shared/page.tsx';

interface AuthPageProps {
  title: string;
  intro: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthPage({ title, intro, children, footer }: AuthPageProps) {
  return (
    <div className="container-page grid gap-12 py-10 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
      <PageMeta title={title} />
      <aside className="hidden flex-col justify-end rounded-card bg-plum p-12 text-lavender lg:flex">
        <p className="font-serif text-4xl leading-tight text-white">
          Your Potential.
          <br />
          Your Path.
          <br />
          Your Future.
        </p>
        <p className="mt-6 max-w-sm">
          A calm place to explore what you enjoy, learn at your own pace and find where you fit in
          the digital world.
        </p>
      </aside>
      <div className="w-full max-w-md justify-self-center lg:py-10">
        <h1 className="text-3xl font-medium sm:text-4xl">{title}</h1>
        <p className="mt-3 mb-8 text-muted">{intro}</p>
        {children}
        {footer && <p className="mt-8 text-sm text-muted">{footer}</p>}
      </div>
    </div>
  );
}
