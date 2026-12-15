import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CourseInput, ManagedCourse } from '@wta/shared';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button, ButtonLink } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { ConfirmDialog } from '../../components/ui/dialog.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { api, isNotFound } from '../../lib/api.ts';
import { plural } from '../../lib/format.ts';
import { useCareerPaths } from '../courses/queries.ts';
import { CourseForm } from './course-form.tsx';
import { CourseStatusBadge } from './course-status-badge.tsx';
import { CourseStructure } from './course-structure.tsx';
import { useCourseChange, useManagedCourse } from './queries.ts';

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

function StatusPanel({ course }: { course: ManagedCourse }) {
  const status = useCourseChange(course.id);
  const removal = useCourseChange(course.id);
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState<'archive' | 'delete'>();
  const close = () => {
    setConfirming(undefined);
    removal.reset();
  };
  const setStatus = (value: 'PUBLISHED' | 'ARCHIVED') =>
    status.mutate({ method: 'POST', path: '/status', body: { status: value } });

  return (
    <div className="mb-10 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <CourseStatusBadge status={course.status} />
        <span className="mr-auto text-sm text-muted">
          {plural(course.studentCount, 'student')}, teacher: {course.teacherName}
        </span>
        {course.status === 'PUBLISHED' && (
          <>
            <ButtonLink to={`/courses/${course.slug}`} variant="secondary">
              View course page
            </ButtonLink>
            <Button variant="secondary" onClick={() => setConfirming('archive')}>
              Archive
            </Button>
          </>
        )}
        {course.status === 'DRAFT' && (
          <Button variant="secondary" onClick={() => setConfirming('delete')}>
            Delete draft
          </Button>
        )}
        {course.status !== 'PUBLISHED' && (
          <Button pending={status.isPending} onClick={() => setStatus('PUBLISHED')}>
            {course.status === 'DRAFT' ? 'Publish' : 'Publish again'}
          </Button>
        )}
      </div>
      {status.isError && <Alert tone="error">{status.error.message}</Alert>}

      {confirming === 'archive' && (
        <ConfirmDialog
          title="Archive this course?"
          confirmLabel="Archive course"
          onCancel={close}
          onConfirm={() => {
            setStatus('ARCHIVED');
            close();
          }}
        >
          <p>
            It will leave the catalogue and accept no new students. Current students can finish it.
            You can publish it again later.
          </p>
        </ConfirmDialog>
      )}
      {confirming === 'delete' && (
        <ConfirmDialog
          title="Delete this draft?"
          confirmLabel="Delete"
          pending={removal.isPending}
          error={removal.error}
          onCancel={close}
          onConfirm={() =>
            removal.mutate(
              { method: 'DELETE' },
              { onSuccess: () => void navigate('/admin/courses', { replace: true }) },
            )
          }
        >
          <p>
            &quot;{course.title}&quot; and all its lessons will be deleted. This cannot be undone.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}

function CourseEditor({ course }: { course: ManagedCourse }) {
  const paths = useCareerPaths();
  const update = useCourseChange(course.id);
  return (
    <>
      <PageMeta title={`Edit: ${course.title}`} />
      <h1 className="mb-4 text-3xl font-medium sm:text-4xl">{course.title}</h1>
      <StatusPanel course={course} />
      <div className="grid items-start gap-12 xl:grid-cols-2">
        <CourseStructure course={course} />
        <Card aria-labelledby="details-heading">
          <h2 id="details-heading" className="mb-6 text-2xl font-medium">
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
