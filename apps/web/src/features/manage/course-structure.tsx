import { zodResolver } from '@hookform/resolvers/zod';
import type { LessonOutline, ManagedCourse } from '@wta/shared';
import { moduleInputSchema } from '@wta/shared';
import { Icon } from '../../components/ui/icon.tsx';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { ConfirmDialog, Dialog } from '../../components/ui/dialog.tsx';
import { TextField } from '../../components/ui/field.tsx';
import { TextLink } from '../../components/ui/text-link.tsx';
import { showServerErrors } from '../../lib/form-errors.ts';
import { formatDuration, plural } from '../../lib/format.ts';
import type { CourseChange } from './queries.ts';
import { useCourseChange } from './queries.ts';

type Module = ManagedCourse['modules'][number];

function IconButton({ label, children, ...props }: ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="inline-flex size-11 cursor-pointer items-center justify-center rounded-control hover:bg-lilac disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-4"
      {...props}
    >
      {children}
    </button>
  );
}

/** Swaps an item with its neighbour and returns the new order of ids. */
function moved(items: { id: string }[], index: number, step: -1 | 1): string[] {
  const ids = items.map((item) => item.id);
  const [id] = ids.splice(index, 1);
  if (id) ids.splice(index + step, 0, id);
  return ids;
}

interface MoveButtonsProps {
  name: string;
  items: { id: string }[];
  index: number;
  disabled: boolean;
  onMove: (ids: string[]) => void;
}

function MoveButtons({ name, items, index, disabled, onMove }: MoveButtonsProps) {
  return (
    <>
      <IconButton
        label={`Move "${name}" up`}
        disabled={disabled || index === 0}
        onClick={() => onMove(moved(items, index, -1))}
      >
        <Icon name="arrow_upward" />
      </IconButton>
      <IconButton
        label={`Move "${name}" down`}
        disabled={disabled || index === items.length - 1}
        onClick={() => onMove(moved(items, index, 1))}
      >
        <Icon name="arrow_downward" />
      </IconButton>
    </>
  );
}

interface ModuleFormProps {
  title?: string;
  submitLabel: string;
  onSave: (title: string) => Promise<unknown>;
  actions?: ReactNode;
}

function ModuleForm({ title = '', submitLabel, onSave, actions }: ModuleFormProps) {
  const form = useForm({ resolver: zodResolver(moduleInputSchema), defaultValues: { title } });
  const { errors, isSubmitting } = form.formState;
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        try {
          await onSave(values.title);
          form.reset({ title });
        } catch (error) {
          showServerErrors(form, error);
        }
      })}
    >
      {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
      <TextField label="Module title" error={errors.title?.message} {...form.register('title')} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="secondary" pending={isSubmitting}>
          {submitLabel}
        </Button>
        {actions}
      </div>
    </form>
  );
}

interface DeleteDialogProps {
  course: ManagedCourse;
  module: Module;
  /** Absent when the whole module is being deleted. */
  lesson?: LessonOutline;
  onClose: () => void;
}

function DeleteDialog({ course, module, lesson, onClose }: DeleteDialogProps) {
  const removal = useCourseChange(course.id);
  const path = lesson ? `/lessons/${lesson.id}` : `/modules/${module.id}`;
  return (
    <ConfirmDialog
      title={lesson ? 'Delete this lesson?' : 'Delete this module?'}
      confirmLabel="Delete"
      pending={removal.isPending}
      error={removal.error}
      onCancel={onClose}
      onConfirm={() => removal.mutate({ method: 'DELETE', path }, { onSuccess: onClose })}
    >
      <p>
        {lesson
          ? `"${lesson.title}" will be deleted.`
          : `"${module.title}" and its ${plural(module.lessons.length, 'lesson')} will be deleted.`}{' '}
        This cannot be undone.
      </p>
      {course.studentCount > 0 && (
        <p>
          Students will lose their progress in it, and the work they handed in with your answers.
        </p>
      )}
    </ConfirmDialog>
  );
}

