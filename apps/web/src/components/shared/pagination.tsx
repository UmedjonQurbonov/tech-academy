import type { Paginated } from '@wta/shared';
import { plural } from '../../lib/format.ts';
import { Button } from '../ui/button.tsx';

interface PaginationProps {
  data: Paginated<unknown>;
  noun: string;
  onPage: (page: number) => void;
}

export function Pagination({ data: { page, pageSize, total }, noun, onPage }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center gap-4">
      {pages > 1 && (
        <>
          <Button variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            Previous
          </Button>
          <Button variant="secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>
            Next
          </Button>
        </>
      )}
      <p className="text-sm text-muted" aria-live="polite">
        {pages > 1 && `Page ${page} of ${pages}, `}
        {plural(total, noun)}
      </p>
    </nav>
  );
}
