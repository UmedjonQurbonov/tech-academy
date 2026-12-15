import type { ReactNode } from 'react';

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-field px-6 py-12 text-center">
      <p className="font-serif text-xl font-semibold">{title}</p>
      <div className="mx-auto mt-3 max-w-md space-y-5 text-muted">{children}</div>
    </div>
  );
}
