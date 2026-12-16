import type { Paginated } from '@wta/shared';
import type { Forms } from '../../i18n/forms.ts';
import { countOf, plural } from '../../lib/format.ts';
import { Button } from '../ui/button.tsx';
import { commonText } from '../../i18n/index.ts';

interface PaginationProps {
  data: Paginated<unknown>;
  /** Staff pages name what they list in English. */
  noun: string | Forms;
  onPage: (page: number) => void;
}

export function Pagination({ data: { page, pageSize, total }, noun, onPage }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const t = commonText();
  return (
    <nav aria-label={t.pages} className="mt-8 flex flex-wrap items-center gap-4">
      {pages > 1 && (
        <>
          <Button variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            {t.previous}
          </Button>
          <Button variant="secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>
            {t.next}
          </Button>
        </>
      )}
      <p className="text-sm text-muted" aria-live="polite">
        {pages > 1 && `${t.page(page, pages)}, `}
        {typeof noun === 'string' ? plural(total, noun) : countOf(total, noun)}
      </p>
    </nav>
  );
}
