import { zodResolver } from '@hookform/resolvers/zod';
import type { ManagedCourse } from '@wta/shared';
import { courseTeacherSchema } from '@wta/shared';
import { useForm } from 'react-hook-form';
import { Alert } from '../../components/ui/alert.tsx';
import { Button } from '../../components/ui/button.tsx';
import { TextField } from '../../components/ui/field.tsx';
import { showServerErrors } from '../../lib/form-errors.ts';
import { useCourseChange } from './queries.ts';

/** For administrators: gives the course, its cohorts and the work of its students to a colleague. */
export function CourseTeacher({ course }: { course: ManagedCourse }) {
  const change = useCourseChange(course.id);
  const form = useForm({
    resolver: zodResolver(courseTeacherSchema),
    defaultValues: { email: '' },
  });
  const { errors, isSubmitting } = form.formState;
  return (
    <section aria-labelledby="teacher-heading">
      <h2 id="teacher-heading" className="text-h3">
        Teacher
      </h2>
      <p className="mt-2 mb-6 text-sm text-muted">
        Now: {course.teacherName}. A new teacher takes over the cohorts and the work of the students
        too.
      </p>
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit(async (body) => {
          try {
            await change.mutateAsync({ method: 'POST', path: '/teacher', body });
            form.reset();
          } catch (error) {
            showServerErrors(form, error);
          }
        })}
      >
        <TextField
          label="Email of the new teacher"
          type="email"
          autoComplete="off"
          error={errors.email?.message}
          {...form.register('email')}
        />
        {errors.root?.message && <Alert tone="error">{errors.root.message}</Alert>}
        {change.data && (
          <Alert tone="success">The course now belongs to {course.teacherName}.</Alert>
        )}
        <Button type="submit" variant="secondary" pending={isSubmitting}>
          Hand over the course
        </Button>
      </form>
    </section>
  );
}
