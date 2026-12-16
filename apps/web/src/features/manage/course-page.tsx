import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CourseInput, ManagedCourse } from '@wta/shared';
import { useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { api, isNotFound } from '../../lib/api.ts';
import { plural } from '../../lib/format.ts';
import { useSession } from '../auth/session.ts';
import { useCareerPaths } from '../courses/queries.ts';
import { CourseCohorts } from './course-cohorts.tsx';
import { CourseTeacher } from './course-teacher.tsx';
import { CourseForm } from './course-form.tsx';
import { CourseStructure } from './course-structure.tsx';
import { useCourseChange, useManagedCourse } from './queries.ts';
import { StatusBadge } from './status-badge.tsx';
import { StatusPanel } from './status-panel.tsx';

function BackLink() {
  return (
    <p className="mb-4 text-sm">
      <TextLink to="/admin/courses">All courses</TextLink>
    </p>
  );
}

export function NewCoursePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const paths = useCareerPaths();
  const create = useMutation({
    mutationFn: (body: CourseInput) =>
      api<ManagedCourse>('/admin/courses', { method: 'POST', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['manage', 'courses'] }),
  });

  return (
    <div className="max-w-3xl">
      <PageMeta title="New course" />
      <BackLink />
      <PageHeader title="New course">
        It starts as a draft that only you and administrators can see. Lessons come next.
      </PageHeader>
      <Card>
        <QueryView query={paths} lines={8}>
          {(items) => (
            <CourseForm
              paths={items}
              submitLabel="Create draft"
              onSave={(input) => create.mutateAsync(input)}
              onSaved={({ id }) => void navigate(`/admin/courses/${id}`, { replace: true })}
            />
          )}
        </QueryView>
      </Card>
    </div>
  );
}

function CourseEditor({ course }: { course: ManagedCourse }) {
  const paths = useCareerPaths();
  const update = useCourseChange(course.id);
  const status = useCourseChange(course.id);
  const isAdmin = useSession().data?.user?.role === 'ADMIN';
  const isPublished = course.status === 'PUBLISHED';
  return (
    <>
      <PageMeta title={`Edit: ${course.title}`} />
      <h1 className="mb-4 text-h1">{course.title}</h1>
      <StatusPanel
        badge={<StatusBadge status={course.status} />}
        info={`${plural(course.studentCount, 'student')}, teacher: ${course.teacherName}`}
        title={course.title}
        isDraft={course.status === 'DRAFT'}
        change={status}
        viewUrl={isPublished ? `/courses/${course.slug}` : undefined}
        publishLabel={
          isPublished ? undefined : course.status === 'DRAFT' ? 'Publish' : 'Publish again'
        }
        stop={
          isPublished
            ? {
                status: 'ARCHIVED',
                label: 'Archive course',
                title: 'Archive this course?',
                text: 'It will leave the catalogue and accept no new students. Current students can finish it. You can publish it again later.',
              }
            : undefined
        }
        listUrl="/admin/courses"
      />
      <div className="grid items-start gap-12 xl:grid-cols-2">
        <div className="min-w-0 space-y-12">
          <CourseStructure course={course} />
          <CourseCohorts courseId={course.id} />
          {isAdmin && <CourseTeacher course={course} />}
        </div>
        <Card aria-labelledby="details-heading">
          <h2 id="details-heading" className="mb-6 text-h3">
            Course details
          </h2>
          <QueryView query={paths} lines={8}>
            {(items) => (
              <CourseForm
                paths={items}
                course={course}
                submitLabel="Save details"
                onSave={(body) => update.mutateAsync({ method: 'PATCH', body })}
              />
            )}
          </QueryView>
        </Card>
      </div>
    </>
  );
}

export function CoursePage() {
  const { courseId = '' } = useParams();
  const course = useManagedCourse(courseId);
  if (isNotFound(course.error)) return <NotFoundPage />;
  return (
    <>
      <BackLink />
      <QueryView query={course} lines={10}>
        {(data) => <CourseEditor key={data.id} course={data} />}
      </QueryView>
    </>
  );
}
