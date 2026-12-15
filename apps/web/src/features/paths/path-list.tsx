import type { CareerPathSummary } from '@wta/shared';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

interface PathListProps {
  paths: CareerPathSummary[];
  headingLevel: 'h2' | 'h3';
}

export function PathList({ paths, headingLevel: Heading }: PathListProps) {
  return (
    <ul className="grid border-t border-line sm:grid-cols-2 sm:gap-x-12 lg:gap-x-20">
      {paths.map((path) => (
        <li key={path.id} className="group relative border-b border-line py-6 pr-10">
          <Heading className="text-xl font-semibold">
            <Link
              to={`/paths/${path.slug}`}
              className="decoration-rose decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
            >
              {path.title}
            </Link>
          </Heading>
          <p className="mt-2 text-sm text-muted">{path.summary}</p>
          <ArrowRight
            className="absolute top-7 right-0 size-5 text-violet transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </li>
      ))}
    </ul>
  );
}
