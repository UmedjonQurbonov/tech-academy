import { COURSE_STATUSES } from '@wta/shared';
import { EmptyState } from '../../components/shared/empty-state.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { Pagination } from '../../components/shared/pagination.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Table } from '../../components/shared/table.tsx';
import { Badge } from '../../components/ui/badge.tsx';
import { ButtonLink } from '../../components/ui/button.tsx';
import { SelectField } from '../../components/ui/select.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { formatDate, formatEnum } from '../../lib/format.ts';
import { useSession } from '../auth/session.ts';
import { CourseStatusBadge } from './course-status-badge.tsx';
import { FilterBar, useFilters } from './filters.tsx';
import { useManagedCourses } from './queries.ts';

export function CoursesPage() {
  const isAdmin = useSession().data?.user?.role === 'ADMIN';
  const filters = useFilters();
  const courses = useManagedCourses(filters.params.toString());

  return (
    <>
      <PageMeta title="Manage courses" />
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <PageHeader title={isAdmin ? 'All courses' : 'Your courses'}>
          {isAdmin
            ? 'Courses of every teacher, last changed first.'
            : 'Create, publish and improve your courses.'}
        </PageHeader>
        <ButtonLink to="/admin/courses/new" className="mb-8">
          New course
        </ButtonLink>
      </div>
      <FilterBar filters={filters} searchLabel="Search by title">
        <div className="w-44">
          <SelectField
            label="Status"
            placeholder="Any status"
            options={COURSE_STATUSES.map((value) => ({ value, label: formatEnum(value) }))}
            value={filters.params.get('status') ?? ''}
            onChange={(event) => filters.set('status', event.target.value)}
          />
        </div>
      </FilterBar>
      <QueryView query={courses} lines={6}>
        {(data) =>
          data.items.length > 0 ? (
            <>
              <Table
                label="Courses"
                columns={['Title', 'Status', 'Teacher', 'Lessons', 'Students', 'Changed']}
              >
                {data.items.map((course) => (
                  <tr key={course.id}>
                    <th scope="row">
                      <TextLink to={`/admin/courses/${course.id}`}>{course.title}</TextLink>
                      {course.isDemo && (
                        <span className="ml-2">
                          <Badge>Demo</Badge>
                        </span>
                      )}
                    </th>
                    <td>
                      <CourseStatusBadge status={course.status} />
                    </td>
                    <td>{course.teacherName}</td>
                    <td>{course.lessonCount}</td>
                    <td>{course.studentCount}</td>
                    <td className="whitespace-nowrap">{formatDate(course.updatedAt)}</td>
                  </tr>
                ))}
              </Table>
              <Pagination
                data={data}
                noun="course"
                onPage={(page) => filters.set('page', String(page))}
              />
            </>
          ) : (
            <EmptyState title="No courses here">
              <p>
                {filters.params.size > 0
                  ? 'Nothing matches these filters.'
                  : 'Create a draft. Students will see it only after you publish it.'}
              </p>
            </EmptyState>
          )
        }
      </QueryView>
    </>
  );
}