interface ModuleCardProps {
  course: ManagedCourse;
  module: Module;
  index: number;
  change: CourseChange;
}

function ModuleCard({ course, module, index, change }: ModuleCardProps) {
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState<{ lesson?: LessonOutline }>();
  const base = `/admin/courses/${course.id}`;
  const path = `/modules/${module.id}`;
  const reorder = (orderPath: string) => (ids: string[]) =>
    change.mutate({ method: 'PUT', path: orderPath, body: { ids } });

  return (
    <li className="rounded-card border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-h4">{module.title}</h3>
        <div className="flex">
          <MoveButtons
            name={module.title}
            items={course.modules}
            index={index}
            disabled={change.isPending}
            onMove={reorder('/modules/order')}
          />
          <IconButton label={`Rename "${module.title}"`} onClick={() => setRenaming(true)}>
            <Icon name="edit" />
          </IconButton>
          <IconButton label={`Delete "${module.title}"`} onClick={() => setDeleting({})}>
            <Icon name="delete" />
          </IconButton>
        </div>
      </div>
      {module.lessons.length > 0 && (
        <ol className="mt-4 divide-y divide-line border-y border-line">
          {module.lessons.map((lesson, lessonIndex) => (
            <li
              key={lesson.id}
              className="flex flex-wrap items-center justify-between gap-x-4 py-1"
            >
              <p className="min-w-0 py-2">
                <TextLink to={`${base}/lessons/${lesson.id}`}>{lesson.title}</TextLink>
                <span className="ml-3 text-sm text-muted">
                  {formatDuration(lesson.durationMinutes)}
                </span>
              </p>
              <div className="ml-auto flex">
                <MoveButtons
                  name={lesson.title}
                  items={module.lessons}
                  index={lessonIndex}
                  disabled={change.isPending}
                  onMove={reorder(`${path}/lessons/order`)}
                />
                <IconButton
                  label={`Delete "${lesson.title}"`}
                  onClick={() => setDeleting({ lesson })}
                >
                  <Icon name="delete" />
                </IconButton>
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-4">
        <TextLink to={`${base}${path}/lessons/new`} aria-label={`Add a lesson to ${module.title}`}>
          Add a lesson
        </TextLink>
      </p>

      {renaming && (
        <Dialog title="Rename module" onCancel={() => setRenaming(false)}>
          <div className="mt-5">
            <ModuleForm
              title={module.title}
              submitLabel="Save"
              onSave={async (title) => {
                await change.mutateAsync({ method: 'PATCH', path, body: { title } });
                setRenaming(false);
              }}
              actions={
                <Button variant="secondary" onClick={() => setRenaming(false)}>
                  Cancel
                </Button>
              }
            />
          </div>
        </Dialog>
      )}
      {deleting && (
        <DeleteDialog
          course={course}
          module={module}
          lesson={deleting.lesson}
          onClose={() => setDeleting(undefined)}
        />
      )}
    </li>
  );
}

export function CourseStructure({ course }: { course: ManagedCourse }) {
  const change = useCourseChange(course.id);
  const add = useCourseChange(course.id);
  return (
    <section aria-labelledby="programme-heading">
      <h2 id="programme-heading" className="text-h3">
        Programme
      </h2>
      <p className="mt-2 mb-6 text-sm text-muted">
        {plural(course.lessonCount, 'lesson')}, {formatDuration(course.durationMinutes)}. Modules
        without lessons are hidden from students.
      </p>
      {change.isError && (
        <div className="mb-4">
          <Alert tone="error">{change.error.message}</Alert>
        </div>
      )}
      <ol className="space-y-4">
        {course.modules.map((module, index) => (
          <ModuleCard
            key={module.id}
            course={course}
            module={module}
            index={index}
            change={change}
          />
        ))}
      </ol>
      <div className="mt-6 max-w-md">
        <ModuleForm
          submitLabel="Add module"
          onSave={(title) => add.mutateAsync({ method: 'POST', path: '/modules', body: { title } })}
        />
      </div>
    </section>
  );
}
