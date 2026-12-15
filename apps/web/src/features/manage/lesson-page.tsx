import { zodResolver } from '@hookform/resolvers/zod';
import type { LessonInput } from '@wta/shared';
import { lessonInputSchema } from '@wta/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import { NotFoundPage } from '../../app/not-found-page.tsx';
import { Markdown } from '../../components/shared/markdown.tsx';
import { PageHeader, PageMeta } from '../../components/shared/page.tsx';
import { QueryView } from '../../components/shared/query-view.tsx';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { Card } from '../../components/ui/card.tsx';
import { TextAreaField, TextField } from '../../components/ui/field.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { isNotFound } from '../../lib/api.ts';
import { showServerErrors } from '../../lib/form-errors.ts';
import { useUnsavedWarning } from '../../lib/use-unsaved-warning.tsx';
import { useCourseChange, useManagedCourse, useManagedLesson } from './queries.ts';

const emptyLesson: LessonInput = {
  title: '',
  content: '',
  videoUrl: '',
  task: '',
  durationMinutes: 15,
};

interface LessonFormProps {
  lesson: LessonInput;
  onSave: (lesson: LessonInput) => Promise<unknown>;
  onSaved: () => void;
}

function LessonForm({ lesson, onSave, onSaved }: LessonFormProps) {
  const [preview, setPreview] = useState<Pick<LessonInput, 'content' | 'task'>>();
  const form = useForm({
    resolver: zodResolver(lessonInputSchema),
    defaultValues: {
      title: lesson.title,
      content: lesson.content,
      videoUrl: lesson.videoUrl,
      task: lesson.task,
      durationMinutes: lesson.durationMinutes,
    },
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const { warning, allowLeaving } = useUnsavedWarning(isDirty);

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={form.handleSubmit(async (values) => {
        try {
          await onSave(values);
          allowLeaving();
          onSaved();
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      <div className="grid gap-6 sm:grid-cols-[1fr_11rem]">
        <TextField label="Title" error={errors.title?.message} {...form.register('title')} />
        <TextField
          label="Minutes needed"
          type="number"
          min={1}
          max={600}
          error={errors.durationMinutes?.message}
          {...form.register('durationMinutes', { valueAsNumber: true })}
        />
      </div>
      <TextField
        label="Video link"
        type="url"
        hint="Optional. A YouTube or Vimeo address."
        error={errors.videoUrl?.message}
        {...form.register('videoUrl')}
      />
      <TextAreaField
        label="Lesson text"
        hint="Markdown: ## Heading, **bold**, - list item, [text](https://address)."
        rows={18}
        error={errors.content?.message}
        {...form.register('content')}
      />
      <TextAreaField
        label="Task"
        hint="Optional. Something small to try after the lesson. Markdown works here too."
        error={errors.task?.message}
        {...form.register('task')}
      />
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" pending={isSubmitting}>
          Save lesson
        </Button>
        <Button
          variant="secondary"
          aria-expanded={preview !== undefined}
          onClick={() => setPreview(preview ? undefined : form.getValues())}
        >
          {preview ? 'Hide preview' : 'Preview'}
        </Button>
      </div>
      {preview && (
        <section aria-label="Preview" className="space-y-8 border-t border-line pt-8">
          <Markdown>{preview.content || '*No text yet.*'}</Markdown>
          {preview.task && (
            <div className="rounded-card bg-lavender p-6">
              <h2 className="mb-3 text-xl font-semibold">Try it yourself</h2>
              <Markdown>{preview.task}</Markdown>
            </div>
          )}
        </section>
      )}
      {warning}
    </form>
  );
}

function BackToCourse({ courseId }: { courseId: string }) {
  const course = useManagedCourse(courseId);
  return (
    <p className="mb-4 text-sm">
      <TextLink to={`/admin/courses/${courseId}`}>
        {course.data?.title ?? 'Back to course'}
      </TextLink>
    </p>
  );
}

export function NewLessonPage() {
  const { courseId = '', moduleId = '' } = useParams();
  const course = useManagedCourse(courseId);
  const change = useCourseChange(courseId);
  const navigate = useNavigate();
  const module = course.data?.modules.find((item) => item.id === moduleId);
  if (isNotFound(course.error) || (course.data && !module)) return <NotFoundPage />;

  return (
    <div className="max-w-4xl">
      <PageMeta title="New lesson" />
      <BackToCourse courseId={courseId} />
      <QueryView query={course} lines={8}>
        {() => (
          <>
            <PageHeader title="New lesson">In the module &quot;{module?.title}&quot;.</PageHeader>
            <Card>
              <LessonForm
                lesson={emptyLesson}
                onSave={(body) =>
                  change.mutateAsync({ method: 'POST', path: `/modules/${moduleId}/lessons`, body })
                }
                onSaved={() => void navigate(`/admin/courses/${courseId}`)}
              />
            </Card>
          </>
        )}
      </QueryView>
    </div>
  );
}

export function EditLessonPage() {
  const { courseId = '', lessonId = '' } = useParams();
  const lesson = useManagedLesson(courseId, lessonId);
  const change = useCourseChange(courseId);
  const navigate = useNavigate();
  if (isNotFound(lesson.error)) return <NotFoundPage />;

  return (
    <div className="max-w-4xl">
      <PageMeta title="Edit lesson" />
      <BackToCourse courseId={courseId} />
      <PageHeader title="Edit lesson" />
      <Card>
        <QueryView query={lesson} lines={10}>
          {(data) => (
            <LessonForm
              lesson={data}
              onSave={(body) =>
                change.mutateAsync({ method: 'PATCH', path: `/lessons/${lessonId}`, body })
              }
              onSaved={() => void navigate(`/admin/courses/${courseId}`)}
            />
          )}
        </QueryView>
      </Card>
    </div>
  );
}
