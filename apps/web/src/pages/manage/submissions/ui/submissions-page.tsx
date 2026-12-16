import { SUBMISSION_STATUSES } from '@wta/shared';
import { StatusBadge } from '@/entities/managed-item';
import { useSubmissions } from '@/entities/submission';
import { formatDate, toOptions, useFilters } from '@/shared/lib';
import {
  EmptyState,
  PageHeader,
  PageMeta,
  Pagination,
  QueryView,
  SelectField,
  Table,
  TextLink,
} from '@/shared/ui';

const WAITING = 'SUBMITTED';
const ANY = 'any';

/** Without a filter in the address the list shows what waits for an answer. */
export function SubmissionsPage() {
  const filters = useFilters();
  const status = filters.params.get('status') ?? WAITING;
  const page = filters.params.get('page');
  const query = new URLSearchParams();
  if (status !== ANY) query.set('status', status);
  if (page) query.set('page', page);
  const submissions = useSubmissions(query.toString());
  return (
    <>
      <PageMeta title="Student work" />
      <PageHeader title="Student work">
        Tasks that students have handed in. Those that came first wait first.
      </PageHeader>
      <div className="mb-6 w-56">
        <SelectField
          label="Status"
          options={[{ value: ANY, label: 'Any status' }, ...toOptions(SUBMISSION_STATUSES)]}
          {...filters.select('status', WAITING)}
        />
      </div>
      <QueryView query={submissions} lines={6}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <Table
                label="Student work"
                columns={['Student', 'Lesson', 'Course', 'Status', 'Submitted']}
              >
                {data.items.map((item) => (
                  <tr key={item.id}>
                    <th scope="row">
                      <TextLink to={`/admin/submissions/${item.id}`}>
                        {item.studentName}
                        <span className="sr-only">, {item.lessonTitle}</span>
                      </TextLink>
                    </th>
                    <td>{item.lessonTitle}</td>
                    <td>{item.course.title}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap">{formatDate(item.submittedAt)}</td>
                  </tr>
                ))}
              </Table>
              <Pagination
                data={data}
                noun="submission"
                onPage={(next) => filters.set('page', String(next))}
              />
            </>
          ) : (
            <EmptyState title={status === WAITING ? 'Nothing waits for you' : 'Nothing here'}>
              <p>
                {status === WAITING
                  ? 'New work appears here as soon as a student hands it in.'
                  : 'No work has this status.'}
              </p>
            </EmptyState>
          )
        }
      </QueryView>
    </>
  );
}
