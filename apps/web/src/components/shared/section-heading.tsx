import type { ReactNode } from 'react';
import { Lines } from './lines.tsx';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  /** Stands at the bottom right on wide screens. */
  children?: ReactNode;
}

/** The head of a section on a public page. */
export function SectionHeading({ eyebrow, title, children }: SectionHeadingProps) {
  return (
    <div className="mb-12 flex flex-col justify-between gap-x-12 gap-y-5 lg:flex-row lg:items-end">
      <div>
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h2 className="text-h2">
          <Lines>{title}</Lines>
        </h2>
      </div>
      {children}
    </div>
  );
}
