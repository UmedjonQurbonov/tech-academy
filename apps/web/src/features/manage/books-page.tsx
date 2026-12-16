import { BOOK_STATUSES } from '@wta/shared';
import { useState } from 'react';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Table } from '../../components/shared/table.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { text } from '../../i18n/index.ts';
import { toOptions } from '../../lib/format.ts';
import { useFilters } from '../../lib/use-filters.ts';
import { FilterBar } from './filters.tsx';
import { useBookPickChange, useBookPicks, useManagedItems } from './queries.ts';
import { StatusBadge } from './status-badge.tsx';

const MONTHS_AHEAD = 6;
const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const formatMonth = (value: string) => month.format(new Date(value));

/** This month and the next ones, "2026-12". */
function upcomingMonths() {
  const now = new Date();
  return Array.from({ length: MONTHS_AHEAD }, (_, index) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + index, 1))
      .toISOString()
      .slice(0, 7),
  );
}

function BookOfTheMonth() {
  const picks = useBookPicks();
  const books = useManagedItems('books', 'status=PUBLISHED&pageSize=100');
  const change = useBookPickChange();
  const [months] = useState(upcomingMonths);
  const [chosenMonth, setChosenMonth] = useState(months[0] ?? '');
  const [bookId, setBookId] = useState('');
  return (
    <Card className="mb-10" aria-labelledby="picks-heading">
      <h2 id="picks-heading" className="text-h3">
        Book of the Month
      </h2>
      <p className="mt-2 mb-6 text-sm text-muted">
        A month without a book keeps the one before it.
      </p>
      <QueryView query={picks} lines={2}>
        {(items) => (
          <ul className="mb-6 divide-y divide-line border-y border-line">
            {items.map((pick) => (
              <li key={pick.month} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <span className="mono w-40">{formatMonth(pick.month)}</span>
                <span className="flex-1 font-semibold">{pick.book.title}</span>
                <Button
                  variant="secondary"
                  size="small"
                  aria-label={`Clear ${formatMonth(pick.month)}`}
                  disabled={change.isPending}
                  onClick={() => change.mutate({ month: pick.month })}
                >
                  Clear
                </Button>
              </li>
            ))}
            {items.length === 0 && <li className="py-3 text-sm text-muted">No books chosen.</li>}
          </ul>
        )}
      </QueryView>
      <form
        className="flex flex-wrap items-end gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          change.mutate({ month: chosenMonth, bookId }, { onSuccess: () => setBookId('') });
        }}
      >
        <div className="w-48">
          <SelectField
            label="Month"
            options={months.map((value) => ({ value, label: formatMonth(value) }))}
            value={chosenMonth}
            onChange={(event) => setChosenMonth(event.target.value)}
          />
        </div>
        <div className="min-w-56 flex-1">
          <SelectField
            label="Book"
            placeholder="Choose a book"
            options={(books.data?.items ?? []).map(({ id, title }) => ({
              value: id,
              label: title,
            }))}
            value={bookId}
            onChange={(event) => setBookId(event.target.value)}
          />
        </div>
        <Button type="submit" disabled={!bookId} pending={change.isPending}>
          Set book
        </Button>
      </form>
      {change.isError && (
        <div className="mt-4">
          <Alert tone="error">{change.error.message}</Alert>
        </div>
      )}
    </Card>
  );
}

export function BooksPage() {
  const filters = useFilters();
  const books = useManagedItems('books', filters.params.toString());
  return (
    <>
      <PageMeta title="Manage books" />
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <PageHeader title="Books">The library of The Reading Room.</PageHeader>
        <ButtonLink to="/admin/books/new" className="mb-8">
          New book
        </ButtonLink>
      </div>
      <BookOfTheMonth />
      <FilterBar filters={filters} searchLabel="Search by title or author">
        <div className="w-44">
          <SelectField
            label="Status"
            placeholder="Any status"
            options={toOptions(BOOK_STATUSES)}
            {...filters.select('status')}
          />
        </div>
      </FilterBar>
      <QueryView query={books} lines={6}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <Table
                label="Books"
                columns={['Title', 'Author', 'Category', 'Status', 'Readers', 'Notes']}
              >
                {data.items.map((book) => (
                  <tr key={book.id}>
                    <th scope="row">
                      <TextLink to={`/admin/books/${book.id}`}>{book.title}</TextLink>
                    </th>
                    <td>{book.author}</td>
                    <td>{text.books.categories[book.category]}</td>
                    <td>
                      <StatusBadge status={book.status} />
                    </td>
                    <td>{book.readerCount}</td>
                    <td>{book.noteCount}</td>
                  </tr>
                ))}
              </Table>
              <Pagination
                data={data}
                noun="book"
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No books here">
              <p>
                {filters.params.size > 0
                  ? 'Nothing matches these filters.'
                  : 'Create a draft. Readers will see it only after you publish it.'}
              </p>
            </EmptyState>
          )
        }
      </QueryView>
    </>
  );
}
