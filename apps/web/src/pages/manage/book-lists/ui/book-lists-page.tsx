import { useManagedItems } from '@/entities/managed-item';
import { useFilters } from '@/shared/lib';
import {
  ButtonLink,
  EmptyState,
  PageHeader,
  PageMeta,
  Pagination,
  QueryView,
  Table,
  TextLink,
} from '@/shared/ui';

export function BookListsPage() {
  const filters = useFilters();
  const lists = useManagedItems('book-lists', filters.params.toString());
  return (
    <>
      <PageMeta title="Manage reading lists" />
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <PageHeader title="Reading lists">Books that belong together, in order.</PageHeader>
        <ButtonLink to="/admin/book-lists/new" className="mb-8">
          New reading list
        </ButtonLink>
      </div>
      <QueryView query={lists} lines={6}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <Table label="Reading lists" columns={['Title', 'Summary', 'Books']}>
                {data.items.map((list) => (
                  <tr key={list.id}>
                    <th scope="row">
                      <TextLink to={`/admin/book-lists/${list.id}`}>{list.title}</TextLink>
                    </th>
                    <td>{list.summary}</td>
                    <td>{list.bookIds.length}</td>
                  </tr>
                ))}
              </Table>
              <Pagination
                data={data}
                noun="list"
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No reading lists yet">
              <p>Create one, and readers will see it as soon as it has a published book.</p>
            </EmptyState>
          )
        }
      </QueryView>
    </>
  );
}
